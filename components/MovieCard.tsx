import Link from "next/link";
import type { MovieSummary } from "@/lib/movie-types";
import type { LibraryStatus } from "@/lib/library-types";
import { mediaPath } from "@/lib/media";
import { releaseYear } from "@/lib/tmdb";
import MoviePoster from "./MoviePoster";

const STATUS_LABEL: Record<LibraryStatus, string> = {
  watchlist: "Watchlist",
  watching: "Watching",
  watched: "Watched",
};

export default function MovieCard({
  movie,
  status,
}: {
  movie: MovieSummary;
  status?: LibraryStatus;
}) {
  const year = releaseYear(movie.releaseDate);
  const label = `${movie.title}${year ? ` (${year})` : ""}${status ? `, ${STATUS_LABEL[status]}` : ""}`;
  return (
    <Link
      href={mediaPath(movie.mediaType, movie.tmdbId)}
      aria-label={label}
      className="group block focus-visible:outline-2 focus-visible:outline-amber-500"
    >
      <MoviePoster path={movie.posterPath} title={movie.title} />
      <p className="mt-2 line-clamp-2 text-sm font-medium group-hover:underline">
        {movie.title}
      </p>
      <p className="text-xs text-neutral-300">
        {year ?? "Release date unknown"}
        {movie.mediaType === "tv" && " · TV series"}
      </p>
      {status && (
        <span className="mt-1 inline-block rounded bg-neutral-800 px-1.5 py-0.5 text-xs text-amber-400">
          {STATUS_LABEL[status]}
        </span>
      )}
    </Link>
  );
}
