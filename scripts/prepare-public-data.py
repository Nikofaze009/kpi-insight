import csv
import json
from collections import defaultdict
from datetime import datetime
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data' / 'datasets' / 'raw'
SUMMARY = ROOT / 'data' / 'datasets' / 'summary.json'


def prepare_retail():
    workbook_path = RAW / 'online-retail' / 'Online Retail.xlsx'
    workbook = load_workbook(workbook_path, read_only=True, data_only=True)
    sheet = workbook.active
    headers = [str(cell).strip() for cell in next(sheet.iter_rows(values_only=True))]
    positions = {name: headers.index(name) for name in ('InvoiceNo', 'Quantity', 'InvoiceDate', 'UnitPrice', 'CustomerID')}
    monthly = defaultdict(lambda: {'netSalesGbp': 0.0, 'orders': set(), 'customers': set(), 'lineItems': 0})
    valid_rows = cancelled_rows = returned_rows = 0

    for row in sheet.iter_rows(values_only=True):
        invoice = str(row[positions['InvoiceNo']] or '')
        quantity = row[positions['Quantity']] or 0
        price = row[positions['UnitPrice']] or 0
        date = row[positions['InvoiceDate']]
        if not invoice or not isinstance(date, datetime):
            continue
        if invoice.startswith('C'):
            cancelled_rows += 1
            continue
        if quantity <= 0 or price <= 0:
            returned_rows += 1
            continue
        key = date.strftime('%Y-%m')
        entry = monthly[key]
        entry['netSalesGbp'] += float(quantity * price)
        entry['orders'].add(invoice)
        customer = row[positions['CustomerID']]
        if customer is not None:
            entry['customers'].add(str(customer))
        entry['lineItems'] += 1
        valid_rows += 1

    workbook.close()
    months = []
    for month in sorted(monthly):
        item = monthly[month]
        months.append({
            'month': month,
            'netSalesGbp': round(item['netSalesGbp'], 2),
            'orders': len(item['orders']),
            'customers': len(item['customers']),
            'lineItems': item['lineItems'],
        })
    return {
        'id': 'uci-online-retail',
        'name': 'UCI Online Retail',
        'source': 'University of California, Irvine Machine Learning Repository',
        'url': 'https://archive.ics.uci.edu/dataset/352/online+retail',
        'license': 'CC BY 4.0',
        'rows': 541909,
        'usableSalesRows': valid_rows,
        'cancelledInvoicesExcluded': cancelled_rows,
        'returnsAndInvalidRowsExcluded': returned_rows,
        'currency': 'GBP',
        'dateRange': [months[0]['month'], months[-1]['month']],
        'totalNetSalesGbp': round(sum(item['netSalesGbp'] for item in months), 2),
        'monthly': months,
    }


def prepare_ai4i():
    csv_path = RAW / 'ai4i-2020' / 'ai4i2020.csv'
    rows = 0
    failures = 0
    failure_modes = defaultdict(int)
    with csv_path.open('r', encoding='utf-8-sig', newline='') as file:
        reader = csv.DictReader(file)
        for row in reader:
            rows += 1
            failures += int(row.get('Machine failure') or 0)
            for mode in ('TWF', 'HDF', 'PWF', 'OSF', 'RNF'):
                failure_modes[mode] += int(row.get(mode) or 0)
    return {
        'id': 'uci-ai4i-2020',
        'name': 'AI4I 2020 Predictive Maintenance',
        'source': 'University of California, Irvine Machine Learning Repository',
        'url': 'https://archive.ics.uci.edu/dataset/601/ai4i+2020+',
        'license': 'CC BY 4.0',
        'rows': rows,
        'machineFailures': failures,
        'failureRatePercent': round(failures / rows * 100, 3) if rows else 0,
        'failureModes': dict(failure_modes),
    }


def main():
    SUMMARY.parent.mkdir(parents=True, exist_ok=True)
    result = {
        'generatedAt': datetime.now().astimezone().isoformat(timespec='seconds'),
        'retail': prepare_retail(),
        'manufacturing': prepare_ai4i(),
        'serviceComplaints': {
            'id': 'cfpb-consumer-complaints',
            'name': 'CFPB Consumer Complaint Database',
            'source': 'Consumer Financial Protection Bureau',
            'url': 'https://www.consumerfinance.gov/data-research/consumer-complaints/',
            'status': 'not-downloaded',
            'note': 'The official file download is blocked from this environment; the API and download links are documented in DATA-SOURCES.md.',
        },
    }
    SUMMARY.write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(f'Wrote {SUMMARY.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
