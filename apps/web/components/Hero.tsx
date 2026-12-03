import Link from "next/link";

import ChainTrails from "@/components/ChainTrails";
import { DOCS_URL } from "@/components/SiteHeader";
import { SolanaLogomark } from "@/components/SolanaLogomark";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";
const secondary = `inline-flex min-h-11 items-center rounded-lg border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-500 ${focus}`;

// Chains a Solana account can act on: any chain that can check a BLS12-381
// signature can host the light client (EVM chains through EIP-2537; Sui and
// Aptos natively). Logos: Base's circle symbol from base-org/brand-kit (2023), Arbitrum from
// OffchainLabs/arbitrum-docs, Aptos from aptos-labs/explorer, the rest from
// Simple Icons (CC0).
const CHAINS: { name: string; src: string }[] = [
  { name: "Ethereum", src: "/logos/ethereum.svg" },
  { name: "Base", src: "/logos/base-symbol.svg" },
  { name: "Arbitrum", src: "/logos/arbitrum.svg" },
  { name: "Optimism", src: "/logos/optimism.svg" },
  { name: "Polygon", src: "/logos/polygon.svg" },
  { name: "BNB Chain", src: "/logos/bnbchain.svg" },
  { name: "Robinhood Chain", src: "/logos/robinhood.svg" },
  { name: "Sui", src: "/logos/sui.svg" },
  { name: "Aptos", src: "/logos/aptos.svg" },
];

const whiteBehind = "rounded-[2.5rem] bg-white shadow-[0_0_32px_20px_#fff]";

/** Landing hero: centred headline, two buttons, chain logo wall (Base, incident.io). Fills the first screen. */
export default function Hero() {
  return (
    // 6.5rem = announcement strip (2.5rem) + header bar (4rem), so the hero fills the rest of the screen.
    <section className="relative isolate flex min-h-[calc(100svh-6.5rem)] flex-col justify-center overflow-hidden py-16">
      {/* Background: chain-coloured trails moving on a dot grid. */}
      <ChainTrails className="pointer-events-none absolute inset-0 -z-10 size-full" />

      {/* One pure white panel behind the headline, buttons and chain wall, with a soft edge:
          trails move around it but never cross the words or the gaps between them. */}
      <div
        className={`mx-auto w-[calc(100%-2rem)] max-w-[80rem] px-6 py-10 text-center sm:px-10 sm:py-14 ${whiteBehind}`}
      >
        {/* Two lines from laptop width up; phones wrap naturally. */}
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-blue-950 sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
          Make{" "}
          <SolanaLogomark className="mx-1 inline-block h-[0.73em] w-auto align-baseline" />{" "}
          the central execution layer <br className="hidden lg:block" />
          for other blockchains.
        </h1>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/alpenglow"
            className={`inline-flex min-h-11 items-center rounded-lg bg-blue-950 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 ${focus}`}
          >
            Try the live demo
          </Link>
          <a
            href={DOCS_URL}
            target="_blank"
            rel="noreferrer"
            className={secondary}
          >
            Read the docs
          </a>
        </div>

        {/* Chain wall in two rows on laptops (incident.io, Intercom), all in one grey. */}
        <div className="mx-auto mt-16 max-w-5xl sm:mt-24">
          <p className="text-center text-sm font-medium text-zinc-700">
            One Solana account that acts on every chain.
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-y-6">
            {CHAINS.map((c) => (
              <li
                key={c.name}
                className="flex w-1/2 items-center justify-center gap-2.5 text-lg font-semibold tracking-tight text-zinc-500 sm:w-1/3 lg:w-1/5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.src}
                  alt=""
                  width={26}
                  height={26}
                  className="size-6.5 opacity-60 grayscale"
                />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
