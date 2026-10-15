// Sample campaign data for the Campaign module (AM list, RSM list, shared detail page).
// Fields follow the final Campaign 360 field list (snapshot 261015). Values are modelled on the
// real ERP export (ID formats, status values, typical sizes) and on the Slate screenshots
// (plays per week, billable vs total plays). Derived fields (status, days remaining,
// completion %, run rate, rates, reach) are computed here from a fixed "today" so the mock
// stays stable.

import { ALL_LTP_SCREENS } from '../am/data/longTermPitchScreenPool';

export const MOCK_TODAY = new Date('2026-10-15T00:00:00');
export const CURRENT_AM = 'Arjun Kapoor';

export type CampaignStatus = 'Upcoming' | 'Live' | 'Completed';
export type ErpOrderStatus = 'Authorized' | 'Fresh' | 'Pre-Closed' | 'Canceled' | 'Deleted';
export type ScreenStatus = 'Planned' | 'Active' | 'Completed';
export type ContentAvailability = 'Content Available' | 'Content Unavailable';
export type TheatreTypeTargeted = 'QCN' | 'Non QCN' | 'Non QCN-SDC';
export type CampaignHealth = 'Attention' | 'On track';

export interface CampaignScreen {
  screenCode: string;
  chainName: string;
  theatreName: string;
  screenName: string;
  city: string;
  state: string;
  theatreType: 'Multiplex' | 'Single Screen';
  category: string;
  rating: string;
  seats: number;
  ratePer10SecWeek: number;
  status: ScreenStatus;
}

// Details that sit on the quotation a CRM-created campaign came from (see Quotation fields).
export interface QuotationBrief {
  movie: string;
  pitchType: string;
  objective: string;
  targetGroups: string[];
  hasBrandAssets: 'Yes' | 'No';
  sparqTag?: 'SparQ' | 'Non-SparQ';
}

export interface Campaign {
  // Identification and status
  campaignId: string;
  slateScheduleNo: string;
  piRefNo: string;
  quotationId?: string;
  proposalId?: string;
  slateCampaignNo: string;
  orderId?: string;
  campaignName: string;
  orderDate: string;
  adType: 'Ad Film' | 'Slide' | 'Audio Slide' | 'Non Audio Slide' | 'Trailer';
  adDurationSec: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  daysRemaining: number;
  status: CampaignStatus;
  completionPct: number;
  erpOrderStatus: ErpOrderStatus;
  contentAvailability: ContentAvailability;
  // Account and ownership
  clientId: string;
  clientName: string;
  brand: string;
  productCategory: string;
  roType: string;
  clientType: 'Agency' | 'Direct';
  accountManager: string;
  territory: string;
  // Screens and playout
  theatreTypeTargeted: TheatreTypeTargeted;
  screensScheduled: number;
  theatresScheduled: number;
  citiesCovered: number;
  statesCovered: number;
  totalSpots: number;
  qtyOrdered: number;
  qtyPlayed: number;
  playoutRunRate: number;
  totalEstimatedPlays: number;
  unavailablePlays: number;
  unavailableDays: number;
  estimatedReach: number;
  // Commercials and billing
  saleOrderValue: number;
  discountValue: number;
  campaignBudgetAccepted: number;
  acceptedRate: number;
  costPerSpot: number;
  spotsBilled: number;
  billableAmount: number;
  invoicedValue: number;
  outstandingValue: number;
  effectiveRate: number; // ER per spot = effectiveRateWeek / 21
  effectiveRateWeek: number; // ER per 10 sec per week = net cost / screens / weeks, at 10 sec
  // Screens list and quotation-linked brief
  screens: CampaignScreen[];
  quotation?: QuotationBrief;
}

// ---------- helpers ----------

const DAY = 24 * 60 * 60 * 1000;
const toDate = (iso: string) => new Date(`${iso}T00:00:00`);
const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);

