import Link from "next/link";

export const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL ?? "https://docs.soda.build";
export const GITHUB_URL = "https://github.com/sodabuild";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

const navLink = `inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 ${focus}`;

// Section links of the landing page. On other pages they lead back to it.
const SECTIONS = [
  { label: "How it works", href: "/#how" },
  { label: "Proof", href: "/#proof" },
  { label: "Developers", href: "/#dev" },
];

/** One header for the whole site. `current` marks the page you are on. */
export default function SiteHeader({ current }: { current?: "demo" }) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/70 sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6">
        <Link href="/" className={`inline-flex shrink-0 items-center gap-2 rounded-md text-lg font-semibold tracking-tight text-zinc-950 ${focus}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={28} height={28} className="size-7" />
          SODA
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {SECTIONS.map((s) => (
            <Link key={s.href} href={s.href} className={navLink}>
              {s.label}
            </Link>
          ))}
          <a href={DOCS_URL} target="_blank" rel="noreferrer" className={navLink}>
            Docs
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <a href={DOCS_URL} target="_blank" rel="noreferrer" className={`${navLink} md:hidden`}>
            Docs
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="SODA on GitHub"
            className={`inline-flex size-10 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 ${focus}`}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-5 fill-current">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
          {current !== "demo" ? (
            <Link
              href="/alpenglow"
              className={`inline-flex min-h-10 items-center rounded-lg bg-zinc-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 ${focus}`}
            >
              Try the demo
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
