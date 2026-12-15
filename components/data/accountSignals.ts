// Client-level AdEx and seasonality signals for the Business growth module and the Accounts tab.
// Clients come in three groups:
//  - Active: Qube accounts that have run a campaign in the last 12 months
//  - Dormant: Qube accounts with no campaign in the last 12 months (the CRM holds this list; here it is the
//    dormant customers from Pipeline analytics plus the accounts marked Dormant on the Accounts tab)
//  - Non-Qube: advertisers in the AdEx data that are not Qube customers
// Illustrative: the account lists, their AdEx category mapping, TV ad volumes and yearly trends.
// Non-Qube advertisers and accounts linked to an AdEx brand use the real AdEx Dec'25 volume for that month.

import {
  ADEX_DEC25_INDEX,
  ADEX_MONTH_LABELS,
  ALL_AMS,
  ALL_REGIONS,
  AdexSeries,
  CAL_MONTH,
  CURRENT_AM,
  CURRENT_MONTH_IDX,
  FY_IDX,
  FY_MONTHS,
  SEASONALITY,
  adexBrands,
  adexByCategory,
  adexSeries,
  pipelineCustomers,
  rnd,
} from './analytics';
import { AdexBrand } from './adexDec25';

const between = (key: string, lo: number, hi: number) => lo + (hi - lo) * rnd(key);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const norm = (s: string) => s.toLowerCase().replace(/[.\s]+$/, '').trim();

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
  ['TVS Motor Company', 'Auto', 50000, 0.15, 'Rahul Khanna'],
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

// Accounts on the Accounts tab that are dormant (no campaign in the last 12 months)
const DORMANT_IN_BOOK = new Set(['Tata Motors', 'Jindal Steel & Power', 'Maruti Suzuki', 'Amul']);

// AdEx category for the dormant customers listed in Pipeline analytics
const DORMANT_CATEGORY: Record<string, string> = {
  'Bajaj Auto': 'Auto', 'Parle Agro': 'Food and beverages', 'Havells India': 'Durables', 'Hero MotoCorp': 'Auto',
  'Dabur India': 'Personal healthcare', 'Asian Paints': 'Building and industrial materials', 'ITC Foods': 'Food and beverages',
  Tanishq: 'Jewellery and accessories', 'Mahindra Finance': 'BFSI', 'Bikaji Foods': 'Food and beverages', Voltas: 'Durables',
  'Haldiram Snacks': 'Food and beverages', 'Fortis Healthcare': 'Services', Lenskart: 'Retail', Pidilite: 'Building and industrial materials',
  MakeMyTrip: 'Services', 'Amul Dairy': 'Food and beverages', Raymond: 'Textiles and clothing', 'PNB MetLife': 'BFSI',
  'Whirlpool India': 'Durables', Cars24: 'Services', 'Lakme Salon': 'Personal care', Marico: 'Personal care', 'Dish TV': 'Services',
  'Honda Cars India': 'Auto', 'Jaipur Rugs': 'Household products', 'Kotak Securities': 'BFSI', Crompton: 'Durables',
  Sleepwell: 'Household products', 'Apollo Pharmacy': 'Retail', 'Biba Apparels': 'Textiles and clothing', 'Eureka Forbes': 'Durables',
  'DLF Homes': 'Services', Aashirvaad: 'Food and beverages', 'Prestige Group': 'Services', PhonePe: 'Services',
  Bisleri: 'Food and beverages', 'Max Life': 'BFSI', 'JK Tyre': 'Auto', 'Urban Company': 'Services',
};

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

// The client's own seasonality: the last 12 months of its ad volume with the yearly trend taken out, as an index
const seasonFrom = (s: AdexSeries, growth: number) => {
  const out = new Array(12).fill(0);
  for (let i = N - 12; i < N; i++) {
    out[FY_IDX(CAL_MONTH(i))] = s.values[i] / Math.pow(1 + growth, (i - ADEX_DEC25_INDEX) / 12);
  }
  const mean = sum(out) / 12;
  return out.map((v) => Math.round((v / mean) * 100));
};

