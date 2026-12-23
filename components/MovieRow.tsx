import type { MovieSummary } from "@/lib/movie-types";
import MovieCard from "./MovieCard";

export default function MovieRow({
  title,
  movies,
}: {
  title: string;
  movies: MovieSummary[];
}) {
  const id = `row-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="mb-8">
      <h2 id={id} className="mb-3 text-lg font-semibold">
        {title}
      </h2>
      <ul className="flex gap-3 overflow-x-auto pb-2">
        {movies.map((m) => (
          <li key={`${m.mediaType}-${m.tmdbId}`} className="w-36 shrink-0">
            <MovieCard movie={m} />
          </li>
        ))}
      </ul>
    </section>
  );
}
