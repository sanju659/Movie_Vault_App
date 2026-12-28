export const PEOPLE_SORTS = ["saved", "name"] as const;
export type PeopleSort = (typeof PEOPLE_SORTS)[number];

export type SavedPersonView = {
  personId: number;
  name: string;
  profilePath: string | null;
  department: string; // TMDB's label: "Acting", "Directing", ... or "Other"
  savedAt: string; // ISO
};

export type SavedPeopleList = {
  items: SavedPersonView[];
  page: number;
  totalPages: number;
  total: number;
};
