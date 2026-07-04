// Identidad visual generativa y determinística por obra.
// En ausencia de reproducciones con derechos gestionados, cada registro se
// representa con una composición abstracta derivada de su paleta cromática
// documentada y su tipología. Cuando exista MediaAsset de tipo IMAGEN, la
// ficha lo mostrará en su lugar.

type Props = {
  slug: string;
  palette: string[];
  type: string;
  title?: string;
  className?: string;
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FALLBACK = ["#BF4213", "#1A1712", "#E7DFCE", "#4C6E58"];

export function ArtworkVisual({ slug, palette, type, title, className = "" }: Props) {
  const colors = palette.length >= 2 ? palette : FALLBACK;
  const rnd = mulberry32(hash(slug));
  const bg = colors[Math.floor(rnd() * colors.length)];
  const rest = colors.filter((c) => c !== bg);
  const pick = () => rest[Math.floor(rnd() * rest.length)] ?? colors[0];

  const els: JSX.Element[] = [];
  const W = 400;
  const H = 400;

  if (type === "PINTURA" || type === "MEDIOS_MIXTOS") {
    const n = 4 + Math.floor(rnd() * 4);
    for (let i = 0; i < n; i++) {
      els.push(
        <rect
          key={i}
          x={rnd() * W * 0.7}
          y={rnd() * H * 0.7}
          width={40 + rnd() * 180}
          height={40 + rnd() * 180}
          fill={pick()}
          opacity={0.72 + rnd() * 0.28}
          transform={`rotate(${(rnd() - 0.5) * 14} ${W / 2} ${H / 2})`}
        />
      );
    }
  } else if (type === "ESCULTURA" || type === "OBJETO" || type === "INSTALACION") {
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const cx = 60 + rnd() * (W - 120);
      const cy = 60 + rnd() * (H - 120);
      const r = 30 + rnd() * 90;
      els.push(
        rnd() > 0.5 ? (
          <circle key={i} cx={cx} cy={cy} r={r} fill={pick()} opacity={0.85} />
        ) : (
          <polygon
            key={i}
            points={`${cx},${cy - r} ${cx + r},${cy + r * 0.8} ${cx - r},${cy + r * 0.8}`}
            fill={pick()}
            opacity={0.85}
          />
        )
      );
    }
  } else if (type === "FOTOGRAFIA" || type === "VIDEO" || type === "DOCUMENTO") {
    els.push(<rect key="f" x={40} y={40} width={W - 80} height={H - 80} fill={pick()} opacity={0.9} />);
    els.push(<rect key="f2" x={70} y={70} width={W - 140} height={H - 140} fill={bg} opacity={0.55} />);
    const n = 14 + Math.floor(rnd() * 20);
    for (let i = 0; i < n; i++) {
      els.push(
        <circle key={`g${i}`} cx={rnd() * W} cy={rnd() * H} r={1 + rnd() * 2.5} fill={pick()} opacity={0.5} />
      );
    }
  } else if (type === "DIBUJO" || type === "GRABADO") {
    const n = 8 + Math.floor(rnd() * 10);
    for (let i = 0; i < n; i++) {
      const x1 = rnd() * W;
      const y1 = rnd() * H;
      els.push(
        <path
          key={i}
          d={`M ${x1} ${y1} q ${(rnd() - 0.5) * 200} ${(rnd() - 0.5) * 200} ${(rnd() - 0.5) * 300} ${(rnd() - 0.5) * 300}`}
          stroke={pick()}
          strokeWidth={1.5 + rnd() * 3}
          fill="none"
          opacity={0.8}
        />
      );
    }
  } else if (type === "PERFORMANCE") {
    const n = 5 + Math.floor(rnd() * 5);
    for (let i = 0; i < n; i++) {
      const cx = rnd() * W;
      const cy = rnd() * H;
      els.push(
        <ellipse
          key={i}
          cx={cx}
          cy={cy}
          rx={10 + rnd() * 40}
          ry={40 + rnd() * 120}
          fill="none"
          stroke={pick()}
          strokeWidth={2 + rnd() * 3}
          opacity={0.75}
          transform={`rotate(${rnd() * 180} ${cx} ${cy})`}
        />
      );
    }
  } else {
    // ARTE_DIGITAL y por defecto: retícula
    const cell = 40 + Math.floor(rnd() * 3) * 10;
    for (let x = 0; x < W; x += cell) {
      for (let y = 0; y < H; y += cell) {
        if (rnd() > 0.45) {
          els.push(
            <rect key={`${x}-${y}`} x={x + 2} y={y + 2} width={cell - 4} height={cell - 4} fill={pick()} opacity={0.4 + rnd() * 0.6} />
          );
        }
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={title ? `Representación visual abstracta de «${title}»` : "Representación visual abstracta"}
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width={W} height={H} fill={bg} />
      {els}
    </svg>
  );
}
