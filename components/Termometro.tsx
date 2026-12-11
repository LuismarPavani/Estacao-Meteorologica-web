// Termômetro animado (o mesmo desenho das páginas dos ESPs): enche de 0 a 50 °C, com a cor pela faixa
// de temperatura. O nível anda por transição de CSS (classe .tniv no globals.css).

export const corTemp = (t: number) =>
  t < 10 ? '#64b5f6' : t < 18 ? '#4dd0e1' : t < 26 ? '#81c784' : t < 32 ? '#ffb74d' : '#ef5350';

const dec = (n: number) => n.toFixed(1).replace('.', ',');
const hora = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;

type Props = {
  t: number | null;            // temperatura (°C); null = sem dado
  ok?: boolean;                // false = sensor com falha (fica cinza)
  min?: number | null;         // mínima e máxima do período mostrado
  max?: number | null;
  quando?: string | null;      // hora da leitura (ISO)
};

export default function Termometro({ t, ok = true, min, max, quando }: Props) {
  const val = ok && t != null;
  const cor = val ? corTemp(t) : 'var(--muted)';
  // O líquido vai de y=102 (dentro do bulbo) a y=8; a escala de 0 a 50 °C fica entre y=88 e y=8
  const nivel = val ? Math.min(1, (14 + Math.max(0, Math.min(50, t)) * 1.6) / 94) : 0.06;
  const h = hora(quando);
  return (
    <div className="mt">
      <svg viewBox="0 0 50 120" width={50} height={120} aria-hidden="true">
        {/* contorno único: o tubo encontra o bulbo em y=93,05 (sem bordas cruzadas) */}
        <path d="M12 11a7 7 0 0 1 14 0V93.05a13 13 0 1 1-14 0Z" fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeOpacity={0.3} strokeWidth={1.5} />
        <rect className="tniv" x={15.5} y={8} width={7} height={94} style={{ transform: `scaleY(${nivel})`, fill: cor }} />
        <circle className="tbul" cx={19} cy={104} r={9.5} style={{ fill: cor }} />
        <circle cx={15.6} cy={100.5} r={2.6} fill="#fff" fillOpacity={0.45} />
        <path d="M29 88h5M29 72h3M29 56h5M29 40h3M29 24h5M29 8h3" stroke="currentColor" strokeOpacity={0.45} />
        <g fontSize={9} fill="currentColor" fillOpacity={0.75}>
          <text x={37} y={91}>0</text><text x={37} y={59}>20</text><text x={37} y={27}>40</text>
        </g>
      </svg>
      <div>
        <div className="mtn" style={{ color: cor }}>{val ? <>{dec(t)}<small>°C</small></> : '--'}</div>
        <div className="mts">
          {val ? (
            <>
              {min != null && max != null && <>mín {dec(min)}° · máx {dec(max)}°<br /></>}
              {h && <>lida às {h}</>}
            </>
          ) : 'sensor sem leitura'}
        </div>
      </div>
    </div>
  );
}
