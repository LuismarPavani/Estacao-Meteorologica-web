import { Device, batteryInfo, chargeInfo } from '@/lib/format';

export default function Battery({ device, detail = true }: { device: Device; detail?: boolean }) {
  const b = batteryInfo(device);
  const cls = b.kind === 'ok' || b.kind === 'none' ? '' : b.kind;
  // Estado de carga (firmware 3.12+): só com a bateria ativa
  const c = b.pct !== null ? chargeInfo(device.charge_state) : null;
  const charging = c?.state === 'charging';
  return (
    <div className="batt-info">
      <div className={`batt ${cls}${charging ? ' charging' : ''}`}>
        <span className="icon">
          {b.pct !== null && <i style={{ width: `${Math.max(b.pct, 4)}%` }} />}
          {charging && (
            <svg className="bolt" viewBox="0 0 12 16" aria-hidden="true">
              <path d="M7.5 .8 1.8 9h3.6L4.2 15.2 10.2 7H6.6z" />
            </svg>
          )}
        </span>
        <span className="value">
          {b.pct !== null ? <>{b.pct}<small>%</small></> : '--'}
        </span>
      </div>
      <div className="sub">
        {b.status}{detail && b.volts !== null ? `, ${b.volts.toFixed(2).replace('.', ',')} V` : ''}
      </div>
      {c ? (
        <div className={`sub charge ${c.state}`}>{c.icon} {c.text}</div>
      ) : (
        <>
          {device.external_power === true && <div className="sub">Energia externa conectada</div>}
          {device.external_power === false && <div className="sub">Funcionando na bateria</div>}
        </>
      )}
      {b.kind === 'low' && device.external_power !== true && <div className="warn">Bateria baixa, recarregue em breve.</div>}
    </div>
  );
}
