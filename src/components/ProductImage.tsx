// Renders as literal inline SVG DOM content — not an <img src>, not a data
// URI, not any external URL. There is no "loading" step at all: if this
// component renders, the image is visible, full stop.
//
// Sizing is set explicitly via inline style AND the SVG's own
// preserveAspectRatio (the SVG-native equivalent of CSS object-fit:cover),
// rather than relying on the Tailwind `object-cover` utility class — that
// class targets CSS object-fit, which does not reliably apply to inline
// <svg> elements the way it does to <img>/<video>, and depending on the
// browser can result in the SVG computing to zero visible size even
// though it's genuinely present in the DOM. This is the second image fix
// attempt; the first (this same inline-SVG approach, but sized only via
// CSS classes) apparently still didn't render.
//
// `src` still accepts a real http(s) URL for when actual product
// photography is wired in later — only a bare label (no protocol) renders
// as this placeholder.

function wrapLabel(label: string, maxCharsPerLine = 16): string[] {
  const words = label.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

export default function ProductImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const isRealUrl = /^(https?:)?\/\//.test(src) || src.startsWith("data:");

  if (isRealUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} style={{ display: "block", width: "100%", height: "100%" }} />;
  }

  const lines = wrapLabel(src);
  const lineHeight = 42;
  const startY = 300 - ((lines.length - 1) * lineHeight) / 2;

  return (
    <svg
      viewBox="0 0 600 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
      role="img"
      aria-label={alt}
    >
      <rect width="600" height="600" fill="#EEECE5" />
      <text
        x="300"
        fontFamily="Georgia, serif"
        fontSize="28"
        fill="#10182B"
        textAnchor="middle"
      >
        {lines.map((line, i) => (
          <tspan key={i} x="300" y={startY + i * lineHeight}>
            {line}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
