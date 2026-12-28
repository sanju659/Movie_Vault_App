import Link from "next/link";

export default function CollectionSwitch({
  current,
  titleCount,
  peopleCount,
}: {
  current: "titles" | "people";
  titleCount: number;
  peopleCount: number;
}) {
  const items = [
    {
      key: "titles",
      href: "/collection",
      label: "Movies & series",
      count: titleCount,
    },
    {
      key: "people",
      href: "/collection/people",
      label: "People",
      count: peopleCount,
    },
  ] as const;

  return (
    <nav
      aria-label="Collection section"
      className="mb-6 flex gap-1 border-b border-neutral-800"
    >
      {items.map((i) => {
        const active = i.key === current;
        return (
          <Link
            key={i.key}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              active
                ? "border-amber-500 font-medium text-amber-400"
                : "border-transparent text-neutral-300 hover:text-white"
            }`}
          >
            {i.label} <span className="text-neutral-400">({i.count})</span>
          </Link>
        );
      })}
    </nav>
  );
}
