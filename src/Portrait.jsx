// Chân dung phác mực đơn giản (hình tạm), vẽ bằng SVG.
export default function Portrait({ name }) {
  return (
    <svg className="portrait" viewBox="0 0 120 150" role="img" aria-label={"Chân dung phác hoạ " + name}>
      <rect width="120" height="150" fill="#f3ecdd" />
      <circle cx="92" cy="28" r="18" fill="#c8836f" opacity=".28" />
      <path d="M14 150c4-34 22-46 46-46s42 12 46 46z" fill="#8fa3a0" opacity=".35" />
      <g fill="none" stroke="#2f2a26" strokeWidth="1.6" strokeLinecap="round">
        <path d="M42 62c0 22 8 34 18 34s18-12 18-34c0-20-8-30-18-30s-18 10-18 30z" fill="#f8f1e4" />
        <path d="M40 66C32 34 46 20 60 20s30 12 20 48c-1-18-8-26-20-28-10 6-16 12-20 26z" fill="#2f2a26" />
        <path d="M50 62q5-3 9 0M66 62q4-3 8 0M59 72q2 4 0 6M54 85q6 3 12 0" />
        <path d="M48 26q12-20 24 0M70 18l22-9" />
        <path d="M40 108l20 24 20-24M60 132v18M20 150c6-24 14-32 24-38M100 150c-6-24-14-32-24-38" />
      </g>
      <rect x="10" y="12" width="14" height="14" fill="#b84a39" />
    </svg>
  );
}
