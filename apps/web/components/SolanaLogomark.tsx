import { useId } from "react";

/**
 * The official Solana logomark (the three gradient bars), unchanged, from
 * solana-foundation/solana-com (apps/web/public/src/img/logos-solana/
 * logotype.inline.svg), the file solana.com itself uses. Do not add shadows,
 * blur, patterns, other colours, or change the spacing: those are the banned
 * uses on solana.com/branding.
 */
export function SolanaLogomark({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const grad = `solmark-grad-${id}`;
  return (
    <svg
      role="img"
      aria-label="Solana"
      viewBox="0 0 25.6 22.2"
      fill="none"
      className={className}
    >
      <path
        fill={`url(#${grad})`}
        d="m25.033 17.458-4.087 4.382a.945.945 0 0 1-.692.302H.879a.476.476 0 0 1-.348-.798l4.082-4.382a.946.946 0 0 1 .692-.302H24.68a.473.473 0 0 1 .353.798Zm-4.087-8.827a.955.955 0 0 0-.692-.302H.879a.475.475 0 0 0-.348.798l4.082 4.385a.956.956 0 0 0 .692.302H24.68a.476.476 0 0 0 .346-.798l-4.08-4.385ZM.879 5.483h19.375a.945.945 0 0 0 .692-.302L25.033.798a.475.475 0 0 0-.09-.724A.473.473 0 0 0 24.68 0H5.305a.946.946 0 0 0-.692.302L.531 4.685a.475.475 0 0 0 .348.798Z"
      />
      <defs>
        <linearGradient
          id={grad}
          x1="2.494"
          x2="22.809"
          y1="22.671"
          y2="-.233"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset=".08" stopColor="#9945FF" />
          <stop offset=".3" stopColor="#8752F3" />
          <stop offset=".5" stopColor="#5497D5" />
          <stop offset=".6" stopColor="#43B4CA" />
          <stop offset=".72" stopColor="#28E0B9" />
          <stop offset=".97" stopColor="#19FB9B" />
        </linearGradient>
      </defs>
    </svg>
  );
}