// ---------------------------------------------------------------- clients with their AdEx and seasonality
export type ClientType = 'Active' | 'Dormant' | 'Non-Qube';

export interface Client {
  name: string;
  category: string; // AdEx category (industry)
  am: string; // '' for non-Qube advertisers
  type: ClientType;
  series: AdexSeries;
  cur: number; // hours, latest three months
  ly: number; // hours, same three months last year
  change: number;
  season: number[]; // the client's own seasonality index by financial-year month (Apr..Mar); 100 is an average month
}

const BOOK: Client[] = ACCOUNT_ROWS.map(([name, category, seconds, growth, am]) => {
  const series = adexSeries(`acct-${name}`, name, seconds, SEASONALITY[category] ? category : null, growth);
  const type: ClientType = DORMANT_IN_BOOK.has(name) ? 'Dormant' : 'Active';
  return { name, category, am, type, series, ...windowTotals(series), season: seasonFrom(series, growth) };
});
const BOOK_KEYS = new Set(BOOK.map((c) => norm(c.name)));
const LINKED_ADEX_NAMES = new Set(ACCOUNT_ROWS.map((r) => r[5]).filter(Boolean) as string[]);

const PIPELINE_DORMANT: Client[] = pipelineCustomers(ALL_AMS, 'Dormant customers')
  .filter((p) => !BOOK_KEYS.has(norm(p.name)))
  .map((p) => {
    const category = DORMANT_CATEGORY[p.name] ?? 'Services';
    const growth = between(`dorm-${p.name}-g`, -0.3, 0.35);
    const seconds = Math.round(between(`dorm-${p.name}-s`, 8000, 50000));
    const series = adexSeries(`dorm-${p.name}`, p.name, seconds, SEASONALITY[category] ? category : null, growth);
    return { name: p.name, category, am: p.am, type: 'Dormant' as const, series, ...windowTotals(series), season: seasonFrom(series, growth) };
  });

// Qube customer flag: the AdEx file's flag where it has one, otherwise an illustrative value until the CRM account list is matched
export const isQubeCustomer = (b: AdexBrand) => (b.qubeAdvertiser !== 'Unknown' ? b.qubeAdvertiser : rnd(`qube-${b.name}`) < 0.3 ? 'Yes' : 'No');

