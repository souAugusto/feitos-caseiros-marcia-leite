/** Selo da marca inspirado na etiqueta da Márcia: círculo rendado rosa com nome em script. */
export function LogoBadge({ size = 56, className = "" }: { size?: number; className?: string }) {
  const bumps = 18;
  const r = 46;
  const scallops = Array.from({ length: bumps }, (_, i) => {
    const a = (i / bumps) * Math.PI * 2;
    return <circle key={i} cx={50 + Math.cos(a) * r} cy={50 + Math.sin(a) * r} r={6.2} />;
  });
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Feitos Caseiros da Márcia Leite"
    >
      <g fill="#d6336c">
        <circle cx="50" cy="50" r="46" />
        {scallops}
      </g>
      <circle cx="50" cy="50" r="40" fill="#fff" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="#d6336c" strokeWidth="1" strokeDasharray="1.5 3" />
      <text x="50" y="42" textAnchor="middle" fontFamily="'Dancing Script', cursive" fontWeight="700" fontSize="15" fill="#d6336c">
        Feitos
      </text>
      <text x="50" y="57" textAnchor="middle" fontFamily="'Dancing Script', cursive" fontWeight="700" fontSize="15" fill="#d6336c">
        Caseiros
      </text>
      <text x="50" y="71" textAnchor="middle" fontFamily="'Nunito Variable', sans-serif" fontWeight="800" fontSize="7" letterSpacing="0.6" fill="#a61e4d">
        MÁRCIA LEITE
      </text>
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoBadge size={compact ? 44 : 52} />
      <span className="leading-tight">
        <span className="block font-script text-2xl font-bold text-rosa">Feitos Caseiros</span>
        <span className="block text-[11px] font-extrabold tracking-[0.18em] text-rosa-escuro uppercase">
          da Márcia Leite
        </span>
      </span>
    </span>
  );
}
