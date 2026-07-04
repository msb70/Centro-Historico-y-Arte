type Props = {
  name: string;
  palette?: string[];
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

const DUOS: [string, string][] = [
  ["#1A1712", "#BF4213"],
  ["#2E4636", "#E7DFCE"],
  ["#3A3357", "#D9A441"],
  ["#7C2E10", "#F5F1E8"],
  ["#1F3A4D", "#C86A4A"],
];

export function PersonMark({ name, palette, className = "" }: Props) {
  const h = hash(name);
  const [bg, fg] =
    palette && palette.length >= 2 ? [palette[0], palette[1]] : DUOS[h % DUOS.length];
  const initials = name
    .split(" ")
    .filter((w) => w.length > 2 || /^[A-ZÁÉÍÓÚ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  const off = (h % 30) - 15;

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={name} className={className} preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="200" fill={bg} />
      <circle cx={100 + off} cy={78} r={52} fill={fg} opacity="0.16" />
      <circle cx={100 - off} cy={132} r={70} fill={fg} opacity="0.1" />
      <text
        x="100"
        y="118"
        textAnchor="middle"
        fill={fg}
        style={{ font: "600 64px Fraunces, Georgia, serif" }}
      >
        {initials}
      </text>
    </svg>
  );
}
