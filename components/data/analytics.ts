// Mock data and derived values for the Analytics & Performance module (AM and RSM views).
// Everything is deterministic (seeded by name) so the mock looks the same on every load.
// Real inputs: the AdEx Dec'25 aggregates (adexDec25.ts) and the screen pool used for campaigns.
// Illustrative: sales targets and achievement, category and brand-type splits, screen metrics,
// AdEx months other than Dec'25, and the seasonality indices.

import { ALL_LTP_SCREENS } from '../am/data/longTermPitchScreenPool';
import {
  ADEX_DEC25_BRANDS,
  ADEX_DEC25_CATEGORIES,
  ADEX_DEC25_CATEGORY_REGION,
  ADEX_DEC25_REGIONS,
} from './adexDec25';

export type Role = 'AM' | 'RSM';

// ---------------------------------------------------------------- helpers
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
// Deterministic pseudo-random number in [0, 1) for a key.
export const rnd = (key: string) => {
  let t = (hash(key) + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const between = (key: string, lo: number, hi: number) => lo + (hi - lo) * rnd(key);

export const fmtCr = (v: number, digits = 2) => `₹${(v / 1e7).toFixed(digits)} Cr`;
export const fmtLakh = (v: number) => `₹${(v / 1e5).toFixed(1)} L`;
export const fmtMoney = (v: number) => (Math.abs(v) >= 1e7 ? fmtCr(v) : fmtLakh(v));
export const fmtInr = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;
export const pct = (v: number, digits = 0) => `${(v * 100).toFixed(digits)}%`;
export const signedPct = (v: number, digits = 0) => `${v >= 0 ? '+' : '-'}${Math.abs(v * 100).toFixed(digits)}%`;
export const change = (cur: number, prev: number) => (prev === 0 ? 0 : cur / prev - 1);

// ---------------------------------------------------------------- the team
export const REGION_NAME = 'North region';
export const CURRENT_AM = 'Arjun Kapoor';

interface AmProfile {
  name: string;
  annualTarget: number; // rupees, FY 2026-27
  attainment: number; // typical monthly attainment
  yoy: number; // growth over last year
}
export const AMS: AmProfile[] = [
  { name: 'Arjun Kapoor', annualTarget: 28.5e7, attainment: 0.96, yoy: 0.18 },
  { name: 'Rahul Khanna', annualTarget: 31.2e7, attainment: 1.04, yoy: 0.22 },
  { name: 'Anaya Sharma', annualTarget: 26.4e7, attainment: 0.82, yoy: 0.06 },
  { name: 'Vikram Singh', annualTarget: 24.0e7, attainment: 0.91, yoy: 0.11 },
  { name: 'Priya M', annualTarget: 22.5e7, attainment: 0.74, yoy: -0.03 },
];
export const ALL_AMS = 'All AMs';

// ---------------------------------------------------------------- calendar (financial year Apr-Mar)
export const FY_MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
export const CURRENT_FY = '2026-27';
export const CURRENT_MONTH_IDX = 6; // October
export const MONTH_ELAPSED = 20 / 31; // as of 20 Oct 2026
const WEIGHTS = [0.085, 0.08, 0.055, 0.06, 0.125, 0.105, 0.09, 0.08, 0.09, 0.09, 0.05, 0.09];

// ---------------------------------------------------------------- 1. Target vs achievement
interface MonthlyAm {
  target: number[]; // full-month targets
  ach: (number | null)[]; // achievement; Oct is month-to-date; future months null
  ly: number[]; // last year's full-month achievement
}
const monthlyCache = new Map<string, MonthlyAm>();
const monthlyFor = (p: AmProfile): MonthlyAm => {
  const hit = monthlyCache.get(p.name);
  if (hit) return hit;
  const target = WEIGHTS.map((w) => p.annualTarget * w);
  const ach: (number | null)[] = [];
  const ly: number[] = [];
  WEIGHTS.forEach((_, m) => {
    const full = target[m] * Math.max(0.35, p.attainment + (rnd(`${p.name}-ach-${m}`) - 0.5) * 0.4);
    ach.push(m < CURRENT_MONTH_IDX ? full : m === CURRENT_MONTH_IDX ? full * MONTH_ELAPSED : null);
    ly.push((full / (1 + p.yoy + (rnd(`${p.name}-ly-${m}`) - 0.5) * 0.2)) * (m > CURRENT_MONTH_IDX ? 1.02 : 1));
  });
  const out = { target, ach, ly };
  monthlyCache.set(p.name, out);
  return out;
};

const scope = (am: string) => (am === ALL_AMS ? AMS : AMS.filter((a) => a.name === am));
const sumArr = (arrs: number[][]) => arrs[0].map((_, i) => arrs.reduce((s, a) => s + a[i], 0));

export const ALL_CATEGORIES = 'All product categories';
export const ALL_BRAND_TYPES = 'All brand types';
export interface SplitFilter {
  category: string;
  brandType: string;
}
export const isFiltered = (f?: SplitFilter) => !!f && (f.category !== ALL_CATEGORIES || f.brandType !== ALL_BRAND_TYPES);

// Share of an account manager's revenue that falls in the chosen category and brand type
const filterFactor = (am: string, ly: boolean, f?: SplitFilter) => {
  if (!f) return 1;
  let k = 1;
  if (f.category !== ALL_CATEGORIES) k *= categoryShares(am, ly)[CATEGORY_BASE.findIndex(([n]) => n === f.category)];
  if (f.brandType !== ALL_BRAND_TYPES) k *= brandShares(am, ly)[(BRAND_TYPES as readonly string[]).indexOf(f.brandType)];
  return k;
};

export const monthlyView = (am: string, f?: SplitFilter) => {
  const ams = scope(am);
  const ms = ams.map(monthlyFor);
  const kc = ams.map((a) => filterFactor(a.name, false, f));
  const kl = ams.map((a) => filterFactor(a.name, true, f));
  const target = sumArr(ms.map((m) => m.target));
  const ly = sumArr(ms.map((m, j) => m.ly.map((v) => v * kl[j])));
  const ach = target.map((_, i) => (i > CURRENT_MONTH_IDX ? null : ms.reduce((s, m, j) => s + (m.ach[i] as number) * kc[j], 0)));
  return { target, ach, ly };
};

export type TargetGrain = 'Month' | 'Quarter' | 'Half-year' | 'Year';
export interface TargetRow {
  label: string;
  target: number | null; // not set by category or brand type, so empty when those filters are on
  achievement: number | null;
  lastYear: number;
  attainment: number | null;
  variance: number | null; // achievement vs last year
  partial: boolean;
}

export const targetSeries = (am: string, grain: TargetGrain, f?: SplitFilter): TargetRow[] => {
  const filtered = isFiltered(f);
  const { target, ach, ly } = monthlyView(am, f);
  const unfilteredTarget = monthlyView(am).target;
  const row = (label: string, idx: number[], lastYear?: number): TargetRow => {
    const started = idx.some((i) => ach[i] !== null);
    const tgt = idx.reduce((s, i) => s + unfilteredTarget[i], 0);
    const a = started ? idx.reduce((s, i) => s + (ach[i] ?? 0), 0) : null;
    const partial = idx.some((i) => i === CURRENT_MONTH_IDX) || idx.some((i) => ach[i] === null);
    // Same-period comparison: Oct is only partly elapsed, so last year's October is scaled to match.
    const lyVal = lastYear ?? idx.reduce((s, i) => s + (i === CURRENT_MONTH_IDX ? ly[i] * MONTH_ELAPSED : i > CURRENT_MONTH_IDX ? 0 : ly[i]), 0);
    // Attainment compares with the target for the elapsed part of the period only.
    const tgtElapsed = idx.reduce((s, i) => s + (i === CURRENT_MONTH_IDX ? unfilteredTarget[i] * MONTH_ELAPSED : i > CURRENT_MONTH_IDX ? 0 : unfilteredTarget[i]), 0);
    return {
      label,
      target: filtered ? null : tgt,
      achievement: a,
      lastYear: lyVal,
      attainment: !filtered && a !== null && tgtElapsed > 0 ? a / tgtElapsed : null,
      variance: a !== null && lyVal > 0 ? a / lyVal - 1 : null,
      partial,
    };
  };
  if (grain === 'Month') return FY_MONTHS.map((m, i) => row(m, [i]));
  if (grain === 'Quarter') return [0, 1, 2, 3].map((q) => row(`Q${q + 1}`, [q * 3, q * 3 + 1, q * 3 + 2]));
  if (grain === 'Half-year') return [0, 1].map((h) => row(`H${h + 1}`, [0, 1, 2, 3, 4, 5].map((i) => i + h * 6)));
  // Year: five financial years ending in the current one (current year is year-to-date)
  const all = scope(am);
  const years = ['2022-23', '2023-24', '2024-25', '2025-26', CURRENT_FY];
  const cur = row(CURRENT_FY, FY_MONTHS.map((_, i) => i));
  const lyTotal = ly.reduce((s, v) => s + v, 0);
  const growth = all.reduce((s, a) => s + a.yoy * a.annualTarget, 0) / all.reduce((s, a) => s + a.annualTarget, 0);
  const rows: TargetRow[] = [];
  let achNext = lyTotal; // FY 2025-26 full-year achievement
  const tgtTotal = unfilteredTarget.reduce((s, v) => s + v, 0);
  years.slice(0, 4).reverse().forEach((y, k) => {
    const yearAch = achNext;
    const prevAch = yearAch / (1 + Math.max(0.03, growth + (rnd(`${am}-${y}`) - 0.5) * 0.12));
    const tgt = tgtTotal / Math.pow(1.11, k + 1);
    rows.unshift({
      label: y,
      target: filtered ? null : tgt,
      achievement: yearAch,
      lastYear: prevAch,
      attainment: filtered ? null : yearAch / tgt,
      variance: yearAch / prevAch - 1,
      partial: false,
    });
    achNext = prevAch;
  });
  rows.push({ ...cur, lastYear: cur.lastYear });
  return rows;
};

// Attainment per AM for the region head (financial year to date)
export const amLeaderboard = () =>
  AMS.map((a) => {
    const r = targetSeries(a.name, 'Quarter');
    const target = r.reduce((s, x) => s + (x.target ?? 0), 0);
    const mv = monthlyView(a.name);
    const ach = mv.ach.reduce<number>((s, v) => s + (v ?? 0), 0);
    const tgtElapsed = mv.target.reduce((s, v, i) => s + (i < CURRENT_MONTH_IDX ? v : i === CURRENT_MONTH_IDX ? v * MONTH_ELAPSED : 0), 0);
    const lyYtd = mv.ly.reduce((s, v, i) => s + (i < CURRENT_MONTH_IDX ? v : i === CURRENT_MONTH_IDX ? v * MONTH_ELAPSED : 0), 0);
    return { name: a.name, target, achievement: ach, attainment: ach / tgtElapsed, vsLastYear: ach / lyYtd - 1 };
  }).sort((a, b) => b.attainment - a.attainment);

// ---------------------------------------------------------------- 2. Revenue breakdowns
export type RevenuePeriod = 'FY to date' | 'Last quarter (Q2)' | 'This quarter so far (Q3)';
export const REVENUE_PERIODS: RevenuePeriod[] = ['FY to date', 'Last quarter (Q2)', 'This quarter so far (Q3)'];

const periodMonths = (p: RevenuePeriod) =>
  p === 'FY to date' ? [0, 1, 2, 3, 4, 5, 6] : p === 'Last quarter (Q2)' ? [3, 4, 5] : [6];

export const periodTotals = (am: string, p: RevenuePeriod) => {
  const { ach, ly } = monthlyView(am);
  const idx = periodMonths(p);
  const cur = idx.reduce((s, i) => s + (ach[i] ?? 0), 0);
  const prev = idx.reduce((s, i) => s + (i === CURRENT_MONTH_IDX ? ly[i] * MONTH_ELAPSED : ly[i]), 0);
  return { cur, prev };
};

// QCN product categories, as used in the existing MIS dashboard
const CATEGORY_BASE: [string, number][] = [
  ['Organised retail', 0.22], ['Shops and showrooms', 0.13], ['Healthcare and hospitals', 0.11], ['E-commerce portals', 0.08],
  ['Lifestyle', 0.07], ['Local government', 0.06], ['Pharma', 0.05], ['Education', 0.05], ['Real estate', 0.045],
  ['Auto', 0.04], ['Industrial goods', 0.035], ['BFSI', 0.03], ['Film trailers', 0.025], ['FMCG', 0.02], ['Others', 0.045],
];
const BRAND_TYPES = ['National', 'Regional', 'Local'] as const;
export type BrandType = (typeof BRAND_TYPES)[number];
export const CATEGORY_NAMES = CATEGORY_BASE.map(([n]) => n);
export const BRAND_TYPE_NAMES: string[] = [...BRAND_TYPES];

const normalise = (xs: number[]) => {
  const t = xs.reduce((s, v) => s + v, 0);
  return xs.map((v) => v / t);
};
const categoryShares = (am: string, ly: boolean) =>
  normalise(CATEGORY_BASE.map(([n, b]) => b * between(`${am}-cat-${n}`, 0.55, 1.6) * (ly ? between(`${am}-catly-${n}`, 0.7, 1.35) : 1)));
const brandShares = (am: string, ly: boolean) =>
  normalise([0.14, 0.5, 0.36].map((b, i) => b * between(`${am}-bt-${i}`, 0.7, 1.35) * (ly ? between(`${am}-btly-${i}`, 0.8, 1.25) : 1)));

export interface SplitRow {
  name: string;
  cur: number;
  prev: number;
  share: number;
  prevShare: number;
  growth: number;
}

const splitFor = (names: string[], sharesFn: (am: string, ly: boolean) => number[], am: string, p: RevenuePeriod): SplitRow[] => {
  const ams = scope(am).map((a) => a.name);
  const cur = names.map(() => 0);
  const prev = names.map(() => 0);
  ams.forEach((a) => {
    const t = periodTotals(a, p);
    const sc = sharesFn(a, false);
    const sl = sharesFn(a, true);
    names.forEach((_, i) => {
      cur[i] += t.cur * sc[i];
      prev[i] += t.prev * sl[i];
    });
  });
  const ct = cur.reduce((s, v) => s + v, 0);
  const pt = prev.reduce((s, v) => s + v, 0);
  return names.map((n, i) => ({ name: n, cur: cur[i], prev: prev[i], share: cur[i] / ct, prevShare: prev[i] / pt, growth: change(cur[i], prev[i]) }));
};

export const categorySplit = (am: string, p: RevenuePeriod) => {
  const rows = splitFor(CATEGORY_BASE.map(([n]) => n), categoryShares, am, p);
  const others = rows.find((r) => r.name === 'Others')!;
  return [...rows.filter((r) => r.name !== 'Others').sort((a, b) => b.cur - a.cur), others];
};
export const brandTypeSplit = (am: string, p: RevenuePeriod) => splitFor([...BRAND_TYPES], brandShares, am, p);

// ---------------------------------------------------------------- 3. Operational: screen metrics
export type ScreenMetric = 'Effective rate' | 'PSPW' | 'Utilisation';
export const SCREEN_METRICS: ScreenMetric[] = ['Effective rate', 'PSPW', 'Utilisation'];
export const METRIC_NOTE: Record<ScreenMetric, string> = {
  'Effective rate': 'Net revenue per spot: PSPW divided by 21 spots a week',
  PSPW: 'Net revenue per screen per week, for a 10 sec ad',
  Utilisation: 'Share of ad time sold on the screen',
};
const SPOTS_PER_WEEK = 21;

export type ScreenTier = 'Normal' | 'Premium' | 'Ultra-premium';
export const ALL_SCREENS = 'All screens';
export const SCREEN_TIERS: ScreenTier[] = ['Normal', 'Premium', 'Ultra-premium'];
// Rate multiplier over a normal screen: premium 1.5x to 2x, ultra-premium 2.5x to 3x (illustrative)
const TIER_RANGE: Record<ScreenTier, [number, number]> = { Normal: [0.85, 1.15], Premium: [1.5, 2.0], 'Ultra-premium': [2.5, 3.0] };
const NORMAL_PSPW = 650; // rupees per 10 sec per week on a normal screen

export interface ScreenMetrics {
  tier: ScreenTier;
  code: string;
  theatre: string;
  screen: string;
  city: string;
  state: string;
  chain: string;
  er: number;
  erLy: number;
  pspw: number;
  pspwLy: number;
  util: number;
  utilLy: number;
}

const NORTH_STATES = ['Delhi & NCR', 'Uttar Pradesh', 'Punjab', 'Uttarakhand', 'Jammu and Kashmir', 'Rajasthan'];
const stripScreen = (n: string) => n.replace(/\s*(-\s*)?screen\s*\d+\s*$/i, '').trim();

const toMetrics = (s: (typeof ALL_LTP_SCREENS)[number]): ScreenMetrics => {
  const k = s.id;
  const util = Math.min(0.9, between(`${k}-u`, 0.18, 0.72) + (s.category === 'Regular' ? 0 : 0.05));
  const tier: ScreenTier = s.ratePer10SecWeek < 1800 ? 'Normal' : s.ratePer10SecWeek >= 5000 ? 'Ultra-premium' : 'Premium';
  const [lo, hi] = TIER_RANGE[tier];
  const pspw = NORMAL_PSPW * between(`${k}-er`, lo, hi);
  const utilLy = Math.min(0.92, Math.max(0.08, util * (1 + between(`${k}-ud`, -0.3, 0.3))));
  const pspwLy = pspw / (1 + between(`${k}-ed`, -0.2, 0.28));
  return {
    tier,
    code: s.theatreCode,
    theatre: stripScreen(s.theatreName),
    screen: `Screen ${s.screenNumber}`,
    city: s.city,
    state: s.state,
    chain: s.chainName,
    er: pspw / SPOTS_PER_WEEK,
    erLy: pspwLy / SPOTS_PER_WEEK,
    pspw,
    pspwLy,
    util,
    utilLy,
  };
};

export const screensFor = (role: Role): ScreenMetrics[] =>
  ALL_LTP_SCREENS.filter((s) => (role === 'AM' ? s.state === 'Delhi & NCR' : NORTH_STATES.includes(s.state))).map(toMetrics);
export const filterTier = (rows: ScreenMetrics[], tier: string) => (tier === ALL_SCREENS ? rows : rows.filter((r) => r.tier === tier));
export const NORTH_STATE_OPTIONS = NORTH_STATES;

export const metricValue = (m: ScreenMetrics, k: ScreenMetric) => (k === 'Effective rate' ? m.er : k === 'PSPW' ? m.pspw : m.util);
export const metricPrev = (m: ScreenMetrics, k: ScreenMetric) => (k === 'Effective rate' ? m.erLy : k === 'PSPW' ? m.pspwLy : m.utilLy);
export const fmtMetric = (v: number, k: ScreenMetric) => (k === 'Utilisation' ? pct(v, 1) : k === 'Effective rate' ? `₹${v.toFixed(2)}` : fmtInr(v));

export const metricSummary = (rows: ScreenMetrics[]) => {
  const avg = (f: (m: ScreenMetrics) => number) => rows.reduce((s, m) => s + f(m), 0) / Math.max(1, rows.length);
  const screensLy = Math.round(rows.length / (1 + between(`screens-${rows.length}`, 0.04, 0.14)));
  return {
    screens: rows.length,
    screensLy,
    er: avg((m) => m.er), erLy: avg((m) => m.erLy),
    pspw: avg((m) => m.pspw), pspwLy: avg((m) => m.pspwLy),
    util: avg((m) => m.util), utilLy: avg((m) => m.utilLy),
  };
};

// Local-to-local vs local-to-national campaigns on the same screens (illustrative factors)
export const campaignTypeSplit = (rows: ScreenMetrics[]) => {
  const s = metricSummary(rows);
  const mk = (pspwF: number, utilF: number, d2: number, d3: number) => ({
    er: (s.pspw * pspwF) / SPOTS_PER_WEEK, erLy: (s.pspw * pspwF) / SPOTS_PER_WEEK / (1 + d2),
    pspw: s.pspw * pspwF, pspwLy: (s.pspw * pspwF) / (1 + d2),
    util: s.util * utilF, utilLy: (s.util * utilF) / (1 + d3),
  });
  return {
    all: { er: s.er, erLy: s.erLy, pspw: s.pspw, pspwLy: s.pspwLy, util: s.util, utilLy: s.utilLy },
    local: mk(1.42, 0.32, 0.06, 0.04),
    national: mk(0.78, 0.68, -0.03, 0.09),
  };
};

// ---------------------------------------------------------------- 4. Seasonality (illustrative, by AdEx category)
// Index per financial-year month (Apr..Mar); 100 is an average month for the category.
export const SEASONALITY: Record<string, number[]> = {
  Auto: [88, 82, 78, 80, 92, 118, 138, 128, 104, 84, 80, 108],
  Durables: [118, 125, 112, 88, 80, 90, 124, 120, 92, 82, 78, 92],
  'Jewellery and accessories': [118, 96, 80, 74, 78, 92, 132, 140, 96, 108, 100, 86],
  BFSI: [88, 82, 80, 78, 82, 88, 98, 104, 118, 124, 134, 152],
  Education: [128, 136, 126, 96, 82, 78, 76, 80, 84, 96, 108, 110],
  'Food and beverages': [124, 132, 124, 96, 88, 90, 112, 108, 84, 76, 78, 88],
  'Personal care': [92, 90, 88, 86, 92, 100, 122, 124, 118, 112, 86, 90],
  'Personal healthcare': [84, 82, 94, 118, 122, 112, 92, 90, 120, 122, 96, 94],
  'Household products': [88, 86, 90, 96, 94, 102, 130, 128, 98, 90, 84, 114],
  'Building and industrial materials': [80, 76, 70, 66, 76, 98, 126, 128, 122, 118, 112, 128],
  Services: [86, 84, 82, 84, 92, 108, 134, 130, 112, 92, 88, 98],
  Retail: [80, 78, 76, 78, 90, 104, 132, 124, 126, 118, 82, 112],
  'Textiles and clothing': [78, 76, 74, 80, 92, 112, 132, 124, 110, 118, 104, 100],
  'Government and others': [84, 82, 80, 82, 86, 92, 96, 104, 98, 124, 138, 134],
  Agriculture: [82, 112, 132, 134, 118, 94, 104, 118, 100, 80, 70, 66],
};
export const SEASON_CATEGORIES = Object.keys(SEASONALITY);

export const avgSeason = (cat: string, m: number) => (SEASONALITY[cat] ?? new Array(12).fill(100))[m];

// Months where the index is at least 115 count as peak months
export const peakMonths = (cat: string) =>
  SEASONALITY[cat].map((v, i) => ({ v, i })).filter((x) => x.v >= 115).map((x) => FY_MONTHS[x.i]);

// Categories whose season starts within the next `ahead` months
export const enteringPeak = (ahead = 2) => {
  const out: { category: string; month: string; index: number; monthsAway: number }[] = [];
  SEASON_CATEGORIES.forEach((c) => {
    const s = SEASONALITY[c];
    for (let k = 1; k <= ahead; k++) {
      const m = (CURRENT_MONTH_IDX + k) % 12;
      const prev = (m + 11) % 12;
      if (s[m] >= 115 && s[prev] < 115) {
        out.push({ category: c, month: FY_MONTHS[m], index: s[m], monthsAway: k });
        break;
      }
    }
  });
  return out.sort((a, b) => a.monthsAway - b.monthsAway || b.index - a.index);
};

// ---------------------------------------------------------------- 5. AdEx (volume of TV ad duration)
export const ADEX_LATEST_LABEL = "Sep '26";
const ADEX_MONTHS = 24; // Oct '24 .. Sep '26
export const ADEX_DEC25_INDEX = 14; // Dec '25 within the 24 months
export const CAL_MONTH = (i: number) => (9 + i) % 12; // index 0 = Oct
export const FY_IDX = (calMonth: number) => (calMonth + 9) % 12;
const CAL_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const ADEX_MONTH_LABELS = Array.from({ length: ADEX_MONTHS }, (_, i) => {
  const cm = CAL_MONTH(i);
  const yr = 24 + Math.floor((9 + i) / 12);
  return `${CAL_LABELS[cm]} '${yr}`;
});

export interface AdexSeries {
  key: string;
  label: string;
  values: number[]; // hours of ad duration per month
  latest: number;
  mom: number;
  yoy: number;
}

// Hours of TV ad duration. Dec '25 is real; other months follow the category's seasonality and a yearly trend.
// `growth` fixes the yearly trend; otherwise it is drawn from the key.
export const adexSeries = (key: string, label: string, decSeconds: number, season: string | null, growth?: number): AdexSeries => {
  const base = decSeconds / 3600;
  const g = growth ?? between(`${key}-g`, -0.18, 0.34);
  const seasonAt = (i: number) => (season ? avgSeason(season, FY_IDX(CAL_MONTH(i))) : 100);
  const values = Array.from({ length: ADEX_MONTHS }, (_, i) => {
    if (i === ADEX_DEC25_INDEX) return base;
    const noise = between(`${key}-n-${i}`, 0.92, 1.08);
    return base * (seasonAt(i) / seasonAt(ADEX_DEC25_INDEX)) * Math.pow(1 + g, (i - ADEX_DEC25_INDEX) / 12) * noise;
  });
  const n = values.length - 1;
  return { key, label, values, latest: values[n], mom: values[n] / values[n - 1] - 1, yoy: values[n] / values[n - 12] - 1 };
};

const regionKeyed = (cat: string, region: string) => ADEX_DEC25_CATEGORY_REGION[cat]?.[region] ?? 0;
export const ADEX_REGIONS = ADEX_DEC25_REGIONS.map(([r]) => r);
export const ALL_REGIONS = 'All regions';

export const adexByRegion = () => ADEX_DEC25_REGIONS.map(([r, s]) => adexSeries(`reg-${r}`, r, s, null));
export const adexByCategory = (region: string) =>
  ADEX_DEC25_CATEGORIES.map(([c, s]) => adexSeries(`cat-${c}-${region}`, c, region === ALL_REGIONS ? s : regionKeyed(c, region), SEASONALITY[c] ? c : null))
    .filter((x) => x.values[ADEX_DEC25_INDEX] > 0);
export const adexTotal = (region: string) => {
  const cats = adexByCategory(region);
  const values = cats[0].values.map((_, i) => cats.reduce((s, c) => s + c.values[i], 0));
  const n = values.length - 1;
  return { key: 'total', label: region, values, latest: values[n], mom: values[n] / values[n - 1] - 1, yoy: values[n] / values[n - 12] - 1 } as AdexSeries;
};
export const adexBrands = (region: string) =>
  ADEX_DEC25_BRANDS.map((b) => {
    const dec = region === ALL_REGIONS ? b.seconds : b.regions[region] ?? 0;
    return { brand: b, series: adexSeries(`brand-${b.name}-${region}`, b.name, dec, SEASONALITY[b.category] ? b.category : null) };
  }).filter((x) => x.series.values[ADEX_DEC25_INDEX] > 0);

export const categoryRegionSplit = (cat: string) =>
  Object.entries(ADEX_DEC25_CATEGORY_REGION[cat] ?? {}).sort((a, b) => b[1] - a[1]);
export const regionCategorySplit = (region: string) =>
  ADEX_DEC25_CATEGORIES.map(([c]) => [c, regionKeyed(c, region)] as [string, number]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);

export const hours = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K hrs` : `${Math.round(v)} hrs`);


// ---------------------------------------------------------------- 6. Pipeline analytics (dormant and new customers)
// A dormant customer has had no campaign in the last 12 months. A new customer is a prospect that has never run a campaign with Qube.
export type CustomerKind = 'Dormant customers' | 'New customers';
export const CUSTOMER_KINDS: CustomerKind[] = ['Dormant customers', 'New customers'];

const DORMANT_NAMES = [
  'Bajaj Auto', 'Parle Agro', 'Havells India', 'Hero MotoCorp', 'Dabur India', 'Asian Paints', 'ITC Foods', 'Tanishq',
  'Mahindra Finance', 'Bikaji Foods', 'Voltas', 'Haldiram Snacks', 'Fortis Healthcare', 'Lenskart', 'Pidilite', 'MakeMyTrip',
  'Amul Dairy', 'Raymond', 'PNB MetLife', 'Whirlpool India', 'Cars24', 'Lakme Salon', 'Marico', 'Dish TV',
  'Honda Cars India', 'Jaipur Rugs', 'Kotak Securities', 'Crompton', 'Sleepwell', 'Apollo Pharmacy', 'Biba Apparels', 'Eureka Forbes',
  'DLF Homes', 'Aashirvaad', 'Prestige Group', 'PhonePe', 'Bisleri', 'Max Life', 'JK Tyre', 'Urban Company',
];
const NEW_NAMES = [
  'Zepto', 'Meesho', 'Ola Electric', 'Groww', 'Mamaearth', 'boAt', 'Wakefit', 'Licious',
  'Rapido', 'CRED', 'PhysicsWallah', 'Ather Energy', 'Sugar Cosmetics', 'Bira 91', 'Country Delight', 'Pepperfry',
  'OfBusiness', 'Atomberg', 'GIVA', 'BlueStone', 'Skechers India', 'Mokobara', 'Snitch', 'The Whole Truth',
  'Bluestone Homes', 'Lahori Zeera', 'Sleepy Owl', 'Noise', 'Minimalist', 'Rebel Foods', 'Porter', 'InsuranceDekho',
  'Smartworks', 'Shiprocket', 'Rupeek', 'Jar App', 'Even Healthcare', 'Duroflex', 'Vahdam Teas', 'Perfora',
];

// Dormant spend windows, in complete months counted back from today (last month is 1 month ago):
// the last 18 months (1 to 18 months ago), and the 6 months before that (19 to 24 months ago)
export const DORMANT_RECENT_MONTHS = 18;
export const DORMANT_PRIOR_MONTHS = 6;
const CAL_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthsAgoLabel = (m: number) => {
  const startYear = Number(CURRENT_FY.slice(0, 4)); // financial year starts in April
  const abs = (startYear * 12 + 3 + CURRENT_MONTH_IDX) - m; // months since year 0, Jan = 0
  return `${CAL_SHORT[abs % 12]} '${String(Math.floor(abs / 12)).slice(2)}`;
};
export const DORMANT_RECENT_LABEL = `${monthsAgoLabel(DORMANT_RECENT_MONTHS)} – ${monthsAgoLabel(1)}`;
export const DORMANT_PRIOR_LABEL = `${monthsAgoLabel(DORMANT_RECENT_MONTHS + DORMANT_PRIOR_MONTHS)} – ${monthsAgoLabel(DORMANT_RECENT_MONTHS + 1)}`;

export interface PipelineCustomer {
  name: string;
  am: string;
  ageMonths: number; // months since the last campaign (dormant) or since added to the pipeline (new)
  baseline: number; // earlier annual spend (dormant) or estimated annual potential (new), in rupees
  spend18m: number; // dormant only: spend in the last 18 months up to today, in rupees (0 for new customers)
  spend6m: number; // dormant only: spend in the 6 months before those 18 months (19 to 24 months ago)
  meetingsYtd: number;
  proposalsYtd: number;
  proposalValue: number; // rupees
}
export const pipelineCustomers = (am: string, kind: CustomerKind = 'Dormant customers'): PipelineCustomer[] => {
  const dormant = kind === 'Dormant customers';
  const names = dormant ? DORMANT_NAMES : NEW_NAMES;
  const out: PipelineCustomer[] = [];
  AMS.forEach((a, ai) => {
    names.slice(ai * 8, ai * 8 + 8).forEach((name) => {
      const key = `${a.name}-${dormant ? 'dorm' : 'new'}-${name}`;
      const engaged = rnd(`${key}-e`) < (dormant ? 0.8 : 0.85) + (a.attainment - 0.85) * 0.5;
      const meetings = engaged ? 1 + Math.floor(rnd(`${key}-m`) * (dormant ? 4 : 5)) : 0;
      const proposals = meetings > 0 && rnd(`${key}-p`) < (dormant ? 0.6 : 0.5) ? 1 + Math.floor(rnd(`${key}-pp`) * 2) : 0;
      const baseline = Math.round(between(`${key}-s`, dormant ? 6 : 10, dormant ? 85 : 120)) * 1e5;
      const ageMonths = dormant ? 13 + Math.floor(rnd(`${key}-t`) * 18) : 1 + Math.floor(rnd(`${key}-t`) * 9);
      // Dormant spend history: monthly spend while they were active, which ended with the last campaign ageMonths ago
      let spend18m = 0;
      let spend6m = 0;
      if (dormant) {
        const activeMonths = 8 + Math.floor(rnd(`${key}-span`) * 17); // 8 to 24 months of activity before going dormant
        for (let m = ageMonths; m < ageMonths + activeMonths; m++) {
          const spend = (baseline / 12) * between(`${key}-mo-${m}`, 0.3, 1.7);
          if (m <= DORMANT_RECENT_MONTHS) spend18m += spend;
          else if (m <= DORMANT_RECENT_MONTHS + DORMANT_PRIOR_MONTHS) spend6m += spend;
        }
        spend18m = Math.round(spend18m / 1e4) * 1e4;
        spend6m = Math.round(spend6m / 1e4) * 1e4;
      }
      out.push({
        name,
        am: a.name,
        ageMonths,
        baseline,
        spend18m,
        spend6m,
        meetingsYtd: meetings,
        proposalsYtd: proposals,
        proposalValue: proposals > 0 ? Math.round((baseline * between(`${key}-v`, 0.5, 1.2) * proposals * 0.6) / 1e5) * 1e5 : 0,
      });
    });
  });
  return am === ALL_AMS ? out : out.filter((c) => c.am === am);
};

export const pipelineSummary = (am: string, kind: CustomerKind = 'Dormant customers') => {
  const rows = pipelineCustomers(am, kind);
  return {
    customers: rows.length,
    met: rows.filter((r) => r.meetingsYtd > 0).length,
    meetings: rows.reduce((s, r) => s + r.meetingsYtd, 0),
    proposals: rows.reduce((s, r) => s + r.proposalsYtd, 0),
    proposalCustomers: rows.filter((r) => r.proposalsYtd > 0).length,
    proposalValue: rows.reduce((s, r) => s + r.proposalValue, 0),
    baseline: rows.reduce((s, r) => s + r.baseline, 0),
    spend18m: rows.reduce((s, r) => s + r.spend18m, 0),
    spend6m: rows.reduce((s, r) => s + r.spend6m, 0),
  };
};

export const pipelineByAm = (kind: CustomerKind) => AMS.map((a) => ({ am: a.name, ...pipelineSummary(a.name, kind) }));

// Monthly activity, April to the current month, spread over the year-to-date totals
export const pipelineMonthly = (am: string, kind: CustomerKind) => {
  const t = pipelineSummary(am, kind);
  const n = CURRENT_MONTH_IDX + 1;
  const w = FY_MONTHS.slice(0, n).map((m, i) => between(`${am}-${kind}-pm-${m}`, 0.6, 1.5) * (i === n - 1 ? MONTH_ELAPSED : 1));
  const tw = w.reduce((a, b) => a + b, 0);
  const pw = FY_MONTHS.slice(0, n).map((m, i) => between(`${am}-${kind}-pp-${m}`, 0.5, 1.6) * (i === n - 1 ? MONTH_ELAPSED : 1));
  const tp = pw.reduce((a, b) => a + b, 0);
  return FY_MONTHS.slice(0, n).map((m, i) => ({
    month: m,
    meetings: Math.round((t.meetings * w[i]) / tw),
    proposalValue: (t.proposalValue * pw[i]) / tp,
  }));
};

// ---------------------------------------------------------------- 7. Client base vs. the AdEx market
// QCN product categories mapped to the nearest AdEx category (the two lists are not the same).
const QCN_TO_ADEX: Record<string, string> = {
  'Organised retail': 'Retail',
  'Shops and showrooms': 'Retail',
  'Healthcare and hospitals': 'Personal healthcare',
  Pharma: 'Personal healthcare',
  'E-commerce portals': 'Services',
  'Real estate': 'Services',
  Lifestyle: 'Textiles and clothing',
  'Local government': 'Government and others',
  Education: 'Education',
  Auto: 'Auto',
  'Industrial goods': 'Building and industrial materials',
  BFSI: 'BFSI',
  FMCG: 'Food and beverages',
};

export interface BookVsMarket {
  category: string; // AdEx category
  bookShare: number;
  bookGrowth: number | null;
  marketShare: number;
  marketGrowth: number;
  gap: number; // market share minus your share, in percentage points of the mapped categories
}

// Compare the revenue mix (and growth) of the account manager's book with the same categories in AdEx
export const bookVsMarket = (am: string, region: string): BookVsMarket[] => {
  const rev = new Map<string, { cur: number; prev: number }>();
  categorySplit(am, 'FY to date').forEach((r) => {
    const a = QCN_TO_ADEX[r.name];
    if (!a) return;
    const cur = rev.get(a) ?? { cur: 0, prev: 0 };
    rev.set(a, { cur: cur.cur + r.cur, prev: cur.prev + r.prev });
  });
  const mapped = adexByCategory(region).filter((m) => QCN_TARGET_ADEX.has(m.label));
  const bookTotal = Array.from(rev.values()).reduce((s, v) => s + v.cur, 0);
  const marketTotal = mapped.reduce((s, m) => s + m.latest, 0);
  return mapped
    .map((m) => {
      const r = rev.get(m.label);
      const bookShare = r ? r.cur / bookTotal : 0;
      const marketShare = m.latest / marketTotal;
      return {
        category: m.label,
        bookShare,
        bookGrowth: r && r.prev > 0 ? r.cur / r.prev - 1 : null,
        marketShare,
        marketGrowth: m.yoy,
        gap: (marketShare - bookShare) * 100,
      };
    })
    .sort((a, b) => b.gap - a.gap);
};
const QCN_TARGET_ADEX = new Set(Object.values(QCN_TO_ADEX));

// How an AdEx category shows up in the account manager's book (for seasonality nudges)
export const bookInCategory = (am: string, adexCategory: string) => {
  const rows = categorySplit(am, 'FY to date').filter((r) => QCN_TO_ADEX[r.name] === adexCategory);
  const total = categorySplit(am, 'FY to date').reduce((s, r) => s + r.cur, 0);
  const cur = rows.reduce((s, r) => s + r.cur, 0);
  const prev = rows.reduce((s, r) => s + r.prev, 0);
  return { share: cur / total, growth: prev > 0 ? cur / prev - 1 : null, present: rows.length > 0 };
};


// ---------------------------------------------------------------- Rate trends (account manager view)
export type RateGrain = 'Month' | 'Quarter' | 'Half-year' | 'Year';
export interface RateRow {
  label: string;
  value: number | null;
  lastYear: number;
  partial: boolean;
}

// Effective rate or PSPW over time for a set of screens. Averages across the months in each period.
// The current value is the screens' year-to-date average; months and last year are spread around it.
export const rateTrend = (rows: ScreenMetrics[], metric: 'Effective rate' | 'PSPW', grain: RateGrain): RateRow[] => {
  const sum = metricSummary(rows);
  const cur = metric === 'PSPW' ? sum.pspw : sum.er;
  const prev = metric === 'PSPW' ? sum.pspwLy : sum.erLy;
  const key = `rate-${metric}-${rows.length}`;
  const n = CURRENT_MONTH_IDX + 1;
  // month-by-month shape with mean 1 across the months so far
  const shape = (tag: string, len: number) => {
    const raw = Array.from({ length: len }, (_, i) => 1 + (rnd(`${key}-${tag}-${i}`) - 0.5) * 0.16 + (i / Math.max(1, len - 1) - 0.5) * 0.06);
    const m = raw.slice(0, n).reduce((a, b) => a + b, 0) / Math.min(n, len);
    return raw.map((v) => v / m);
  };
  const cs = shape('c', 12);
  const ls = shape('l', 12);
  const curM: (number | null)[] = cs.map((v, i) => (i < n ? cur * v : null));
  const lyM = ls.map((v) => prev * v);
  const avg = (xs: (number | null)[]) => {
    const f = xs.filter((x): x is number => x !== null);
    return f.length ? f.reduce((a, b) => a + b, 0) / f.length : null;
  };
  const pick = (idx: number[]) => ({ value: avg(idx.map((i) => curM[i])), lastYear: avg(idx.map((i) => lyM[i])) as number, partial: idx.some((i) => i >= n - 1) });
  if (grain === 'Month') return FY_MONTHS.map((m, i) => ({ label: m, ...pick([i]) }));
  if (grain === 'Quarter') return [0, 1, 2, 3].map((q) => ({ label: `Q${q + 1}`, ...pick([q * 3, q * 3 + 1, q * 3 + 2]) }));
  if (grain === 'Half-year') return [0, 1].map((h) => ({ label: `H${h + 1}`, ...pick([0, 1, 2, 3, 4, 5].map((i) => i + h * 6)) }));
  // Year: five financial years, current year to date
  const g = cur / prev;
  const years = ['2022-23', '2023-24', '2024-25', '2025-26', CURRENT_FY];
  const out: RateRow[] = [];
  let level = prev;
  for (let k = 3; k >= 0; k--) {
    out.unshift({ label: years[k], value: level, lastYear: level / (1 + Math.max(0.02, (g - 1) * 0.8 + (rnd(`${key}-y${k}`) - 0.5) * 0.06)), partial: false });
    level = out[0].lastYear;
  }
  out.push({ label: CURRENT_FY, value: cur, lastYear: prev, partial: true });
  return out;
};
