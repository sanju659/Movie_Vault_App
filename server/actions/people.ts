"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { savePerson, unsavePerson } from "@/server/services/people";
import { tmdbIdSchema } from "@/server/validation/library";
import type { ActionResult } from "./library";

async function run(
  personId: number,
  fn: (userId: string, id: number) => Promise<unknown>,
): Promise<ActionResult> {
  const id = tmdbIdSchema.safeParse(personId);
  if (!id.success) return { ok: false, message: "Invalid request." };
  try {
    const user = await requireUser(); // userId always comes from the session
    await fn(user.id, id.data);
    revalidatePath("/person/[id]", "page");
    revalidatePath("/collection", "layout"); // includes /collection/people
    return { ok: true };
  } catch (err) {
    if (err instanceof AppError) return { ok: false, message: err.message };
    console.error(err);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}

export async function savePersonAction(personId: number) {
  return run(personId, savePerson);
}

export async function unsavePersonAction(personId: number) {
  return run(personId, unsavePerson);
}
