// Hand-drawn style decorations (stars, sun, scribbles, arrows).
// All of them use currentColor, so colour them with a text-* class.

export function Sparkle({ className = "", ...props }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M20 0c1.4 10.2 4.8 16.6 20 20-15.2 3.4-18.6 9.8-20 20-1.4-10.2-4.8-16.6-20-20C15.2 16.6 18.6 10.2 20 0Z"
      />
    </svg>
  );
}

export function Burst({ className = "", ...props }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="m24 0 5.2 8.3 9.5-2.4 1.9 9.7 9.4 2.4-4.1 8.9 6.1 7.6-8.6 4.4-.1 9.9-9.8-1.2L24 48l-5.5-6.4-9.8 1.2-.1-9.9L0 28.5l6.1-7.6-4.1-8.9 9.4-2.4 1.9-9.7 9.5 2.4L24 0Z"
      />
    </svg>
  );
}

export function Sun({ className = "", ...props }) {
  const rays = Array.from({ length: 13 }, (_, i) => i);
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden="true" {...props}>
      <g stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none">
        {rays.map((i) => {
          const a = Math.PI + (i * Math.PI) / 12;
          return (
            <line
              key={i}
              x1={60 + Math.cos(a) * 34}
              y1={60 + Math.sin(a) * 34}
              x2={60 + Math.cos(a) * 56}
              y2={60 + Math.sin(a) * 56}
            />
          );
        })}
      </g>
      <path fill="currentColor" d="M26 60a34 34 0 0 1 68 0Z" />
    </svg>
  );
}

// Marker-style highlight, drawn under a word
export function Scribble({ className = "", ...props }) {
  return (
    <svg
      viewBox="0 0 300 40"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M6 22C60 8 120 6 190 12c40 3 80 2 104-2M20 33c50-10 110-12 170-8 36 2 70 0 96-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Loop-the-loop arrow
export function LoopArrow({ className = "", ...props }) {
  return (
    <svg viewBox="0 0 200 180" className={className} aria-hidden="true" {...props}>
      <path
        d="M20 150c-10-40 20-70 55-62 34 8 22 52-8 48-30-4-18-56 32-80 36-17 68-12 80 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="m160 40 22 6-4 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Little curly doodle line
export function Curl({ className = "", ...props }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true" {...props}>
      <path
        d="M4 8c30-8 50 10 38 28s-34 10-24-6 40-10 60 10 22 30 40 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
