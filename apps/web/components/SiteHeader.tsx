import Link from "next/link";

export const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL ?? "https://docs.soda.build";
export const GITHUB_URL = "https://github.com/sodabuild";
export const X_URL = "https://x.com/soda_labs_";
export const RESEARCH_URL = "https://github.com/sodabuild/research";

// GitHub and X marks from Simple Icons (CC0).
const GITHUB_PATH =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";
const X_PATH =
  "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

// No display class here: each use adds inline-flex or hidden md:inline-flex.
const iconLink = `size-10 items-center justify-center rounded-md text-zinc-600 transition-colors hover:text-zinc-950 ${focus}`;
const navLink = `inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-950 ${focus}`;

type MenuItem = { label: string; desc: string; href: string; external?: boolean };

// The header's dropdowns. Every link points at a page or section that exists today.
const MENUS: { label: string; href: string; items: MenuItem[] }[] = [
  {
    label: "Protocol",
    href: "/#how",
    items: [
      { label: "How it works", desc: "Approve on Solana, act on the other chain.", href: "/#how" },
      { label: "Why SODA", desc: "One Solana wallet, an account on every chain.", href: "/#why" },
      { label: "Try the demo", desc: "Approve in Phantom, deposit on Base Sepolia.", href: "/alpenglow" },
    ],
  },
  {
    label: "Build",
    href: "/#dev",
    items: [
      { label: "Docs", desc: "Guides and reference for building with SODA.", href: DOCS_URL, external: true },
      { label: "GitHub", desc: "The open source code.", href: GITHUB_URL, external: true },
      { label: "Research", desc: "Design notes and open questions.", href: RESEARCH_URL, external: true },
    ],
  },
  {
    label: "Network",
    href: "/#proof",
    items: [
      { label: "Testnet RPC", desc: "Connect to our Alpenglow test network.", href: "/#dev" },
      { label: "Live proof", desc: "Real certificates checked on Base Sepolia.", href: "/#proof" },
      { label: "Status", desc: "Testnet only, not audited, and what is still trusted.", href: "/#status" },
    ],
  },
];

/** A centre link with a dropdown that opens on hover and on keyboard focus (Crossmint, Monad). */
function NavMenu({ label, href, items }: { label: string; href: string; items: MenuItem[] }) {
  const item = `block rounded-lg px-3 py-2.5 transition-colors hover:bg-zinc-50 ${focus}`;
  return (
    <div className="group relative">
      <Link href={href} className={`${navLink} gap-1`}>
        {label}
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-3.5 text-zinc-400 transition-transform duration-150 group-focus-within:rotate-180 group-hover:rotate-180"
        >
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
      {/* pt-2 bridges the gap, so the menu stays open while the pointer moves down to it. */}
      <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-2 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <ul className="rounded-xl border border-zinc-200 bg-white p-2 shadow-lg shadow-zinc-900/5">
          {items.map((i) => {
            const body = (
              <>
                <span className="block text-sm font-semibold text-zinc-900">
                  {i.label}
                  {i.external ? <span aria-hidden="true" className="ml-1 text-zinc-400">↗</span> : null}
                </span>
                <span className="mt-0.5 block text-sm leading-5 text-zinc-600">{i.desc}</span>
              </>
            );
            return (
              <li key={i.label}>
                {i.external ? (
                  <a href={i.href} target="_blank" rel="noreferrer" className={item}>
                    {body}
                  </a>
                ) : (
                  <Link href={i.href} className={item}>
                    {body}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/**
 * One header for the whole site: a thin announcement strip, then the bar.
 * `current` marks the page you are on.
 */
export default function SiteHeader({ current }: { current?: "demo" }) {
  const onDemo = current === "demo";
  return (
    <header className="relative z-40">
      {/* Announcement strip */}
      <div className="bg-blue-950 px-4 text-center text-sm text-blue-100 sm:px-6">
        <p className="mx-auto flex min-h-10 max-w-6xl flex-wrap items-center justify-center gap-x-2 py-2">
          <span>
            <span className="font-semibold text-white">Live on testnet</span>
            <span className="sm:hidden">.</span>
            <span className="hidden sm:inline">: real Alpenglow certificates checked on Base Sepolia.</span>
          </span>
          {onDemo ? (
            <a href={DOCS_URL} target="_blank" rel="noreferrer" className="rounded font-semibold text-emerald-300 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
              How it works →
            </a>
          ) : (
            <Link href="/alpenglow" className="rounded font-semibold text-emerald-300 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
              Try the demo →
            </Link>
          )}
        </p>
      </div>

      {/* Main bar */}
      <div className="border-b border-zinc-200 bg-white px-4 sm:px-6">
        {/* Three parts (Sui, Monad, Jito): logo left, links in the true centre,
            icon links and one action button right (Unruggable, Jito, Monad). */}
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4">
          <Link href="/" className={`inline-flex items-center gap-2 justify-self-start rounded-md text-lg font-semibold tracking-tight text-zinc-950 ${focus}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png?v=2" alt="" width={28} height={28} className="size-7" />
            SODA
          </Link>

          {/* The demo page has no centre links: only the X and GitHub icons on the right. */}
          {onDemo ? null : (
            <nav aria-label="Main" className="hidden items-center gap-2 md:flex">
              {MENUS.map((m) => (
                <NavMenu key={m.label} {...m} />
              ))}
              <a href={DOCS_URL} target="_blank" rel="noreferrer" className={navLink}>
                Docs
              </a>
            </nav>
          )}

          <div className="col-start-3 flex items-center gap-1 justify-self-end">
            {/* Phones on the landing page: the centre links hide, so Docs moves here. */}
            {onDemo ? null : (
              <a href={DOCS_URL} target="_blank" rel="noreferrer" className={`${navLink} md:hidden`}>
                Docs
              </a>
            )}
            {/* X: always on the demo page; on the landing page only from tablet width up. */}
            <a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="SODA on X"
              className={`${iconLink} ${onDemo ? "inline-flex" : "hidden md:inline-flex"}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
                <path d={X_PATH} />
              </svg>
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="SODA on GitHub" className={`${iconLink} inline-flex`}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[1.125rem] fill-current">
                <path d={GITHUB_PATH} />
              </svg>
            </a>
            {onDemo ? null : (
              <Link
                href="/alpenglow"
                className={`ml-2 inline-flex min-h-10 items-center whitespace-nowrap rounded-lg bg-blue-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-900 ${focus}`}
              >
                Try the demo
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
