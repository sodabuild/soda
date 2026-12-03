import "@/styles/globals.css";
import "@solana/wallet-adapter-react-ui/styles.css";
import type { AppProps } from "next/app";
import { Geist_Mono, Mona_Sans } from "next/font/google";
import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";

// Devnet (default) or whatever the embedded env overrides to. The wallet
// adapter doesn't care which cluster — Phantom will sign txs for any
// network we tell it about.
const SOLANA_RPC =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "https://api.devnet.solana.com";
// Optional. web3.js derives the WebSocket from the RPC host, which is wrong
// for providers that serve them separately (Solami: rpc.solami.dev for HTTP,
// ws.solami.dev/ws/sol for WebSocket). Must be referenced literally so Next
// inlines it into the browser bundle.
const SOLANA_WS = process.env.NEXT_PUBLIC_SOLANA_WS_URL || undefined;

// Mona Sans (GitHub, SIL Open Font License): the heading font crossmint.com
// uses. Variable weight and width. Geist Mono stays for code.
// They are set on :root below, so text outside the page wrapper (the wallet
// picker opens on <body>) uses them too. styles/globals.css maps them to
// font-sans and font-mono.
const monaSans = Mona_Sans({ subsets: ["latin"], variable: "--font-mona-sans", axes: ["wdth"] });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export default function App({ Component, pageProps }: AppProps) {
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);
  const config = useMemo(
    () => ({ commitment: "confirmed" as const, wsEndpoint: SOLANA_WS }),
    [],
  );
  return (
    <ConnectionProvider endpoint={SOLANA_RPC} config={config}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <style>{`:root{--font-mona-sans:${monaSans.style.fontFamily};--font-geist-mono:${geistMono.style.fontFamily};}`}</style>
          <div className="font-sans">
            <Component {...pageProps} />
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

