export function Feather() {
  return (
    <svg width="42" height="50" viewBox="0 0 44 52" fill="none" aria-hidden="true">
      <g transform="rotate(25 23 23)">
        <path fill="#12625a" d="M23 1C12 6 5 17 10 27c2 5 7 8 13 12 6-4 12-9 14-15C40 15 32 6 23 1Z"/>
        <path fill="#359477" d="M23 2C10 13 7 24 23 38 36 24 34 13 23 2Z"/>
        <path fill="#efb449" d="M23 8c-12 7-12 18 0 23 12-5 12-16 0-23Z"/>
        <ellipse cx="23" cy="20" rx="6" ry="7" fill="#159aab"/>
        <path fill="#0f3154" d="M23 26c-9-5-2-13 0-7 4-6 9 2 0 7Z"/>
        <path stroke="#bb7627" strokeLinecap="round" strokeWidth="1.4" d="M23 32q1 11-6 21M6 17q-1 13 17 23 16-9 17-22M10 35l12 8 12-8"/>
      </g>
    </svg>
  );
}

export default function Brand() {
  return <span className="braj-brand"><Feather/>Braj<span>Soul</span></span>;
}
