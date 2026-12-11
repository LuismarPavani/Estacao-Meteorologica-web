// Medidor de meio círculo para a umidade (o mesmo desenho das páginas dos ESPs): 0 a 100 %, faixas de
// fundo seca (até 30 %), confortável (40 a 60 %) e úmida (acima de 70 %), arco até o valor e ponteiro.
// O arco e o ponteiro andam por transição de CSS (classes .mval e .mpon no globals.css).

export const corUmid = (h: number) => (h < 30 ? '#ffb74d' : h <= 60 ? '#66bb6a' : h <= 70 ? '#4fc3f7' : '#5c6bc0');

const ARCO = 'M20 100A80 80 0 0 1 180 100';

type Props = {
  h: number | null;            // umidade (%); null = sem dado
  ok?: boolean;                // false = sensor com falha (fica cinza)
  rotulo?: string;             // texto embaixo (ex.: o conforto pelo ponto de orvalho)
};

export default function Medidor({ h, ok = true, rotulo }: Props) {
  const val = ok && h != null;
  const x = val ? Math.max(0, Math.min(100, h)) : 0;
  const cor = val ? corUmid(h) : 'var(--muted)';
  return (
    <div className="mm">
      {/* viewBox com margem: o arco (raio 80 em 100,100) fica igual e os números ficam fora dele */}
      <svg viewBox="-6 -16 212 146" width={186} height={128} aria-hidden="true">
        <path d={ARCO} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={18} strokeLinecap="round" />
        <path className="mval" d={ARCO} pathLength={100} fill="none" strokeWidth={18} strokeLinecap="round"
          strokeDasharray={100} style={{ strokeDashoffset: 100 - x, stroke: cor }} />
        <g fill="none" strokeWidth={4} strokeLinecap="round" strokeOpacity={0.6}>
          <path d="M40.1 96.2A60 60 0 0 1 64.7 51.5" stroke="#ffb74d" />
          <path d="M81.5 42.9A60 60 0 0 1 118.5 42.9" stroke="#66bb6a" />
          <path d="M135.3 51.5A60 60 0 0 1 159.9 96.2" stroke="#5c6bc0" />
        </g>
        <g className="mpon" style={{ transform: `rotate(${x * 1.8 - 90}deg)` }}>
          <path d="M97.4 98L100 50L102.6 98Z" fill="currentColor" fillOpacity={0.85} />
        </g>
        <circle cx={100} cy={100} r={6} fill="currentColor" fillOpacity={0.85} />
        <g fontSize={11} textAnchor="middle" fill="currentColor" fillOpacity={0.75}>
          <text x={20} y={125}>0</text><text x={180} y={125}>100</text><text x={100} y={-4}>50</text>
        </g>
      </svg>
      <div className="mtn" style={{ color: cor }}>{val ? <>{Math.round(h)}<small>%</small></> : '--'}</div>
      <div className="mts">{val ? rotulo ?? '' : 'sensor sem leitura'}</div>
    </div>
  );
}
