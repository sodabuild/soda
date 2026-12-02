import Link from "next/link";

export const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL ?? "https://docs.soda.build";
export const GITHUB_URL = "https://github.com/sodabuild";

const linkClass =
  "inline-flex min-h-10 items-center rounded-md px-3 text-sm text-zinc-800 transition-colors hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

/** One header for the whole site. `current` marks the page you are on. */
export default function SiteHeader({ current }: { current?: "demo" }) {
  return (
    <header className="border-b border-zinc-200 px-4 sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={28} height={28} className="size-7" />
          SODA
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          {/* No "Demo" link on the demo page itself. */}
          {current !== "demo" ? (
            <Link href="/alpenglow" className={linkClass}>
              Demo
            </Link>
          ) : null}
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
