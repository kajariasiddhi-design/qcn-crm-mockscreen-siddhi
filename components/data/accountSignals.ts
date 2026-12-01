// Account-level AdEx and seasonality signals for the Business growth module and the Accounts tab.
// Illustrative: the account list, its AdEx category mapping, TV ad volumes and yearly trends.
// Where an account also appears in the AdEx Dec'25 file, its Dec'25 volume is the real one.

import {
  ADEX_DEC25_INDEX,
  ADEX_MONTH_LABELS,
  ALL_AMS,
  AdexSeries,
  CAL_MONTH,
  CURRENT_AM,
  CURRENT_MONTH_IDX,
  FY_IDX,
  FY_MONTHS,
  SEASONALITY,
  adexBrands,
  adexSeries,
  ALL_REGIONS,
  rnd,
} from './analytics';
import { AdexBrand } from './adexDec25';

// ---------------------------------------------------------------- Qube's accounts, by account manager
// [account, AdEx category, Dec'25 TV ad seconds, yearly trend in ad volume, account manager, name in the AdEx file]
type AccountRow = [string, string, number, number, string, string?];

const ACCOUNT_ROWS: AccountRow[] = [
  // Arjun Kapoor (the account manager in the AM view); the first ten are the accounts on the Accounts tab
  ['Hindustan Unilever Ltd', 'Household products', 120000, 0.22, 'Arjun Kapoor'],
  ['Tata Motors', 'Auto', 70000, -0.15, 'Arjun Kapoor'],
  ['Titan Company Ltd', 'Jewellery and accessories', 60000, 0.28, 'Arjun Kapoor'],
  ['Jindal Steel & Power', 'Building and industrial materials', 30000, -0.12, 'Arjun Kapoor'],
  ['Zomato Ltd', 'Services', 45000, 0.31, 'Arjun Kapoor'],
  ['Reliance Retail', 'Retail', 40890, 0.18, 'Arjun Kapoor', 'Reliance Retail'],
  ['Maruti Suzuki', 'Auto', 90000, 0.09, 'Arjun Kapoor'],
  ['Nykaa', 'Personal care', 25000, -0.2, 'Arjun Kapoor'],
  ['ICICI Bank', 'BFSI', 55000, 0.14, 'Arjun Kapoor'],
  ['Amul', 'Food and beverages', 50000, -0.08, 'Arjun Kapoor'],
  ['Kia India', 'Auto', 62901, 0.24, 'Arjun Kapoor', 'Kia Motors Corporation'],
  ['Hyundai Motor India', 'Auto', 43050, -0.1, 'Arjun Kapoor', 'Hyundai Motor India'],
  ['GSK Consumer Healthcare', 'Personal care', 73240, 0.12, 'Arjun Kapoor', 'Glaxo Smithkline'],
  ['Bajaj Electricals', 'Durables', 30000, -0.17, 'Arjun Kapoor'],
  ['Himalaya Wellness', 'Personal healthcare', 40000, 0.2, 'Arjun Kapoor'],
  ["Haldiram's", 'Food and beverages', 28000, 0.16, 'Arjun Kapoor'],
  ['Peter England', 'Textiles and clothing', 22000, -0.22, 'Arjun Kapoor'],
  ['Manyavar', 'Textiles and clothing', 18000, 0.26, 'Arjun Kapoor'],
  ['Kalyan Jewellers', 'Jewellery and accessories', 35000, -0.06, 'Arjun Kapoor'],
  ['HDFC Life', 'BFSI', 30000, -0.14, 'Arjun Kapoor'],
  ['Bajaj Finserv', 'BFSI', 38000, 0.07, 'Arjun Kapoor'],
  ['Berger Paints', 'Building and industrial materials', 17000, 0.11, 'Arjun Kapoor'],
  ['LG Electronics India', 'Durables', 42000, 0.05, 'Arjun Kapoor'],
  ['Amity University', 'Education', 26000, -0.18, 'Arjun Kapoor'],
  ['Aakash Educational Services', 'Education', 21000, 0.33, 'Arjun Kapoor'],
  ['Dr Lal PathLabs', 'Personal healthcare', 15000, -0.09, 'Arjun Kapoor'],
  ['DLF', 'Services', 24000, -0.25, 'Arjun Kapoor'],
  ['Godrej Consumer Products', 'Household products', 37767, 0.04, 'Arjun Kapoor', 'Godrej Consumer Products'],
  ['Mahindra Tractors', 'Agriculture', 20000, 0.19, 'Arjun Kapoor'],
  ['Delhi Tourism (DTTDC)', 'Government and others', 30000, -0.04, 'Arjun Kapoor'],
  // Rest of the region
  ['Hero MotoCorp', 'Auto', 50000, 0.15, 'Rahul Khanna'],
  ['Orient Electric', 'Durables', 32000, -0.11, 'Rahul Khanna'],
  ['Punjab National Bank', 'BFSI', 26000, 0.08, 'Rahul Khanna'],
  ['Mother Dairy', 'Food and beverages', 30000, -0.14, 'Rahul Khanna'],
  ['V-Mart Retail', 'Retail', 14000, 0.29, 'Rahul Khanna'],
  ['Dalmia Bharat Cement', 'Building and industrial materials', 22000, 0.17, 'Anaya Sharma'],
  ['Medanta', 'Services', 18000, -0.19, 'Anaya Sharma'],
  ['Fabindia', 'Textiles and clothing', 16000, 0.13, 'Anaya Sharma'],
  ['JK Cement', 'Building and industrial materials', 20000, -0.07, 'Anaya Sharma'],
  ['Joyalukkas', 'Jewellery and accessories', 27000, 0.21, 'Anaya Sharma'],
  ['MG Motor India', 'Auto', 41000, -0.16, 'Vikram Singh'],
  ['Bikanervala', 'Food and beverages', 15000, 0.24, 'Vikram Singh'],
  ['Sharda University', 'Education', 14000, 0.1, 'Vikram Singh'],
  ['Paper Boat', 'Food and beverages', 19000, -0.05, 'Vikram Singh'],
  ['Blue Star', 'Durables', 28000, 0.06, 'Vikram Singh'],
  ['Liberty Shoes', 'Jewellery and accessories', 12000, 0.18, 'Priya M'],
  ['Emami', 'Personal care', 26000, -0.13, 'Priya M'],
  ['Haryana Tourism', 'Government and others', 20000, 0.09, 'Priya M'],
  ['SBI Life Insurance', 'BFSI', 33000, 0.05, 'Priya M'],
  ['Max Healthcare', 'Services', 17000, -0.21, 'Priya M'],
];

