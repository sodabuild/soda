import { useEffect, useRef } from "react";

// Hero background: trails of boxes that move on a dot grid like the game
// Snake. Each trail is one destination chain: its brand colour, with the
// chain's logo in white inside each box. Most trails start on the left and
// move right: actions leave Solana and run on the other chains. Aptos has no
// brand colour, so it has no trail.
type Chain = {
  color: string;
  logo: string;
  ratio?: number; // logo width / height, when not square
  lightOnly?: boolean; // keep only the light parts (logo has a dark background shape)
};
const CHAINS: Chain[] = [
  { color: "#627EEA", logo: "/logos/ethereum.svg" },
  // Base's circle symbol (brand-kit, April 2023): the newer square mark is
  // only a white square inside a box, so it does not read as a logo here.
  { color: "#0052FF", logo: "/logos/base-symbol.svg" },
  { color: "#12AAFF", logo: "/logos/arbitrum.svg", ratio: 1080 / 1218.5, lightOnly: true },
  { color: "#FF0420", logo: "/logos/optimism.svg" },
  { color: "#8247E5", logo: "/logos/polygon.svg" },
  { color: "#F0B90B", logo: "/logos/bnbchain.svg" },
  { color: "#00C805", logo: "/logos/robinhood.svg" },
  { color: "#4DA2FF", logo: "/logos/sui.svg" },
];

const CELL = 26; // grid spacing in CSS pixels
const SEG = 18; // size of one trail box
const LOGO = 12; // logo size inside a box
const TICK_MS = 130; // fastest trails move one grid step per tick
const MAX_ALPHA = 0.45; // the head; the tail fades out

/** The logo as a white mark, drawn once at 3x for sharp edges. */
function whiteMark(c: Chain, img: HTMLImageElement): HTMLCanvasElement {
  const px = LOGO * 3;
  const off = document.createElement("canvas");
  off.width = off.height = px;
  const o = off.getContext("2d")!;
  const r = c.ratio ?? 1;
  const w = r < 1 ? px * r : px;
  const h = r < 1 ? px : px / r;
  o.drawImage(img, (px - w) / 2, (px - h) / 2, w, h);
  if (c.lightOnly) {
    const d = o.getImageData(0, 0, px, px);
    for (let i = 0; i < d.data.length; i += 4) {
      const lum = (0.2126 * d.data[i] + 0.7152 * d.data[i + 1] + 0.0722 * d.data[i + 2]) / 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
      d.data[i + 3] = lum > 0.35 ? d.data[i + 3] : 0;
    }
    o.putImageData(d, 0, 0);
  } else {
    o.globalCompositeOperation = "source-in";
    o.fillStyle = "#fff";
    o.fillRect(0, 0, px, px);
  }
  return off;
}

type P = { x: number; y: number };
type Trail = {
  chain: Chain;
  body: P[];
  dir: P;
  len: number; // body length in boxes
  every: number; // moves once every 1 to 3 ticks, so speeds differ
  wait: number;
  turnRate: number; // chance to turn at each step
  ttl: number; // steps left before the head stops and the tail catches up
};

