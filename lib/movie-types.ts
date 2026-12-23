import type { MediaType } from "./media";

export type MovieSummary = {
  mediaType: MediaType;
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseDate: string | null; // "YYYY-MM-DD" (first air date for series)
};

export type SearchResult = {
  results: MovieSummary[];
  page: number;
  totalPages: number;
  totalResults: number;
};

export type CreditPerson = {
  id: number;
  name: string;
  profilePath?: string | null; // optional: entries cached before photos were added lack it
};

export type MovieDetails = MovieSummary & {
  originalTitle: string;
  overview: string | null;
  tagline: string | null;
  backdropPath: string | null;
  runtimeMinutes: number | null;
  genres: { id: number; name: string }[];
  voteAverage: number | null;
  voteCount: number;

  directors: CreditPerson[];
  cast: (CreditPerson & { character: string | null })[];

  // Series only. Optional so older cached movie data still type-checks.
  episodeRuntimeMinutes?: number | null;
  numberOfSeasons?: number | null;
  numberOfEpisodes?: number | null;
  creators?: CreditPerson[];

  // TMDB recommendations
  recommendations?: MovieSummary[];

  // Bumped when the cached shape changes
  detailsVersion?: number;
};

export type PersonSummary = {
  id: number;
  name: string;
  profilePath: string | null;
  knownForDepartment: string | null;
  knownFor: string[];
};

export type PersonSearchResult = {
  results: PersonSummary[];
  page: number;
  totalPages: number;
  totalResults: number;
};

export type PersonDetails = {
  id: number;
  name: string;
  profilePath: string | null;
  knownForDepartment: string | null;
  biography: string | null;
  birthday: string | null;
  placeOfBirth: string | null;
  acted: MovieSummary[];
  directed: MovieSummary[];
  actedTv: MovieSummary[]; // series they acted in
  created: MovieSummary[]; // series they created
};
