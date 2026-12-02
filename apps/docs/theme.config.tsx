import React from 'react'
import { DocsThemeConfig, useConfig } from 'nextra-theme-docs'

const config: DocsThemeConfig = {
  logo: (
    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, letterSpacing: '0.04em' }}>
      <img src="/logo.png?v=2" alt="" width={28} height={28} />
      SODA <span style={{ opacity: 0.6, fontWeight: 400 }}>docs</span>
    </span>
  ),
  banner: {
    key: 'soda-alpenglow-2026-12',
    dismissible: true,
    content: (
      <a href="https://sodalabs.org/alpenglow" target="_blank" rel="noreferrer">
        <strong>Live on testnet:</strong> real Alpenglow certificates checked on Base Sepolia. Try the demo →
      </a>
    ),
  },
  project: {
    link: 'https://github.com/sodabuild',
  },
  // "Edit this page" needs the repository itself, not the org.
  docsRepositoryBase: 'https://github.com/sodabuild/soda/tree/main/apps/docs',
  footer: {
    content: (
      <span>
        SODA: Solana-Owned Derived Authority. © 2026 SODA Labs. Testnet only, not audited.
      </span>
    ),
  },
  head: function Head() {
    const { frontMatter } = useConfig() as { frontMatter: { title?: string; description?: string } }
    const pageTitle = frontMatter.title ? `SODA Docs · ${frontMatter.title}` : 'SODA Docs'
    const description =
      frontMatter.description ||
      'SODA makes Solana the control layer for other blockchains: approve on Solana, and a light client on the other chain checks Solana finality before your account acts.'
    return (
      <>
        <title>{pageTitle}</title>
        {/* ?v= forces browsers past their cached copy of the old soda-can icon. */}
        <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
        <link rel="icon" type="image/png" href="/logo.png?v=2" />
        <link rel="apple-touch-icon" href="/logo.png?v=2" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content={description} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content="/logo.png" />
      </>
    )
  },
  sidebar: {
    defaultMenuCollapseLevel: 2,
    toggleButton: true,
  },
  toc: {
    backToTop: true,
  },
  darkMode: true,
  feedback: {
    content: null,
  },
  // No "Edit this page on GitHub" link.
  editLink: {
    component: null,
  },
}

export default config
