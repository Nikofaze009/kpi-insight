+# KPI-Insight

A management reporting prototype with a React dashboard and a Node.js API.
It summarizes public retail and predictive-maintenance data and displays
sales KPIs, drill-downs, and a simulated transaction replay.

## Run locally

```sh
npm ci
npm run dev
```

Open the address printed by Vite. The local dataset API uses the included
aggregate summary. See [data sources](DATA-SOURCES.md) for attribution
and directions to regenerate it. Some validation and audit screens use
sample records to illustrate the reporting workflow.