// Loose company key for matching AdEx names to Qube accounts, e.g. "Asian Paints (I)" and "Asian Paints"
const companyKey = (s: string) =>
  norm(s).replace(/\(.*?\)/g, ' ').replace(/\b(india|ltd|limited|pvt|private|co|company|corporation|corp|intl|international)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const QUBE_KEYS = new Set([...BOOK, ...PIPELINE_DORMANT].map((c) => companyKey(c.name)));

const NON_QUBE: Client[] = adexBrands(ALL_REGIONS)
  .filter(({ brand }) => isQubeCustomer(brand) === 'No' && !LINKED_ADEX_NAMES.has(brand.name) && !QUBE_KEYS.has(companyKey(brand.name)))
  .map(({ brand, series }) => {
    const growth = sum(series.values.slice(N - 12)) / sum(series.values.slice(N - 24, N - 12)) - 1; // trend estimated from the data
    return { name: brand.name, category: brand.category, am: '', type: 'Non-Qube' as const, series, ...windowTotals(series), season: seasonFrom(series, growth) };
  });

const byAm = (list: Client[], am: string) => (am === ALL_AMS ? list : list.filter((c) => c.am === am));

// Existing clients: the account manager's active accounts
export const activeClients = (am: string) => byAm(BOOK.filter((c) => c.type === 'Active'), am);
// New clients: the account manager's dormant accounts, plus advertisers that are not with Qube (not assigned to anyone)
export const dormantClients = (am: string) => byAm([...BOOK.filter((c) => c.type === 'Dormant'), ...PIPELINE_DORMANT], am);
export const newClients = (am: string) => [...dormantClients(am), ...NON_QUBE];

// ---------------------------------------------------------------- AdEx volume over longer windows (Pipeline: dormant customers)
// The last 18 months of AdEx data, and the 6 months before that, in hours of TV ad duration
export const ADEX_RECENT_MONTHS = 18;
export const ADEX_PRIOR_MONTHS = 6;
export const ADEX_RECENT_LABEL = `${ADEX_MONTH_LABELS[N - ADEX_RECENT_MONTHS]} – ${ADEX_MONTH_LABELS[N - 1]}`;
export const ADEX_PRIOR_LABEL = `${ADEX_MONTH_LABELS[N - ADEX_RECENT_MONTHS - ADEX_PRIOR_MONTHS]} – ${ADEX_MONTH_LABELS[N - ADEX_RECENT_MONTHS - 1]}`;

export const adexVolumeWindows = (name: string): { recent: number; prior: number } | null => {
  const c = [...BOOK, ...PIPELINE_DORMANT].find((x) => norm(x.name) === norm(name));
  if (!c) return null;
  const v = c.series.values;
  return {
    recent: sum(v.slice(N - ADEX_RECENT_MONTHS)),
    prior: sum(v.slice(N - ADEX_RECENT_MONTHS - ADEX_PRIOR_MONTHS, N - ADEX_RECENT_MONTHS)),
  };
};

// ---------------------------------------------------------------- AdEx rankings
export const TOP_N = 10;
export const spendingMore = (list: Client[], n = TOP_N) => list.filter((c) => c.change > 0).sort((a, b) => b.change - a.change).slice(0, n);
export const spendingLess = (list: Client[], n = TOP_N) => list.filter((c) => c.change < 0).sort((a, b) => a.change - b.change).slice(0, n);

// ---------------------------------------------------------------- seasonality peaks
export const PEAK_INDEX = 115; // same threshold as the category peak months
export const PEAK_LIMIT = 5;

// The seasonality tables and the account labels look this many months ahead, so there is time to pitch before the peak
export const PEAK_LOOKAHEAD = 2;
export const UPCOMING_PEAK_MONTH = (CURRENT_MONTH_IDX + PEAK_LOOKAHEAD) % 12;

export const clientPeakMonths = (c: Client) => c.season.map((v, i) => ({ v, i })).filter((x) => x.v >= PEAK_INDEX).map((x) => FY_MONTHS[x.i]);

export const peakingIn = (list: Client[], fyMonth: number, n = PEAK_LIMIT) =>
  list.filter((c) => c.season[fyMonth] >= PEAK_INDEX).sort((a, b) => b.season[fyMonth] - a.season[fyMonth]).slice(0, n);

// Ad volume in a financial-year month, last time that month came round in the AdEx data
export const lastVolumeIn = (c: Client, fyMonth: number) => {
  for (let i = N - 1; i >= 0; i--) if (FY_IDX(CAL_MONTH(i)) === fyMonth) return { hours: c.series.values[i], label: ADEX_MONTH_LABELS[i] };
  return { hours: 0, label: '' };
};

// Months from now until a financial-year month (0 = this month)
export const monthsUntil = (fyMonth: number) => (fyMonth - CURRENT_MONTH_IDX + 12) % 12;

// ---------------------------------------------------------------- AdEx x seasonality
// Clients whose season peaks in the next PEAK_LOOKAHEAD months and whose TV spend is rising: the strongest pitches now
export interface RisingIntoPeak {
  client: Client;
  month: number; // financial-year month of the coming peak
  index: number;
}
export const risingIntoPeak = (list: Client[], n = TOP_N): RisingIntoPeak[] =>
  list
    .flatMap((c) => {
      if (c.change <= 0) return [];
      let best: RisingIntoPeak | null = null;
      for (let k = 1; k <= PEAK_LOOKAHEAD; k++) {
        const m = (CURRENT_MONTH_IDX + k) % 12;
        if (c.season[m] >= PEAK_INDEX && (!best || c.season[m] > best.index)) best = { client: c, month: m, index: c.season[m] };
      }
      return best ? [best] : [];
    })
    .sort((a, b) => b.client.change - a.client.change)
    .slice(0, n);

// ---------------------------------------------------------------- industry view
export interface IndustryRow {
  category: string;
  clients: number;
  dormant: number;
  nonQube: number;
  cur: number;
  ly: number;
  change: number; // these clients' TV ad volume, latest three months against a year earlier
  marketChange: number | null; // the whole industry in AdEx, same window
  peakMonths: string[]; // the industry's peak months
  monthsToPeak: number | null; // months until the industry's next peak month (0 = in peak now)
}

const MARKET_CHANGE = new Map(adexByCategory(ALL_REGIONS).map((s) => [s.label, windowTotals(s).change]));

export const industryView = (list: Client[]): IndustryRow[] => {
  const groups = new Map<string, Client[]>();
  list.forEach((c) => groups.set(c.category, [...(groups.get(c.category) ?? []), c]));
  return Array.from(groups.entries())
    .map(([category, cs]) => {
      const curve = SEASONALITY[category];
      const cur = sum(cs.map((c) => c.cur));
      const ly = sum(cs.map((c) => c.ly));
      let monthsToPeak: number | null = null;
      if (curve) for (let k = 0; k < 12 && monthsToPeak === null; k++) if (curve[(CURRENT_MONTH_IDX + k) % 12] >= PEAK_INDEX) monthsToPeak = k;
      return {
        category,
        clients: cs.length,
        dormant: cs.filter((c) => c.type === 'Dormant').length,
        nonQube: cs.filter((c) => c.type === 'Non-Qube').length,
        cur,
        ly,
        change: ly > 0 ? cur / ly - 1 : 0,
        marketChange: MARKET_CHANGE.get(category) ?? null,
        peakMonths: curve ? curve.map((v, i) => ({ v, i })).filter((x) => x.v >= PEAK_INDEX).map((x) => FY_MONTHS[x.i]) : [],
        monthsToPeak,
      };
    })
    .sort((a, b) => b.cur - a.cur);
};

// ---------------------------------------------------------------- labels for the Accounts tab
export interface AccountLabels {
  adex?: { direction: 'up' | 'down'; change: number; rank: number };
  peak?: { month: string; index: number };
}

// Labels for one of the current account manager's accounts, from the same lists as the Business growth tables:
// active accounts from the Existing clients tab, dormant ones from the New clients tab with the Dormant filter.
// AdEx: in a top 10 spending more (or, for active accounts, spending less). Seasonality: in the top 5 peaking two months from now.
export const accountLabels = (name: string, am: string = CURRENT_AM): AccountLabels => {
  const client = [...BOOK, ...PIPELINE_DORMANT].find((c) => norm(c.name) === norm(name));
  if (!client) return {};
  const group = client.type === 'Active' ? activeClients(am) : dormantClients(am);
  const out: AccountLabels = {};
  const more = spendingMore(group);
  const less = client.type === 'Active' ? spendingLess(group) : [];
  const up = more.findIndex((c) => c.name === client.name);
  const down = less.findIndex((c) => c.name === client.name);
  if (up >= 0) out.adex = { direction: 'up', change: client.change, rank: up + 1 };
  else if (down >= 0) out.adex = { direction: 'down', change: client.change, rank: down + 1 };
  if (peakingIn(group, UPCOMING_PEAK_MONTH).some((c) => c.name === client.name)) {
    out.peak = { month: FY_MONTHS[UPCOMING_PEAK_MONTH], index: client.season[UPCOMING_PEAK_MONTH] };
  }
  return out;
};