export const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;
export const inrDecimal = (n: number) =>
  `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const num = (n: number) => Math.round(n).toLocaleString('en-IN');
export const fmtDate = (iso: string) =>
  toDate(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const stripScreen = (name: string) => name.replace(/\s*[-–]?\s*(Screen|Scr)\s*\d+.*$/i, '').trim();

function pickScreens(states: string[], count: number, offset: number): typeof ALL_LTP_SCREENS {
  const pool = ALL_LTP_SCREENS.filter((s) => states.includes(s.state));
  const step = Math.max(1, Math.floor(pool.length / count));
  const chosen: typeof ALL_LTP_SCREENS = [];
  const seen = new Set<string>();
  for (let i = offset; chosen.length < count && i < offset + pool.length * 3; i += step) {
    const s = pool[i % pool.length];
    if (!seen.has(s.id)) {
      seen.add(s.id);
      chosen.push(s);
    }
  }
  // top up if the stride skipped screens
  for (const s of pool) {
    if (chosen.length >= count) break;
    if (!seen.has(s.id)) {
      seen.add(s.id);
      chosen.push(s);
    }
  }
  return chosen;
}

interface Spec {
  seq: number; // drives the ID numbers
  client: string;
  clientId: string;
  brand: string;
  category: string;
  clientType: 'Agency' | 'Direct';
  am: string;
  name: string;
  adType: Campaign['adType'];
  adDurationSec: number;
  theatreType?: TheatreTypeTargeted;
  start: string;
  end: string;
  states: string[];
  screenCount: number;
  screenOffset: number;
  acceptedRate: number; // net rupees per ordered play
  discountPct: number;
  runFactor: number; // delivered vs due-to-date
  unavailablePlays?: number;
  unavailableDays?: number;
  plannedScreens?: number; // screens still "Planned" while the campaign is live
  invoicedPct?: number; // of net budget, for completed campaigns
  outstandingPct?: number; // of invoiced value still unpaid
  erpStatus?: ErpOrderStatus;
  content?: ContentAvailability;
  quotationId?: string;
  quotation?: QuotationBrief;
  orderMonth: string; // yyyymm for the Slate campaign no.
}

function build(s: Spec): Campaign {
  const start = toDate(s.start);
  const end = toDate(s.end);
  const durationDays = daysBetween(start, end) + 1;
  const weeks = durationDays / 7;
  const status: CampaignStatus =
    MOCK_TODAY < start ? 'Upcoming' : MOCK_TODAY > end ? 'Completed' : 'Live';
  const daysRemaining = status === 'Completed' ? 0 : Math.max(0, daysBetween(MOCK_TODAY, end));
  const completionPct =
    status === 'Upcoming'
      ? 0
      : status === 'Completed'
        ? 100
        : Math.round(((daysBetween(start, MOCK_TODAY) + 1) / durationDays) * 1000) / 10;

  const picked = pickScreens(s.states, s.screenCount, s.screenOffset);
  const screenStatus: ScreenStatus =
    status === 'Completed' ? 'Completed' : status === 'Upcoming' ? 'Planned' : 'Active';
  const screens: CampaignScreen[] = picked.map((p, i) => ({
    screenCode: p.theatreCode,
    chainName: p.chainName,
    theatreName: stripScreen(p.theatreName),
    screenName: `Screen ${p.screenNumber}`,
    city: p.city,
    state: p.state,
    theatreType: p.theatreType,
    category: p.category,
    rating: p.rating,
    seats: p.seats,
    ratePer10SecWeek: p.ratePer10SecWeek,
    status:
      status === 'Live' && s.plannedScreens && i >= picked.length - s.plannedScreens
        ? 'Planned'
        : screenStatus,
  }));

  const screensScheduled = screens.length;
  const theatresScheduled = new Set(screens.map((x) => `${x.theatreName}|${x.city}`)).size;
  const citiesCovered = new Set(screens.map((x) => x.city)).size;
  const statesCovered = new Set(screens.map((x) => x.state)).size;
  const avgSeats = screens.reduce((a, x) => a + x.seats, 0) / Math.max(1, screensScheduled);

  // Slate: 28 plays per screen per week in total, 21 of them billable.
  const qtyOrdered = Math.round(21 * screensScheduled * weeks);
  const totalEstimatedPlays = Math.round(28 * screensScheduled * weeks);
  const dueToDate = Math.round(qtyOrdered * (completionPct / 100));
  const qtyPlayed =
    status === 'Upcoming'
      ? 0
      : status === 'Completed'
        ? Math.round(qtyOrdered * s.runFactor)
        : Math.round(dueToDate * s.runFactor);
  const playoutRunRate =
    status === 'Upcoming' ? 0 : Math.round((qtyPlayed / Math.max(1, status === 'Completed' ? qtyOrdered : dueToDate)) * 1000) / 10;

  const campaignBudgetAccepted = Math.round(qtyOrdered * s.acceptedRate);
  const saleOrderValue = Math.round(campaignBudgetAccepted / (1 - s.discountPct / 100));
  const discountValue = saleOrderValue - campaignBudgetAccepted;
  const acceptedRate = Math.round((campaignBudgetAccepted / qtyOrdered) * 100) / 100;
  const spotsBilled = status === 'Completed' ? Math.min(qtyPlayed, qtyOrdered) : 0;
  const invoicedValue =
    status === 'Completed' ? Math.round(campaignBudgetAccepted * (spotsBilled / qtyOrdered) * (s.invoicedPct ?? 100) / 100) : 0;
  const outstandingValue = Math.round(invoicedValue * ((s.outstandingPct ?? 0) / 100));
  const billableAmount = Math.round(saleOrderValue * (spotsBilled / qtyOrdered) * 100) / 100;
  const effectiveRate = Math.round((campaignBudgetAccepted / (qtyOrdered * (s.adDurationSec / 10))) * 1000) / 1000;

  const pad = (n: number, w: number) => String(n).padStart(w, '0');
  return {
    campaignId: `QCN/${pad(s.seq, 6)}/26-27`,
    slateScheduleNo: `QCS/${pad(s.seq - 2000, 6)}/26-27`,
    piRefNo: `QPIHT2001${pad(s.seq, 4)}2627`,
    quotationId: s.quotationId,
    proposalId: undefined,
    slateCampaignNo: `${s.orderMonth}-${pad(s.seq % 1000, 5)}`,
    orderId: undefined,
    campaignName: s.name,
    orderDate: s.start,
    adType: s.adType,
    adDurationSec: s.adDurationSec,
    startDate: s.start,
    endDate: s.end,
    durationDays,
    daysRemaining,
    status,
    completionPct,
    erpOrderStatus: s.erpStatus ?? 'Authorized',
    contentAvailability: s.content ?? 'Content Available',
    clientId: s.clientId,
    clientName: s.client,
    brand: s.brand,
    productCategory: s.category,
    roType: 'Private',
    clientType: s.clientType,
    accountManager: s.am,
    territory: 'Delhi',
    theatreTypeTargeted: s.theatreType ?? 'QCN',
    screensScheduled,
    theatresScheduled,
    citiesCovered,
    statesCovered,
    totalSpots: 1,
    qtyOrdered,
    qtyPlayed,
    playoutRunRate,
    totalEstimatedPlays,
    unavailablePlays: s.unavailablePlays ?? 0,
    unavailableDays: s.unavailableDays ?? 0,
    estimatedReach: Math.round(totalEstimatedPlays * avgSeats * 0.7),
    saleOrderValue,
    discountValue,
    campaignBudgetAccepted,
    acceptedRate,
    costPerSpot: campaignBudgetAccepted,
    spotsBilled,
    billableAmount,
    invoicedValue,
    outstandingValue,
    effectiveRate,
    effectiveRateWeek: Math.round(((campaignBudgetAccepted / screensScheduled / weeks) * (10 / s.adDurationSec)) * 100) / 100,
    screens,
    quotation: s.quotation,
  };
}

const DELHI = ['Delhi & NCR'];

export const CAMPAIGNS: Campaign[] = [
  build({
    seq: 13412, client: 'Coca-Cola India Ltd', clientId: 'RIMTC0212', brand: 'Coke Zero Sugar', category: 'FMCG',
    clientType: 'Direct', am: 'Arjun Kapoor', name: 'Coke Zero Sugar 102613412 HIN', adType: 'Ad Film', adDurationSec: 30,
    start: '2026-10-05', end: '2026-11-01', states: DELHI, screenCount: 30, screenOffset: 0, acceptedRate: 78, discountPct: 35,
    runFactor: 1.03, orderMonth: '202610', quotationId: 'Q-2026-0412',
    quotation: { movie: 'Mirzapur: The Movie', pitchType: 'Long Term Pitch', objective: 'Awareness', targetGroups: ['Upper Middle', 'Mass / Popular'], hasBrandAssets: 'Yes' },
  }),
  build({
    seq: 13518, client: 'Maruti Suzuki India Ltd', clientId: 'RIMTM0097', brand: 'New Swift', category: 'Auto',
    clientType: 'Direct', am: 'Arjun Kapoor', name: 'New Swift 102613518 HIN', adType: 'Ad Film', adDurationSec: 30,
    start: '2026-10-22', end: '2026-11-18', states: ['Delhi & NCR', 'Uttar Pradesh'], screenCount: 24, screenOffset: 3, acceptedRate: 92, discountPct: 30,
    runFactor: 1, orderMonth: '202610', content: 'Content Unavailable', quotationId: 'Q-2026-0431',
    quotation: { movie: 'Sardar 2', pitchType: 'Screen Category Pitch - Multi-City', objective: 'New Product Launch', targetGroups: ['Premium / Luxury', 'Upper Middle'], hasBrandAssets: 'No', sparqTag: 'SparQ' },
  }),
  build({
    seq: 13266, client: 'Amazon Prime Video', clientId: 'RIMTA0150', brand: 'Prime Video', category: 'E Commerce Portal',
    clientType: 'Agency', am: 'Rahul Khanna', name: 'Prime Video 102613266 HIN,EPIQ', adType: 'Ad Film', adDurationSec: 20,
    start: '2026-10-02', end: '2026-10-17', states: ['Delhi & NCR', 'Punjab'], screenCount: 36, screenOffset: 1, acceptedRate: 64, discountPct: 38,
    runFactor: 0.91, unavailablePlays: 84, unavailableDays: 4, plannedScreens: 3, orderMonth: '202610',
  }),
  build({
    seq: 13604, client: 'Zomato Ltd', clientId: 'RIMTZ0044', brand: 'Gold Membership', category: 'E Commerce Portal',
    clientType: 'Direct', am: 'Arjun Kapoor', name: 'Gold Membership 102613604 HIN', adType: 'Ad Film', adDurationSec: 20,
    start: '2026-11-03', end: '2026-11-30', states: DELHI, screenCount: 18, screenOffset: 5, acceptedRate: 58, discountPct: 32,
    runFactor: 1, orderMonth: '202610', quotationId: 'Q-2026-0440',
    quotation: { movie: "I`m Game", pitchType: 'Value Added Campaign', objective: 'Offers', targetGroups: ['Upper Middle'], hasBrandAssets: 'Yes' },
  }),
  build({
    seq: 12987, client: 'Samsung Electronics India', clientId: 'RIMTS0310', brand: 'Galaxy S26 Ultra', category: 'Telecom & Handsets',
    clientType: 'Direct', am: 'Anaya Sharma', name: 'Galaxy S26 Ultra 092612987 HIN', adType: 'Ad Film', adDurationSec: 30,
    start: '2026-09-25', end: '2026-10-24', states: DELHI, screenCount: 40, screenOffset: 0, acceptedRate: 88, discountPct: 36,
    runFactor: 1, orderMonth: '202609',
  }),
  build({
    seq: 12310, client: 'PepsiCo India Holdings', clientId: 'RIMTP0411', brand: 'Pepsi Black', category: 'FMCG',
    clientType: 'Agency', am: 'Rahul Khanna', name: 'Pepsi Black 082612310 HIN', adType: 'Ad Film', adDurationSec: 30,
    start: '2026-09-01', end: '2026-09-28', states: DELHI, screenCount: 32, screenOffset: 2, acceptedRate: 74, discountPct: 34,
    runFactor: 1.04, invoicedPct: 100, outstandingPct: 100, orderMonth: '202608', quotationId: 'Q-2026-0388',
    quotation: { movie: 'Sardar 2', pitchType: 'Movie Collab + Cinema', objective: 'Awareness', targetGroups: ['Mass / Popular'], hasBrandAssets: 'Yes' },
  }),
  build({
    seq: 11875, client: 'Titan Company Ltd.', clientId: 'RIMTT0021', brand: 'Sonata', category: 'Lifestyle',
    clientType: 'Direct', am: 'Arjun Kapoor', name: 'Sonata 082611875 HIN', adType: 'Ad Film', adDurationSec: 30,
    start: '2026-08-10', end: '2026-09-06', states: DELHI, screenCount: 28, screenOffset: 4, acceptedRate: 82, discountPct: 33,
    runFactor: 0.99, invoicedPct: 100, outstandingPct: 0, orderMonth: '202608', quotationId: 'Q-2026-0302',
    quotation: { movie: 'Mandaadi', pitchType: 'Long Term Pitch', objective: 'Awareness', targetGroups: ['Premium / Luxury', 'Upper Middle'], hasBrandAssets: 'No', sparqTag: 'Non-SparQ' },
  }),
  build({
    seq: 13340, client: 'Titan Company Ltd.', clientId: 'RIMTT0021', brand: 'Fastrack', category: 'Lifestyle',
    clientType: 'Direct', am: 'Arjun Kapoor', name: 'Fastrack 102613340 HIN', adType: 'Ad Film', adDurationSec: 30,
    start: '2026-10-01', end: '2026-10-28', states: DELHI, screenCount: 20, screenOffset: 7, acceptedRate: 85, discountPct: 30,
    runFactor: 1.01, orderMonth: '202609', quotationId: 'Q-2026-0419',
    quotation: { movie: "I`m Game", pitchType: 'Innovation + Cinema Plan', objective: 'Offers', targetGroups: ['Upper Middle', 'Mass / Popular'], hasBrandAssets: 'Yes' },
  }),
  build({
    seq: 11602, client: 'Reliance Retail Ltd', clientId: 'RIMTR0360', brand: 'Trends', category: 'Organised Retail',
    clientType: 'Agency', am: 'Anaya Sharma', name: 'Trends 082611602 HIN', adType: 'Ad Film', adDurationSec: 20,
    start: '2026-08-15', end: '2026-08-28', states: DELHI, screenCount: 12, screenOffset: 6, acceptedRate: 62, discountPct: 31,
    runFactor: 0.97, invoicedPct: 0, outstandingPct: 0, erpStatus: 'Canceled', orderMonth: '202608',
  }),
  build({
    seq: 10780, client: 'Coca-Cola India Ltd', clientId: 'RIMTC0212', brand: 'Sprite', category: 'FMCG',
    clientType: 'Direct', am: 'Arjun Kapoor', name: 'Sprite 072610780 HIN', adType: 'Slide', adDurationSec: 10,
    start: '2026-07-06', end: '2026-08-02', states: DELHI, screenCount: 26, screenOffset: 9, acceptedRate: 46, discountPct: 28,
    runFactor: 1.02, invoicedPct: 100, outstandingPct: 0, orderMonth: '202607',
  }),
];

// ---------- derived indicators ----------

export const getHealth = (c: Campaign): CampaignHealth =>
  c.status === 'Live' && (c.playoutRunRate < 95 || c.unavailablePlays > 0) ? 'Attention' : 'On track';

// Live campaign that has started but has not played anything yet.
export const hasActivationDelay = (c: Campaign) => c.status === 'Live' && c.qtyPlayed === 0;

// Attention flagged while most of the campaign time has already elapsed.
export const hasLateStageRisk = (c: Campaign) => getHealth(c) === 'Attention' && c.completionPct > 80;

export const getCampaign = (campaignId: string) => CAMPAIGNS.find((c) => c.campaignId === campaignId);
