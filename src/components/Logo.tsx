export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="mdc" x1="0" y1="0" x2="48" y2="48">
            <stop stopColor="#8b5cf6" />
            <stop offset="0.55" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="12"
          fill="url(#mdc)"
          opacity="0.16"
        />
        <rect
          x="3.5"
          y="3.5"
          width="41"
          height="41"
          rx="11.5"
          stroke="url(#mdc)"
          strokeOpacity="0.5"
        />
        {/* a stylised summation / pi mark */}
        <path
          d="M16 16h16M16 16l9 8-9 8h16"
          stroke="url(#mdc)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
