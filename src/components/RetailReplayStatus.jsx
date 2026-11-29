import { useEffect, useState } from 'react';

export default function RetailReplayStatus() {
  const [record, setRecord] = useState(null);
  const [status, setStatus] = useState('connecting');
  const [lastUpdated, setLastUpdated] = useState(() => new Date());

  useEffect(() => {
    const stream = new EventSource('/api/stream');
    stream.addEventListener('status', () => setStatus('connected'));
    stream.addEventListener('retail-record', event => {
      try {
        setRecord(JSON.parse(event.data));
        setLastUpdated(new Date());
        setStatus('connected');
      } catch {
        setStatus('reconnecting');
      }
    });
    stream.onerror = () => setStatus('reconnecting');
    return () => stream.close();
  }, []);

  return <>
    <div className="retail-replay-banner" style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '14px 18px',
      marginBottom: 24,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className={`status-dot ${status === 'connected' ? 'status-dot-green' : 'status-dot-orange'}`} aria-hidden="true" />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--color-primary)' }}>
          <strong>Historical data replay</strong> Public UCI retail records replay from the local API every 3 seconds. This sample stream is not current business activity.
        </span>
      </div>
      <span className="live-updated-at" role="status" aria-live="polite" style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.04em' }}>
        {status === 'connected' ? 'REPLAY CONNECTED' : status === 'reconnecting' ? 'REPLAY OFFLINE' : 'CONNECTING…'} · {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </span>
    </div>
    {record && <div className="card-surface retail-replay-record" style={{ padding: '18px 22px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 5 }}>LATEST STREAMED RETAIL PERIOD · {record.replayPosition}/{record.replayTotal}</div>
        <strong style={{ fontSize: 19 }}>{record.month}</strong>
      </div>
      <div><strong>£{Number(record.revenueGbp).toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong><div style={{ fontSize: 11, color: '#888' }}>net sales · historical</div></div>
      <div><strong>{Number(record.orders).toLocaleString()}</strong><div style={{ fontSize: 11, color: '#888' }}>orders in period</div></div>
      <div><strong>{Number(record.recordCount).toLocaleString()}</strong><div style={{ fontSize: 11, color: '#888' }}>line items replayed</div></div>
      <span className="chip chip-neutral" style={{ fontSize: 11 }}>BACKEND SSE · 3 SEC</span>
    </div>}
  </>;
}