export default function ChainTrails({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0;
    let rows = 0;
    let trails: Trail[] = [];
    let raf = 0;
    let last = 0;
    let ticks = 0;
    let onScreen = true;

    const marks = new Map<Chain, HTMLCanvasElement>();
    let alive = true;
    for (const c of CHAINS) loadMark(c);

    // The logo files set no width or height, and some browsers (Firefox) will
    // not draw such an SVG on a canvas. So fetch the file, give it a fixed size,
    // and wait until the image is decoded before making the white mark.
    async function loadMark(c: Chain) {
      try {
        const svg = await (await fetch(c.logo)).text();
        const r = c.ratio ?? 1;
        const w = r < 1 ? 240 * r : 240;
        const h = r < 1 ? 240 : 240 / r;
        // Replace any size the file sets: a second width or height is invalid.
        const sized = svg.replace(/<svg\b[^>]*>/, (tag) =>
          tag.replace(/\s(width|height)="[^"]*"/g, "").replace(/^<svg/, `<svg width="${w}" height="${h}"`),
        );
        // Wait for "load", not img.decode(): Chrome sometimes rejects decode() for SVG.
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = reject;
          i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
        });
        if (!alive) return;
        marks.set(c, whiteMark(c, img));
        draw();
      } catch {
        // No logo: the box still shows in the chain colour.
      }
    }

    const rand = (n: number) => Math.floor(Math.random() * n);
    const inside = (p: P) => p.x >= 0 && p.y >= 0 && p.x < cols && p.y < rows;

    const DIRS: P[] = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];

    /** A new trail. `replacing` is the trail it takes over from: its chain becomes free. */
    function spawn(replacing?: Trail): Trail {
      // Pick one of the least-used chains on screen, so colours stay spread out:
      // with 12 trails and 8 chains, no colour shows more than twice.
      const uses = new Map(CHAINS.map((c) => [c, 0]));
      for (const t of trails) if (t !== replacing) uses.set(t.chain, (uses.get(t.chain) ?? 0) + 1);
      const fewest = Math.min(...uses.values());
      const free = CHAINS.filter((c) => uses.get(c) === fewest);
      const chain = free[rand(free.length)];
      let x: number;
      let y: number;
      let dir: P;
      if (Math.random() < 0.5) {
        // Grow from a random point on the grid, in a random direction.
        x = rand(cols);
        y = rand(rows);
        dir = DIRS[rand(4)];
      } else {
        // Enter from a random edge.
        const e = rand(4);
        dir = DIRS[e];
        x = e === 0 ? -1 : e === 1 ? cols : rand(cols);
        y = e === 2 ? -1 : e === 3 ? rows : rand(rows);
      }
      return {
        chain,
        body: [{ x, y }],
        dir,
        len: 5 + rand(16),
        every: 1 + rand(3),
        wait: rand(3),
        turnRate: 0.05 + Math.random() * 0.2,
        ttl: 25 + rand(70),
      };
    }

    function step(t: Trail) {
      if (t.ttl <= 0) {
        // The head has stopped: the tail catches up and the trail ends.
        t.body.pop();
        return;
      }
      t.ttl--;
      // Turn 90 degrees at random, like a Tron light cycle. Never reverse.
      if (Math.random() < t.turnRate) {
        const s = Math.random() < 0.5 ? 1 : -1;
        t.dir = { x: t.dir.y * s, y: t.dir.x * s };
      }
      const h = t.body[0];
      t.body.unshift({ x: h.x + t.dir.x, y: h.y + t.dir.y });
      if (t.body.length > t.len) t.body.pop();
    }

    function tick() {
      ticks++;
      // Replace in place, so a trail spawned earlier in this tick counts as in use.
      for (let n = 0; n < trails.length; n++) {
        const t = trails[n];
        if ((ticks + t.wait) % t.every !== 0) continue;
        step(t);
        const gone = t.body.length === 0 || (t.body.length >= t.len && !t.body.some(inside));
        if (gone) trails[n] = spawn(t);
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const newCols = Math.ceil(width / CELL);
      const newRows = Math.ceil(height / CELL);
      // Same grid: keep the trails where they are, only redraw.
      if (newCols === cols && newRows === rows && trails.length) {
        draw();
        return;
      }
      cols = newCols;
      rows = newRows;
      // Up to 12 trails on a laptop screen, fewer on smaller screens.
      const count = Math.min(12, Math.max(4, Math.round((cols * rows) / 140)));
      trails = [];
      for (let n = 0; n < count; n++) {
        const t = spawn();
        // Start part-way through, so the first frame is not empty.
        for (let i = rand(20); i > 0; i--) step(t);
        trails.push(t);
      }
      draw();
    }

    function draw() {
      if (!canvas || !ctx) return;
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#d4d4d8"; // zinc-300 grid dots
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          ctx.beginPath();
          ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const t of trails) {
        const mark = marks.get(t.chain);
        t.body.forEach((p, i) => {
          if (!inside(p)) return;
          const cx = p.x * CELL + CELL / 2;
          const cy = p.y * CELL + CELL / 2;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(cx - SEG / 2, cy - SEG / 2, SEG, SEG, 4);
          else ctx.rect(cx - SEG / 2, cy - SEG / 2, SEG, SEG);
          // A solid white box first, so the grid dot never shows through a light box.
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#fff";
          ctx.fill();
          const a = MAX_ALPHA * (1 - i / t.len) + 0.05;
          ctx.globalAlpha = a;
          ctx.fillStyle = t.chain.color;
          ctx.fill();
          // The logo is stronger than its light box, so it stays readable.
          ctx.globalAlpha = Math.min(1, a * 2.2);
          if (mark) ctx.drawImage(mark, cx - LOGO / 2, cy - LOGO / 2, LOGO, LOGO);
        });
      }
      ctx.globalAlpha = 1;
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (!onScreen || now - last < TICK_MS) return;
      last = now;
      tick();
      draw();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(canvas);
    resize();
    // Size again once layout settles and once the page has loaded, in case the
    // first measure ran before the page styles applied.
    const settle = requestAnimationFrame(resize);
    window.addEventListener("load", resize, { once: true });
    // Visitors who turn off animations see one still frame.
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(settle);
      window.removeEventListener("load", resize);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
