import { ExternalLink, TriangleAlert } from 'lucide-react';

function Count({ value }) {
  return Number(value || 0).toLocaleString();
}

export default function PublicDatasetPanel({ data, error }) {
  const retail = data?.retail;
  const manufacturing = data?.manufacturing;
  const complaints = data?.serviceComplaints;

  return <section className="public-data-panel" aria-labelledby="public-data-title">
    <div className="public-data-heading">
      <div><h2 id="public-data-title">Connected public datasets</h2><p>Source summaries are fetched from the local KPI-Insight API.</p></div>
      <span className={`api-connection-pill ${error ? 'api-connection-offline' : 'api-connection-online'}`}><i/>{error ? 'API OFFLINE' : data ? 'API CONNECTED' : 'CONNECTING'}</span>
    </div>
    {error ? <div className="public-data-error" role="status"><TriangleAlert size={16}/><span>The local dataset API is unavailable. Start the project API, then refresh this page. Sample dashboard values remain available.</span></div> : <div className="public-data-grid">
      <article className="public-source-card"><div className="public-source-top"><span className="public-source-index">01</span><span className="public-source-type">RETAIL · UCI</span></div><h3>{retail?.name || 'UCI Online Retail'}</h3><p className="public-source-subtitle">Historical transaction records</p><div className="public-source-metric"><strong><Count value={retail?.rows}/></strong><span>transactions</span></div><div className="public-source-detail"><span>Usable sales rows</span><b><Count value={retail?.usableSalesRows}/></b></div><div className="public-source-detail"><span>Net sales</span><b>£{Number(retail?.totalNetSalesGbp || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</b></div><div className="public-source-footer"><span>{retail?.dateRange?.join(' — ') || '—'}</span><a href={retail?.url} target="_blank" rel="noreferrer">SOURCE <ExternalLink size={11}/></a></div></article>
      <article className="public-source-card"><div className="public-source-top"><span className="public-source-index">02</span><span className="public-source-type">OPERATIONS · UCI</span></div><h3>{manufacturing?.name || 'AI4I 2020 Maintenance'}</h3><p className="public-source-subtitle">Synthetic industrial maintenance data</p><div className="public-source-metric"><strong>{Number(manufacturing?.failureRatePercent || 0).toFixed(2)}<small>%</small></strong><span>machine failure rate</span></div><div className="public-source-detail"><span>Observations</span><b><Count value={manufacturing?.rows}/></b></div><div className="public-source-detail"><span>Machine failures</span><b><Count value={manufacturing?.machineFailures}/></b></div><div className="public-source-footer"><span>CC BY 4.0 · UCI</span><a href={manufacturing?.url} target="_blank" rel="noreferrer">SOURCE <ExternalLink size={11}/></a></div></article>
      <article className={`public-source-card public-source-pending ${complaints?.status === 'not-downloaded' ? 'has-note' : ''}`}><div className="public-source-top"><span className="public-source-index">03</span><span className="public-source-type">SERVICE · CFPB</span></div><h3>{complaints?.name || 'Consumer Complaints'}</h3><p className="public-source-subtitle">Company response and issue records</p><div className="public-pending-note"><TriangleAlert size={16}/><span>{complaints?.note || 'Dataset not available in the API yet.'}</span></div><div className="public-source-footer"><span>Public data · API/CSV</span><a href={complaints?.url} target="_blank" rel="noreferrer">SOURCE <ExternalLink size={11}/></a></div></article>
    </div>}
    {data?.generatedAt && <div className="public-data-updated">SUMMARY PREPARED {new Date(data.generatedAt).toLocaleString()}</div>}
  </section>;
}
