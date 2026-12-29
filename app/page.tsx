import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";
import Image from "next/image";
import {
  HiSparkles,
  HiArrowUpRight,
  HiMagnifyingGlass,
  HiRectangleStack,
  HiStar,
} from "react-icons/hi2";

const films = [
  {
    title: "The Grand Cinema",
    category: "YOUR WATCHLIST",
    image:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700&q=85",
    className: "md:translate-y-8",
  },
  {
    title: "Stories on Film",
    category: "YOUR COLLECTION",
    image:
      "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=700&q=85",
    className: "md:-translate-y-5",
  },
  {
    title: "The Art of Cinema",
    category: "YOUR MEMORIES",
    image:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=700&q=85",
    className: "md:translate-y-12",
  },
];

export default async function Home() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="min-h-screen overflow-hidden bg-[#090909] text-white">
      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/2 h-125 w-175 -translate-x-1/2 rounded-full bg-amber-500/6 blur-[150px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,#090909_75%)]" />
      </div>

      {/* Navigation */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-xl text-amber-400">
            <HiSparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-[0.18em]">
            WATCH<span className="text-amber-400">VAULT</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/login"
            className="rounded-full px-4 py-2.5 text-neutral-300 transition hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-amber-400 px-5 py-2.5 font-semibold text-black transition hover:bg-amber-300"
          >
            Sign up <HiArrowUpRight className="ml-1 inline h-4 w-4" />
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-6 pb-20 pt-20 text-center md:px-10 md:pb-28 md:pt-28">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-4 py-2 text-[11px] font-medium tracking-[0.22em] text-amber-300">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          YOUR PERSONAL CINEMA DIARY
        </div>

        <h1 className="max-w-4xl text-5xl leading-[1.08] font-semibold tracking-tight sm:text-6xl md:text-8xl">
          Every movie
          <br />
          leaves a{" "}
          <span className="font-serif italic text-amber-400">mark.</span>
        </h1>

        <p className="mt-7 max-w-xl text-base leading-8 text-neutral-400 md:text-lg">
          Discover films, build your personal collection, track your viewing
          history, and keep the stories that stay with you.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="group rounded-full bg-amber-400 px-7 py-4 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-amber-300"
          >
            Start your collection
            <HiArrowUpRight className="ml-3 inline h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/15 px-7 py-4 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/5"
          >
            I already have an account
          </Link>
        </div>

        {/* Cinematic image strip */}
        <div className="relative mt-24 w-full max-w-5xl">
          <div className="absolute -inset-10 rounded-full bg-amber-500/[0.07] blur-[100px]" />

          <div className="relative grid grid-cols-3 items-center gap-3 md:gap-7">
            {films.map((film) => (
              <div
                key={film.title}
                className={`group relative overflow-hidden rounded-xl border border-white/10 bg-neutral-900 shadow-2xl ${film.className}`}
              >
                <div className="relative aspect-3/4 overflow-hidden">
                  <Image
                    src={film.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 320px, 33vw"
                    className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                  />
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-left md:p-6">
                  <p className="hidden text-[10px] tracking-[0.2em] text-amber-300 md:block">
                    {film.category}
                  </p>
                  <p className="mt-1 text-xs font-medium text-white md:text-lg">
                    {film.title}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-12 text-[10px] tracking-[0.3em] text-neutral-400">
            DISCOVER · COLLECT · REMEMBER
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="relative border-t border-white/[0.07]">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2 md:items-center md:px-10 md:py-32">
          <div>
            <p className="text-xs font-medium tracking-[0.25em] text-amber-400">
              MORE THAN JUST WATCHING
            </p>

            <h2 className="mt-5 max-w-lg text-4xl leading-tight font-semibold tracking-tight md:text-5xl">
              A home for every story you experience.
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-neutral-400">
              Some movies entertain us. Some inspire us. And some stay with us
              long after the credits roll.
            </p>
            <p className="mt-5 text-base leading-8 text-neutral-400">
              WatchVault brings your movie life together. Keep a watchlist,
              organise your collection, record every viewing, and save your own
              ratings and reviews — all in one place.
            </p>

            <Link
              href="/signup"
              className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-amber-400 transition hover:text-amber-300"
            >
              Make it yours <HiArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Three simple concepts */}
      <section className="relative mx-auto max-w-7xl px-6 pb-28 md:px-10 md:pb-36">
        <div className="mb-12 text-center">
          <p className="text-xs tracking-[0.25em] text-amber-400">
            YOUR CINEMA, YOUR WAY
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
            Discover. Collect. Remember.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Discover",
              description:
                "Find films and explore stories waiting to be watched.",
              icon: HiMagnifyingGlass,
            },
            {
              number: "02",
              title: "Collect",
              description:
                "Build your watchlist and organise the movies you love.",
              icon: HiRectangleStack,
            },
            {
              number: "03",
              title: "Remember",
              description:
                "Keep your viewing history, ratings, reviews and memories.",
              icon: HiStar,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.number}
                className="group rounded-2xl border border-white/8 bg-white/2.5 p-8 transition duration-300 hover:-translate-y-1 hover:border-amber-400/30 hover:bg-white/4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-widest text-neutral-600">
                    {item.number}
                  </span>

                  <Icon className="h-7 w-7 text-amber-400/80 transition group-hover:text-amber-400" />
                </div>

                <h3 className="mt-10 text-xl font-semibold">{item.title}</h3>

                <p className="mt-3 text-sm leading-7 text-neutral-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative border-y border-white/[0.07] bg-linear-to-b from-[#15120c] to-[#0d0c0a] px-6 py-24 text-center md:py-32">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.09),transparent_65%)]" />

        <div className="relative mx-auto max-w-2xl">
          <p className="text-xs tracking-[0.25em] text-amber-400">
            THE CREDITS HAVEN'T ROLLED YET
          </p>
          <h2 className="mt-6 text-4xl leading-tight font-semibold tracking-tight md:text-6xl">
            Your movie journey starts here.
          </h2>
          <p className="mt-6 text-sm leading-7 text-neutral-400 md:text-base">
            Create your own space for the films you watch, the stories you love,
            and the memories you make.
          </p>
          <Link
            href="/signup"
            className="mt-9 inline-flex rounded-full bg-amber-400 px-8 py-4 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-amber-300"
          >
            Create your WatchVault account
            <HiArrowUpRight className="ml-2 inline h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 text-xs text-neutral-400 sm:flex-row md:px-10">
        <Link href="/" className="font-bold tracking-[0.18em] text-neutral-300">
          WATCH<span className="text-amber-400">VAULT</span>
        </Link>

        <p>Made for people who love movies.</p>

        <div className="flex items-center gap-5">
          <Link href="/privacy" className="transition hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="transition hover:text-white">
            Terms
          </Link>
        </div>
      </footer>
    </main>
  );
}
