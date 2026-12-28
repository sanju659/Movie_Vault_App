import type { MovieSummary } from "@/lib/movie-types";
import type { LibraryStatus } from "@/lib/library-types";
import MovieCard from "./MovieCard";

export default function MovieGrid({
  movies,
  statuses,
}: {
  movies: MovieSummary[];
  statuses?: Record<string, LibraryStatus>; // keyed "movie:123" / "tv:456"
}) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
      {movies.map((m) => (
        <li key={`${m.mediaType}-${m.tmdbId}`}>
          <MovieCard
            movie={m}
            status={statuses?.[`${m.mediaType}:${m.tmdbId}`]}
          />
        </li>
      ))}
    </ul>
  );
}
