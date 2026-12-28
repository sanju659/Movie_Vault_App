import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUserOrRedirect } from "@/server/auth/session";
import { getCounts } from "@/server/services/library";
import {
  countSaved,
  getSavedDepartments,
  listSaved,
} from "@/server/services/people";
import {
  peopleQuerySchema,
  type PeopleQuery,
} from "@/server/validation/people";
import CollectionSwitch from "@/components/CollectionSwitch";
import PersonPhoto from "@/components/PersonPhoto";
import PageNumbers from "@/components/PageNumbers";
import SavedPersonRemove from "@/components/SavedPersonRemove";

export const metadata = { title: "Saved people" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function href(p: Partial<PeopleQuery>) {
  const sp = new URLSearchParams();
  if (p.dept) sp.set("dept", p.dept);
  if (p.q) sp.set("q", p.q);
  if (p.sort && p.sort !== "saved") sp.set("sort", p.sort);
  if (p.page && p.page > 1) sp.set("page", String(p.page));
  const s = sp.toString();
  return s ? `/collection/people?${s}` : "/collection/people";
}

const control = "rounded border border-neutral-700 bg-neutral-900 p-2";

export default async function SavedPeoplePage({ searchParams }: Props) {
  const user = await requireUserOrRedirect();
  const query = peopleQuerySchema.parse(await searchParams);

  const [list, departments, titleCounts, peopleCount] = await Promise.all([
    listSaved(user.id, query),
    getSavedDepartments(user.id),
    getCounts(user.id),
    countSaved(user.id),
  ]);

  // A stale link past the last page (for example after unsaving the last card)
  if (query.page > list.totalPages)
    redirect(href({ ...query, page: list.totalPages }));

  const hasFilters = Boolean(query.q || query.dept);
  const canReset = hasFilters || query.sort !== "saved";

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">My Collection</h1>
      <CollectionSwitch
        current="people"
        titleCount={titleCounts.total}
        peopleCount={peopleCount}
      />

      {peopleCount === 0 ? (
        <div className="rounded-lg border border-neutral-800 p-6 text-center">
          <p className="text-neutral-300">You haven’t saved anyone yet.</p>
          <p className="mt-1 text-sm text-neutral-400">
            Open an actor, director or creator and press “Save” on their page.
          </p>
          <Link
            href="/search?type=people"
            className="mt-4 inline-block rounded bg-amber-500 px-4 py-2 text-sm font-medium text-black"
          >
            Search people
          </Link>
        </div>
      ) : (
        <>
          {departments.length > 1 && (
            <nav
              aria-label="Department filter"
              className="mb-4 flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="text-neutral-400">Role:</span>
              {[
                { name: undefined, label: "All", count: peopleCount },
                ...departments.map((d) => ({
                  name: d.name,
                  label: d.name,
                  count: d.count,
                })),
              ].map((d) => {
                const active = d.name === query.dept;
                return (
                  <Link
                    key={d.label}
                    href={href({ q: query.q, sort: query.sort, dept: d.name })}
                    aria-current={active ? "page" : undefined}
                    className={`rounded border px-3 py-1 ${
                      active
                        ? "border-amber-500 text-amber-400"
                        : "border-neutral-700 hover:border-neutral-400"
                    }`}
                  >
                    {d.label}{" "}
                    <span className="text-neutral-400">({d.count})</span>
                  </Link>
                );
              })}
            </nav>
          )}

          <form
            action="/collection/people"
            role="search"
            className="mb-6 flex flex-wrap items-end gap-3"
          >
            {query.dept && (
              <input type="hidden" name="dept" value={query.dept} />
            )}
            <label className="text-sm">
              <span className="block text-neutral-400">
                Search saved people
              </span>
              <input
                name="q"
                type="search"
                defaultValue={query.q ?? ""}
                maxLength={100}
                placeholder="Name…"
                className={`${control} w-56`}
              />
            </label>
            <label className="text-sm">
              <span className="block text-neutral-400">Sort by</span>
              <select name="sort" defaultValue={query.sort} className={control}>
                <option value="saved">Date saved</option>
                <option value="name">Name</option>
              </select>
            </label>
            <button className="rounded bg-amber-500 px-4 py-2 text-sm font-medium text-black">
              Apply
            </button>
            {canReset && (
              <Link
                href={href({ dept: query.dept })}
                className="py-2 text-sm underline"
              >
                Reset
              </Link>
            )}
          </form>

          {list.items.length === 0 ? (
            <div className="rounded-lg border border-neutral-800 p-6 text-center">
              <p className="text-neutral-300">
                No saved people match your search.
              </p>
              <Link
                href={href({})}
                className="mt-3 inline-block text-sm underline"
              >
                Clear search and filters
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-neutral-400">
                {list.total.toLocaleString()}{" "}
                {list.total === 1 ? "person" : "people"}
              </p>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                {list.items.map((p) => (
                  <li key={p.personId}>
                    <Link
                      href={`/person/${p.personId}`}
                      className="group block focus-visible:outline-2 focus-visible:outline-amber-500"
                    >
                      <PersonPhoto path={p.profilePath} name={p.name} />
                      <p className="mt-2 text-sm font-medium group-hover:underline">
                        {p.name}
                      </p>
                      <p className="text-xs text-neutral-400">{p.department}</p>
                    </Link>
                    <SavedPersonRemove personId={p.personId} name={p.name} />
                  </li>
                ))}
              </ul>
              <PageNumbers
                label="Saved people pagination"
                current={list.page}
                total={list.totalPages}
                hrefFor={(n) => href({ ...query, page: n })}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
