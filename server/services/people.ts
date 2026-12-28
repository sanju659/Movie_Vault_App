import "server-only";
import { Types } from "mongoose";
import { connectDb } from "@/server/db";
import { SavedPerson, type SavedPersonDoc } from "@/server/models/SavedPerson";
import { getPerson } from "@/server/services/tmdb/movies";
import { TmdbError } from "@/server/services/tmdb/client";
import { AppError, isDuplicateKeyError } from "@/server/errors";
import type { PeopleQuery } from "@/server/validation/people";
import type {
  PeopleSort,
  SavedPeopleList,
  SavedPersonView,
} from "@/lib/people-types";

const PAGE_SIZE = 24;
const MAX_SAVED = 1000; // keeps one account from storing unlimited rows

const oid = (id: string) => new Types.ObjectId(id);
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toView = (d: SavedPersonDoc): SavedPersonView => ({
  personId: d.personId,
  name: d.name,
  profilePath: d.profilePath ?? null,
  department: d.department || "Other",
  savedAt: new Date(d.savedAt).toISOString(),
});

/** Idempotent: saving someone twice is fine. */
export async function savePerson(userId: string, personId: number) {
  await connectDb();
  const filter = { userId: oid(userId), personId };
  if (await SavedPerson.exists(filter)) return;

  if (
    (await SavedPerson.countDocuments({ userId: oid(userId) })) >= MAX_SAVED
  ) {
    throw new AppError(
      409,
      "LIMIT_REACHED",
      `You can save up to ${MAX_SAVED} people.`,
    );
  }

  let person;
  try {
    person = await getPerson(personId); // same cached call the person page already made
  } catch (err) {
    if (err instanceof TmdbError && err.status === 404) {
      throw new AppError(
        404,
        "PERSON_NOT_FOUND",
        "That person does not exist.",
      );
    }
    throw err;
  }

  try {
    await SavedPerson.create({
      ...filter,
      name: person.name,
      profilePath: person.profilePath,
      department: person.knownForDepartment || "Other",
    });
  } catch (err) {
    if (!isDuplicateKeyError(err)) throw err; // two clicks at once: already saved
  }
}

/** Idempotent. */
export async function unsavePerson(userId: string, personId: number) {
  await connectDb();
  await SavedPerson.deleteOne({ userId: oid(userId), personId });
}

export async function isPersonSaved(userId: string, personId: number) {
  await connectDb();
  return Boolean(await SavedPerson.exists({ userId: oid(userId), personId }));
}

export async function countSaved(userId: string) {
  await connectDb();
  return SavedPerson.countDocuments({ userId: oid(userId) });
}

const SORTS: Record<PeopleSort, Record<string, 1 | -1>> = {
  saved: { savedAt: -1, _id: -1 },
  name: { name: 1, _id: 1 },
};

export async function listSaved(
  userId: string,
  opts: PeopleQuery,
): Promise<SavedPeopleList> {
  await connectDb();
  const filter: Record<string, unknown> = { userId: oid(userId) };
  if (opts.dept) filter.department = opts.dept;
  if (opts.q) filter.name = { $regex: escapeRegex(opts.q), $options: "i" };

  const [docs, total] = await Promise.all([
    SavedPerson.find(filter)
      .sort(SORTS[opts.sort])
      .collation({ locale: "en", strength: 2 })
      .skip((opts.page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean<SavedPersonDoc[]>(),
    SavedPerson.countDocuments(filter),
  ]);

  return {
    items: docs.map(toView),
    page: opts.page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    total,
  };
}

/** Departments present in the user's saved people, for the filter pills. */
export async function getSavedDepartments(userId: string) {
  await connectDb();
  const rows = await SavedPerson.aggregate<{ _id: string; n: number }>([
    { $match: { userId: oid(userId) } },
    { $group: { _id: "$department", n: { $sum: 1 } } },
    { $sort: { n: -1, _id: 1 } },
  ]);
  return rows.map((r) => ({ name: r._id || "Other", count: r.n }));
}
