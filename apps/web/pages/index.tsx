// Landing page of sodalabs.org. The live demo is /alpenglow.
import Head from "next/head";
import Link from "next/link";

import SiteHeader, { DOCS_URL, GITHUB_URL } from "@/components/SiteHeader";

const RPC_URL = "https://rpc.soda.build";
const X_URL = "https://x.com/soda_labs_";
const RESEARCH_URL = "https://github.com/sodabuild/research";

// Real runs on Base Sepolia, 2 Dec 2026: a Phantom-style approval on our
// Alpenglow test network, its finality certificate, then the Aave deposit.
const PROOF = {
  lightClient: "0x505465d28621d0d2755c8449701facd15cc1e5df",
  certificateTx: "0x6dd43631aa7f16f60c290e6421948215a6944c7b2b1295079e203bd79d5eac47",
  depositTx: "0xc8251ca5dfa47a4a7965c0e7a1cfa04c19bf071445009ce6b7b2a483ba4d6dd6",
};
const basescan = (kind: "tx" | "address", h: string) => `https://sepolia.basescan.org/${kind}/${h}`;
const short = (h: string) => `${h.slice(0, 8)}…${h.slice(-4)}`;

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950";

const STEPS = [
  {
    n: "1",
    title: "Approve on Solana",
    body: "Sign one ordinary Solana transaction in Phantom. It names the exact action: the chain, the contract, the amount, a nonce, and a deadline.",
  },
  {
    n: "2",
    title: "Solana finalizes it",
    body: "Alpenglow's validators finalize the block with one BLS certificate, signed by validators that hold most of the stake.",
  },
  {
    n: "3",
    title: "The other chain checks Solana",
    body: "A light client on Base verifies that certificate on-chain. Then your SODA account there runs exactly the call you approved, and nothing else.",
  },
];

const POINTS = [
  { title: "No second wallet", body: "One Solana key controls an account on every EVM chain. No ETH to hold, no network to switch." },
  { title: "No key on a server", body: "Nobody holds a private key for your account, and no committee can sign for it." },
  { title: "No bridge for authority", body: "The destination chain checks Solana's own finality. Bridges still move funds; SODA gives the authority." },
  { title: "Programs can own it too", body: "A vault, a DAO, or an agent on Solana gets its own account on other chains, under its own rules." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Head>
        <title>SODA · Solana controls every chain</title>
        <meta
          name="description"
          content="SODA makes Solana the control layer for other blockchains. Approve on Solana; a light client checks Solana's Alpenglow finality; your account on the other chain acts."
        />
      </Head>
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-medium text-emerald-300">Built on Solana Alpenglow</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-zinc-50 sm:text-6xl">
              Stay on Solana. Act on every chain.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
              SODA makes Solana the control layer for other blockchains. Keep your SOL and USDC on Solana, sign
              once in Phantom, and your own account on Base lends on Aave. The other chain checks Solana&apos;s
              finality itself, so no one else holds the keys.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/alpenglow"
                className={`inline-flex min-h-11 items-center rounded-lg bg-emerald-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300 ${focus}`}
              >
                Try the live demo
              </Link>
              <a
                href={DOCS_URL}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex min-h-11 items-center rounded-lg border border-zinc-700 px-5 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 ${focus}`}
              >
                Read the docs <span aria-hidden="true">&nbsp;↗</span>
              </a>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how" className="border-t border-zinc-800 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 id="how" className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              How it works
            </h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
                  <span
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center rounded-full border border-emerald-400/40 font-mono text-sm text-emerald-300"
                  >
                    {s.n}
                  </span>
                  <h3 className="mt-4 font-semibold text-zinc-50">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-300">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Why */}
        <section aria-labelledby="why" className="border-t border-zinc-800 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 id="why" className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              One Solana wallet. An account on every chain.
            </h2>
            <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {POINTS.map((p) => (
                <li key={p.title}>
                  <h3 className="font-semibold text-zinc-50">{p.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-300">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Proof */}
        <section aria-labelledby="proof" className="border-t border-zinc-800 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 id="proof" className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              It runs today, on testnet
            </h2>
            <p className="mt-3 max-w-2xl text-zinc-300">
              Every step is a public transaction. These come from one run of the demo, end to end in about 10
              seconds.
            </p>
            <dl className="mt-8 divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900/60">
              {[
                { k: "Alpenglow certificate verified on Base Sepolia", href: basescan("tx", PROOF.certificateTx), v: short(PROOF.certificateTx) },
                { k: "Aave deposit from the SODA account", href: basescan("tx", PROOF.depositTx), v: short(PROOF.depositTx) },
                { k: "Light client contract", href: basescan("address", PROOF.lightClient), v: short(PROOF.lightClient) },
              ].map((row) => (
                <div key={row.k} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="text-sm text-zinc-300">{row.k}</dt>
                  <dd>
                    <a href={row.href} target="_blank" rel="noreferrer" className={`rounded font-mono text-sm text-emerald-300 hover:underline ${focus}`}>
                      {row.v} <span aria-hidden="true">↗</span>
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Developers */}
        <section aria-labelledby="dev" className="border-t border-zinc-800 px-4 py-16 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
            <div className="min-w-0">
              <h2 id="dev" className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
                Build on our Alpenglow test network
              </h2>
              <p className="mt-3 text-zinc-300">
                The network behind the demo is public. Point any Solana tool at it, and take test SOL from its
                faucet. It is a test chain and it can be reset, so keep nothing of value on it.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center rounded-lg border border-zinc-700 px-4 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 ${focus}`}>
                  Source on GitHub <span aria-hidden="true">&nbsp;↗</span>
                </a>
                <a href={RESEARCH_URL} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center rounded-lg border border-zinc-700 px-4 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 ${focus}`}>
                  Research <span aria-hidden="true">&nbsp;↗</span>
                </a>
              </div>
            </div>
            <pre className="min-w-0 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900 p-5 font-mono text-sm leading-7 text-zinc-200">
              <code>
                <span className="text-zinc-500"># public RPC, HTTP and WebSocket</span>
                {"\n"}solana config set --url {RPC_URL}
                {"\n"}solana airdrop 1
                {"\n"}solana slot
              </code>
            </pre>
          </div>
        </section>

        {/* Status */}
        <section aria-labelledby="status" className="border-t border-zinc-800 px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 id="status" className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
              Status
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-300">
              Testnet only, and not audited. The finality certificate is real and checked on-chain. Two steps are
              still trusted in the prototype: an admin loads the validator set, and our relayer attests that the
              approval is in the block. Replacing both with proofs is the work we are doing next.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800 px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-zinc-400">
          <span>© 2026 SODA Labs</span>
          <nav aria-label="Footer" className="flex flex-wrap gap-1">
            {[
              { label: "Demo", href: "/alpenglow", external: false },
              { label: "Docs", href: DOCS_URL, external: true },
              { label: "GitHub", href: GITHUB_URL, external: true },
              { label: "X", href: X_URL, external: true },
            ].map((l) =>
              l.external ? (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className={`inline-flex min-h-10 items-center rounded px-2 hover:text-zinc-100 ${focus}`}>
                  {l.label}
                </a>
              ) : (
                <Link key={l.label} href={l.href} className={`inline-flex min-h-10 items-center rounded px-2 hover:text-zinc-100 ${focus}`}>
                  {l.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      </footer>
    </div>
  );
}
