# Public data used by KPI-Insight

The dashboard API serves a compact summary calculated from the public source files stored in `data/datasets/raw/`.

## UCI Online Retail

- Source: [UCI Machine Learning Repository, Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail)
- Downloaded file: `data/datasets/raw/online-retail.zip` (contains `Online Retail.xlsx`)
- License: CC BY 4.0; credit Chen (2015), UCI Machine Learning Repository.
- Coverage: December 2010 through December 2011.
- Processing: cancelled invoices, returned quantities, and non-positive prices are excluded from net-sales aggregates. Currency remains GBP.

## AI4I 2020 Predictive Maintenance

- Source: [UCI Machine Learning Repository, AI4I 2020](https://archive.ics.uci.edu/dataset/601/ai4i+2020+)
- Downloaded file: `data/datasets/raw/ai4i-2020.zip` (contains `ai4i2020.csv`)
- License: CC BY 4.0; cite the UCI AI4I 2020 dataset and its DOI, `10.24432/C5HS5C`.
- Coverage: 10,000 machine observations. UCI describes this as a synthetic dataset reflecting industrial predictive-maintenance data.

## CFPB Consumer Complaint Database

- Source: [Consumer Financial Protection Bureau](https://www.consumerfinance.gov/data-research/consumer-complaints/)
- The direct CSV archive and API endpoints returned access-denied responses from this environment, so no CFPB rows are included in the current backend response.
- CFPB offers a public API and CSV exports; its release notes limit filtered exports to 100,000 complaints. A complaint rate is not a customer-satisfaction score and the CFPB cautions that its complaints are not representative of all consumers.

## Preparing the summary

After downloading/extracting the UCI source files, run `python scripts/prepare-public-data.py`. This writes `data/datasets/summary.json`; the backend reads that file through `/api/datasets` and `/api/kpis`.
