import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const summaryPath = join(here, '..', 'data', 'datasets', 'summary.json');
const host = '127.0.0.1';
const port = Number(process.env.API_PORT || 3001);
const replayClients = new Set();

async function readSummary() {
  return JSON.parse(await readFile(summaryPath, 'utf8'));
}

function sendJson(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(data));
}

const server = createServer(async (request, response) => {
  const path = new URL(request.url || '/', `http://${host}:${port}`).pathname;
  if (request.method !== 'GET') return sendJson(response, 405, { error: 'Method not allowed' });

  try {
    if (path === '/api/health') {
      return sendJson(response, 200, { status: 'ok', service: 'kpi-insight-local-api' });
    }

    if (path === '/api/stream') {
      const summary = await readSummary();
      const months = summary.retail.monthly;
      response.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      response.write(`event: status\ndata: ${JSON.stringify({ mode: 'historical-replay', source: summary.retail.name })}\n\n`);
      let index = 0;
      const timer = setInterval(() => {
        if (response.destroyed) return;
        const month = months[index % months.length];
        const event = {
          id: `${Date.now()}-${index}`,
          timestamp: new Date().toISOString(),
          source: summary.retail.id,
          month: month.month,
          revenueGbp: month.netSalesGbp,
          orders: month.orders,
          customers: month.customers,
          recordCount: month.lineItems,
          replayPosition: (index % months.length) + 1,
          replayTotal: months.length,
        };
        response.write(`id: ${event.id}\nevent: retail-record\ndata: ${JSON.stringify(event)}\n\n`);
        index += 1;
      }, 3000);
      const heartbeat = setInterval(() => {
        if (!response.destroyed) response.write(': keep-alive\n\n');
      }, 15000);
      const cleanup = () => {
        clearInterval(timer);
        clearInterval(heartbeat);
        replayClients.delete(response);
      };
      replayClients.add(response);
      request.on('close', cleanup);
      response.on('close', cleanup);
      return;
    }

    const summary = await readSummary();
    if (path === '/api/datasets') return sendJson(response, 200, summary);

    if (path === '/api/kpis') {
      const months = summary.retail.monthly;
      const latest = months.at(-1);
      const previous = months.at(-2);
      const latestRevenueAchievement = previous?.netSalesGbp
        ? latest.netSalesGbp / previous.netSalesGbp * 100
        : 0;
      return sendJson(response, 200, {
        updatedAt: summary.generatedAt,
        sourceType: 'historical-public-datasets',
        kpis: [
          {
            id: 'retail-sales',
            name: 'Retail Sales vs Previous Month',
            value: Number(latestRevenueAchievement.toFixed(2)),
            unit: '%',
            currentMonth: latest.month,
            comparisonMonth: previous.month,
            numerator: latest.netSalesGbp,
            denominator: previous.netSalesGbp,
            formula: 'Current month net sales ÷ previous month net sales × 100',
            sourceId: summary.retail.id,
          },
          {
            id: 'machine-failure-rate',
            name: 'Machine Failure Rate',
            value: summary.manufacturing.failureRatePercent,
            unit: '%',
            numerator: summary.manufacturing.machineFailures,
            denominator: summary.manufacturing.rows,
            formula: 'Machine failures ÷ total observations × 100',
            sourceId: summary.manufacturing.id,
          },
        ],
      });
    }

    return sendJson(response, 404, { error: 'Not found' });
  } catch (error) {
    console.error('API request failed:', error.message);
    return sendJson(response, 500, { error: 'Dataset summary is unavailable' });
  }
});

server.listen(port, host, () => {
  console.log(`KPI-Insight API listening on http://${host}:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
