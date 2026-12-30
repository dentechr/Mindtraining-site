// Het beeld van Kompas: een hart met een kompasnaald, in goud op donkerblauw.
// "Emotie is je kompas": je gevoel wijst de weg.
// alive: zachte ademende ringen en een naald die rustig beweegt, zodat Kompas voelt als iemand die luistert.
export default function KompasAvatar({ size = 44, badge = true, alive = false }: { size?: number; badge?: boolean; alive?: boolean }) {
  return (
    <span className={`relative inline-block flex-none${alive ? ' kp-alive' : ''}`} style={{ width: size, height: size }}>
      {alive && (<><span className="kp-ring" aria-hidden="true" /><span className="kp-ring kp-ring2" aria-hidden="true" /></>)}
      <svg viewBox="0 0 128 128" width={size} height={size} role="img" aria-label="Kompas" className="relative">
        <circle cx="64" cy="64" r="64" fill="#FFD37A" />
        <circle cx="64" cy="64" r="60" fill="#1E3C72" />
        <path
          d="M64 100 C 31 78, 21 60, 27 46 C 33 30, 53 28, 64 44 C 75 28, 95 30, 101 46 C 107 60, 97 78, 64 100 Z"
          fill="none" stroke="#FFD37A" strokeWidth="4.5" strokeLinejoin="round"
        />
        <g className={alive ? 'kp-needle' : undefined} transform={alive ? undefined : 'translate(64 64) rotate(35)'}>
          <polygon points="0,-30 6,0 0,4 -6,0" fill="#FFD37A" />
          <polygon points="0,30 6,0 0,-4 -6,0" fill="#5D7BB0" />
          <circle r="3.5" fill="#ffffff" />
        </g>
      </svg>
      {badge && (
        <span
          className="absolute rounded-md bg-white text-deep-blue font-semibold leading-none"
          style={{ right: -size * 0.12, bottom: -size * 0.04, fontSize: Math.max(9, size * 0.2), padding: `${Math.max(2, size * 0.04)}px ${Math.max(3, size * 0.07)}px` }}
        >
          AI
        </span>
      )}
    </span>
  );
}
