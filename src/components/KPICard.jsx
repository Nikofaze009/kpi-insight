import { Link } from 'react-router-dom';

export default function KPICard({ kpi, to }) {
  const onTarget = kpi.id === 'defect' ? kpi.value <= kpi.target : kpi.value >= kpi.target;
  const diff = (kpi.value - kpi.target).toFixed(1);
  const pct = Math.min(100, (kpi.value / kpi.target) * 100);

  return (
    <Link
      to={to || `/dashboard/drilldown?kpi=${encodeURIComponent(kpi.id)}`}
      className="kpi-card-link"
      aria-label={`View ${kpi.name} KPI details`}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: 20,
        cursor: 'pointer',
        transition: 'border-color 0.15s',
        display: 'flex', flexDirection: 'column', gap: 14,
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', color: '#999', marginBottom: 4 }}>
            {kpi.department.toLowerCase()} · {kpi.period.toLowerCase()}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--color-primary)' }}>
            {kpi.name}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span className={`status-dot status-dot-${onTarget ? 'green' : 'orange'}`} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', color: '#888' }}>
            {onTarget ? 'on target' : 'watch'}
          </span>
        </div>
      </div>

      {/* Value */}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{
            fontFamily: 'var(--font-sans)', fontSize: 42, fontWeight: 500,
            color: 'var(--color-primary)', lineHeight: 1,
          }} key={kpi.value.toFixed(2)} className="kpi-live-value">{kpi.value.toFixed(1)}</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 16, color: '#888' }}>{kpi.unit}</span>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 12,
            color: onTarget ? '#16a34a' : 'var(--color-tertiary)',
            marginLeft: 4,
          }}>
            {kpi.trend === 'up' ? '↑' : '↓'} {Math.abs(kpi.change)}{kpi.unit}
          </span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#999', marginTop: 4, letterSpacing: '0.04em' }}>
          target: {kpi.target}{kpi.unit}
          <span style={{ color: onTarget ? '#16a34a' : 'var(--color-tertiary)', marginLeft: 8 }}>
            {diff > 0 ? '+' : ''}{diff}{kpi.unit}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="progress-bar">
          <div
            className={`progress-fill ${onTarget ? 'progress-fill-green' : 'progress-fill-orange'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Fraction row */}
      <div style={{
        display: 'flex', gap: 0,
        background: 'var(--color-neutral)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
      }}>
        <div style={{ flex: 1, padding: '10px 12px', borderRight: '1px solid var(--color-border)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#999', marginBottom: 3, letterSpacing: '0.06em' }}>numerator</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500, color: 'var(--color-primary)' }}>{kpi.numerator.toLocaleString()}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#aaa', letterSpacing: '0.06em' }}>{kpi.numeratorLabel}</div>
        </div>
        <div style={{ flex: 1, padding: '10px 12px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#999', marginBottom: 3, letterSpacing: '0.06em' }}>denominator</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500, color: 'var(--color-primary)' }}>{kpi.denominator.toLocaleString()}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#aaa', letterSpacing: '0.06em' }}>{kpi.denominatorLabel}</div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#16a34a', letterSpacing: '0.04em' }}>
            {kpi.includedRecords} included
          </span>
          <span style={{ color: '#ccc' }}>·</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-error)', letterSpacing: '0.04em' }}>
            {kpi.excludedRecords} excluded
          </span>
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.04em' }}>
          dq {kpi.dataQuality}%
        </span>
      </div>
    </Link>
  );
}