// ---------------------------------------------------------------- the comparison window
// Latest three months of AdEx against the same three months a year earlier
const N = ADEX_MONTH_LABELS.length;
const WINDOW = [N - 3, N - 2, N - 1];
const short = (l: string) => l.split(' ')[0];
export const ADEX_WINDOW_LABEL = `${short(ADEX_MONTH_LABELS[N - 3])}–${ADEX_MONTH_LABELS[N - 1]}`;
export const ADEX_WINDOW_LY_LABEL = `${short(ADEX_MONTH_LABELS[N - 15])}–${ADEX_MONTH_LABELS[N - 13]}`;

const windowTotals = (s: AdexSeries) => {
  const cur = WINDOW.reduce((t, i) => t + s.values[i], 0);
  const ly = WINDOW.reduce((t, i) => t + s.values[i - 12], 0);
  return { cur, ly, change: ly > 0 ? cur / ly - 1 : 0 };
};

// ---------------------------------------------------------------- accounts with their AdEx and seasonality
export interface AccountAdex {
  name: string;
  category: string;
  am: string;
  series: AdexSeries;
  cur: number; // hours, latest three months
  ly: number; // hours, same three months last year
  change: number;
  season: number[]; // the account's own seasonality index by financial-year month (Apr..Mar); 100 is an average month
}

// The account's own seasonality: the last 12 months of its ad volume with the yearly trend taken out, as an index
const accountSeason = (s: AdexSeries, growth: number) => {
  const out = new Array(12).fill(0);
  for (let i = N - 12; i < N; i++) {
    out[FY_IDX(CAL_MONTH(i))] = s.values[i] / Math.pow(1 + growth, (i - ADEX_DEC25_INDEX) / 12);
  }
  const mean = out.reduce((a, b) => a + b, 0) / 12;
  return out.map((v) => Math.round((v / mean) * 100));
};

export const ACCOUNTS: AccountAdex[] = ACCOUNT_ROWS.map(([name, category, seconds, growth, am]) => {
  const series = adexSeries(`acct-${name}`, name, seconds, SEASONALITY[category] ? category : null, growth);
  return { name, category, am, series, ...windowTotals(series), season: accountSeason(series, growth) };
});
const LINKED_ADEX_NAMES = new Set(ACCOUNT_ROWS.map((r) => r[5]).filter(Boolean) as string[]);

