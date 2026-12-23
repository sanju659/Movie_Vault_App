import Link from "next/link";
import PersonPhoto from "./PersonPhoto";

export type PersonItem = {
  id: number;
  name: string;
  profilePath?: string | null;
  subtitle?: string | null; // for cast: the character
};

export default function PeopleRow({
  id,
  title,
  people,
}: {
  id: string; // used for the heading id
  title: string;
  people: PersonItem[];
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className="mb-8">
      <h2 id={`${id}-heading`} className="mb-3 text-lg font-semibold">
        {title}
      </h2>
      <ul className="flex gap-3 overflow-x-auto pb-2">
        {people.map((p, i) => (
          <li key={`${p.id}-${i}`} className="w-28 shrink-0">
            <Link
              href={`/person/${p.id}`}
              className="group block focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <PersonPhoto
                path={p.profilePath ?? null}
                name={p.name}
                size="w185"
                sizes="112px"
              />
              <p className="mt-2 line-clamp-2 text-sm font-medium group-hover:underline">
                {p.name}
              </p>
              {p.subtitle && (
                <p className="line-clamp-2 text-xs text-neutral-400">
                  {p.subtitle}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
