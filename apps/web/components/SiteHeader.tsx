import Link from "next/link";

export const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL ?? "https://docs.soda.build";
export const GITHUB_URL = "https://github.com/sodabuild";

const linkClass =
  "inline-flex min-h-10 items-center rounded-md px-3 text-sm text-zinc-300 transition-colors hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950";

/** One header for the whole site. `current` marks the page you are on. */
export default function SiteHeader({ current }: { current?: "demo" }) {
  return (
    <header className="border-b border-zinc-800 px-4 sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3">
        <Link
          href="/"
          className="rounded-md text-xl font-semibold tracking-tight text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          SODA
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link href="/alpenglow" aria-current={current === "demo" ? "page" : undefined} className={`${linkClass} ${current === "demo" ? "text-zinc-50" : ""}`}>
            Demo
          </Link>
          <a href={DOCS_URL} target="_blank" rel="noreferrer" className={linkClass}>
            Docs <span aria-hidden="true">&nbsp;↗</span>
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={`${linkClass} hidden sm:inline-flex`}>
            GitHub <span aria-hidden="true">&nbsp;↗</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