const forAm = (am: string) => (am === ALL_AMS ? ACCOUNTS : ACCOUNTS.filter((a) => a.am === am));

export const TOP_N = 10;
export const accountsSpendingMore = (am: string) =>
  forAm(am).filter((a) => a.change > 0).sort((a, b) => b.change - a.change).slice(0, TOP_N);
export const accountsSpendingLess = (am: string) =>
  forAm(am).filter((a) => a.change < 0).sort((a, b) => a.change - b.change).slice(0, TOP_N);

// ---------------------------------------------------------------- advertisers who are not with Qube
// Qube customer flag: the AdEx file's flag where it has one, otherwise an illustrative value until the CRM account list is matched
export const isQubeCustomer = (b: AdexBrand) => (b.qubeAdvertiser !== 'Unknown' ? b.qubeAdvertiser : rnd(`qube-${b.name}`) < 0.3 ? 'Yes' : 'No');

export interface NonQubeAdvertiser {
  name: string;
  category: string;
  region: string;
  onCinema: string;
  series: AdexSeries;
  cur: number;
  ly: number;
  change: number;
}
export const nonQubeGrowing = (): NonQubeAdvertiser[] =>
  adexBrands(ALL_REGIONS)
    .filter(({ brand }) => isQubeCustomer(brand) === 'No' && !LINKED_ADEX_NAMES.has(brand.name))
    .map(({ brand, series }) => ({
      name: brand.name,
      category: brand.category,
      region: Object.entries(brand.regions).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '-',
      onCinema: brand.onCinema,
      series,
      ...windowTotals(series),
    }))
    .filter((b) => b.change > 0)
    .sort((a, b) => b.change - a.change)
    .slice(0, TOP_N);

// ---------------------------------------------------------------- seasonality peaks
export const PEAK_INDEX = 115; // same threshold as the category peak months

export const accountPeakMonths = (a: AccountAdex) => a.season.map((v, i) => ({ v, i })).filter((x) => x.v >= PEAK_INDEX).map((x) => FY_MONTHS[x.i]);

// Ad volume in a financial-year month, last time that month came round in the AdEx data
export const lastVolumeIn = (a: AccountAdex, fyMonth: number) => {
  for (let i = N - 1; i >= 0; i--) if (FY_IDX(CAL_MONTH(i)) === fyMonth) return { hours: a.series.values[i], label: ADEX_MONTH_LABELS[i] };
  return { hours: 0, label: '' };
};

export const PEAK_LIMIT = 5;
export const accountsPeakingIn = (fyMonth: number, am: string) =>
  forAm(am)
    .filter((a) => a.season[fyMonth] >= PEAK_INDEX)
    .sort((a, b) => b.season[fyMonth] - a.season[fyMonth])
    .slice(0, PEAK_LIMIT);

// Months from now until a financial-year month (0 = this month)
export const monthsUntil = (fyMonth: number) => (fyMonth - CURRENT_MONTH_IDX + 12) % 12;

// ---------------------------------------------------------------- labels for the Accounts tab
const norm = (s: string) => s.toLowerCase().replace(/[.\s]+$/, '').trim();

export interface AccountLabels {
  adex?: { direction: 'up' | 'down'; change: number; rank: number };
  peak?: { month: string; index: number };
}

// Labels for one of the current account manager's accounts: AdEx (if in either top 10) and, during the month,
// a seasonal peak (if in that month's top 5 peaking accounts, the same list as the Seasonality table)
export const accountLabels = (name: string, am: string = CURRENT_AM): AccountLabels => {
  const out: AccountLabels = {};
  const more = accountsSpendingMore(am);
  const less = accountsSpendingLess(am);
  const up = more.findIndex((a) => norm(a.name) === norm(name));
  const down = less.findIndex((a) => norm(a.name) === norm(name));
  if (up >= 0) out.adex = { direction: 'up', change: more[up].change, rank: up + 1 };
  else if (down >= 0) out.adex = { direction: 'down', change: less[down].change, rank: down + 1 };
  const peaking = accountsPeakingIn(CURRENT_MONTH_IDX, am).find((a) => norm(a.name) === norm(name));
  if (peaking) out.peak = { month: FY_MONTHS[CURRENT_MONTH_IDX], index: peaking.season[CURRENT_MONTH_IDX] };
  return out;
};
