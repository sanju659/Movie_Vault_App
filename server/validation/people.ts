import { z } from "zod";
import { PEOPLE_SORTS } from "@/lib/people-types";

// Forgiving on purpose: a bad value in the URL falls back to a default
export const peopleQuerySchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  dept: z.string().trim().max(60).optional().catch(undefined),
  sort: z.enum(PEOPLE_SORTS).catch("saved"),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export type PeopleQuery = z.infer<typeof peopleQuerySchema>;
