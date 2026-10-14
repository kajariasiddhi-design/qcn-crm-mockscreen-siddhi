import React, { useState, useMemo, useRef } from 'react';
import {
  ChevronRight,
  Download,
  Moon,
  MapPin,
  Calendar,
  Video,
  X,
  Edit2,
  History,
  Monitor,
  Users,
  Eye,
  IndianRupee,
  Percent,
  Info,
  Target,
  Layers,
  Sparkles,
  Film,
} from 'lucide-react';

// This detail page is specific to the "Long Term Pitch" pitch type — its structure and
// formulas come from the Long Term Pitch sample quotations. Other pitch types will need
// their own detail component; don't reuse this one generically.
//
// A standard Long Term Pitch shows headline figures only — no city/category/network
// breakdown. That breakdown-picker capability (per quotation type) is a separate,
// not-yet-built feature; see the quotation pitch-types design notes.

// QuoteScreen now lives in ./types/quoteScreen (shared with the Proposed Screens picker) —
// re-exported here so existing imports of it from this file keep working.
export type { QuoteScreen } from './types/quoteScreen';
import type { QuoteScreen } from './types/quoteScreen';
import type { PlanCampaignWindow, OtherIntegratedOffers } from './CinemaPlanBuilder';

interface LongTermPitchQuotationDetailProps {
  onBack: () => void;
  data?: {
    client: string;
    brand: string;
    quotationId: string;
    status: string;
    pitchType?: string;
    objective?: string;
    targetStates?: string[];
    targetGroups?: string[];
    hasBrandAssets?: 'Yes' | 'No';
    sparqTag?: 'SparQ' | 'Non-SparQ';
    proposedStart?: string;
    proposedEnd?: string;
    screens: QuoteScreen[];
    adDurationSec?: number;
    weeks?: number;
    occupancyPct?: number;
    discountPct?: number;
    // Optional richer inputs from the Cinema Plan builder — a quotation created via the
    // simple defaults (e.g. the Sonata proposal entry point) just won't have these.
    campaignWindows?: PlanCampaignWindow[];
    breakdownDimensions?: string[];
    otherIntegratedOffers?: OtherIntegratedOffers;
  };
}

// All 40 screens from the GoDigit - Qube Cinema Exclusive Plan sample (Long Term Pitch) where State = 'Delhi & NCR'.
const DEFAULT_SCREENS: QuoteScreen[] = [
  { id: '1', state: 'Delhi & NCR', theatreCode: 'XQM0279', city: 'New Delhi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'M2K Cinemas - Rohini', theatreName: 'M2K Cinemas ( Rohini ) - Screen 1', screenNumber: 1, location: 'M2K Entertainment Pvt. Ltd. M2K Mall Rohini, Mangalam Place District Centre, Sector 3 110085', pincode: '110085', seats: 332, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2000, googleUrl: 'https://goo.gl/maps/pdXRSFb4fDhd5N8g7' },
  { id: '2', state: 'Delhi & NCR', theatreCode: 'XQM0280', city: 'New Delhi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'M2K Cinemas - Rohini', theatreName: 'M2K Cinemas ( Rohini ) - Screen 2', screenNumber: 2, location: 'M2K Entertainment Pvt. Ltd. M2K Mall Rohini, Mangalam Place District Centre, Sector 3 110085', pincode: '110085', seats: 332, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2000, googleUrl: 'https://goo.gl/maps/pdXRSFb4fDhd5N8g7' },
  { id: '3', state: 'Delhi & NCR', theatreCode: 'XQM0270', city: 'New Delhi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'M2K Cinemas - Pitampura', theatreName: 'M2K Cinemas Screen 1', screenNumber: 1, location: 'M2K Mall Pitampura, Pitampura Delhi, New Delhi, New Delhi 110001', pincode: '110001', seats: 183, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/9s49PiY8iafrr4Mm6' },
  { id: '4', state: 'Delhi & NCR', theatreCode: 'XQM0271', city: 'New Delhi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'M2K Cinemas - Pitampura', theatreName: 'M2K Cinemas Screen 2', screenNumber: 2, location: 'M2K Mall Pitampura, Pitampura Delhi, New Delhi, New Delhi 110001', pincode: '110001', seats: 385, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/9s49PiY8iafrr4Mm6' },
  { id: '5', state: 'Delhi & NCR', theatreCode: 'XQM0272', city: 'New Delhi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'M2K Cinemas - Pitampura', theatreName: 'M2K Cinemas Screen 3', screenNumber: 3, location: 'M2K Mall Pitampura, Pitampura Delhi, New Delhi, New Delhi 110001', pincode: '110001', seats: 183, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/9s49PiY8iafrr4Mm6' },
  { id: '6', state: 'Delhi & NCR', theatreCode: 'XQB0013', city: 'Delhi', district: 'Delhi NCR', theatreType: 'Single Screen' as const, chainName: 'Batra Reels Cinemas', theatreName: 'Batra Reels Cinemas (Formerly Known as Batra Glitz Cinema)', screenNumber: 1, location: 'Friends Colony West, 1 Comunity Centre Off MMA Road 110025', pincode: '110025', seats: 321, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/u5trWdJvMC3dBaCZA' },
  { id: '7', state: 'Delhi & NCR', theatreCode: 'XQS0441', city: 'Gurugram', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Rolling Reels Omex Mall', theatreName: 'Rolling Reels Cinema Omex Mall Screen 1', screenNumber: 1, location: 'The Omaxe Mall, Sector 49, Gurugram 122108', pincode: '122108', seats: 254, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2000, googleUrl: 'https://goo.gl/maps/Pah3VHshBLaP2e1p7' },
  { id: '8', state: 'Delhi & NCR', theatreCode: 'XQS0443', city: 'Gurugram', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Rolling Reels Omex Mall', theatreName: 'Rolling Reels Cinema Omex Mall Screen 2', screenNumber: 2, location: 'The Omaxe Mall, Sector 49, Gurugram 122108', pincode: '122108', seats: 254, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2000, googleUrl: 'https://goo.gl/maps/Pah3VHshBLaP2e1p7' },
  { id: '9', state: 'Delhi & NCR', theatreCode: 'XQS0167', city: 'Indirapuram', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Rolling Reels Jaipurai Mall', theatreName: 'Rolling Reels Cinema Screen 1', screenNumber: 1, location: 'Ahinsa Khand, Jaipurai Mall 201010', pincode: '201010', seats: 376, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1800, googleUrl: 'https://goo.gl/maps/c86GYnAqTMPjABcB9' },
  { id: '10', state: 'Delhi & NCR', theatreCode: 'XQS0168', city: 'Indirapuram', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Rolling Reels Jaipurai Mall', theatreName: 'Rolling Reels Cinema Screen 2', screenNumber: 2, location: 'Ahinsa Khand, Jaipurai Mall 201010', pincode: '201010', seats: 376, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1800, googleUrl: 'https://goo.gl/maps/c86GYnAqTMPjABcB9' },
  { id: '11', state: 'Delhi & NCR', theatreCode: 'XQS0176', city: 'Indirapuram', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Rolling Reels Jaipurai Mall', theatreName: 'Rolling Reels Cinema Screen 3', screenNumber: 3, location: 'Ahinsa Khand, Jaipurai Mall 201010', pincode: '201010', seats: 222, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/c86GYnAqTMPjABcB9' },
  { id: '12', state: 'Delhi & NCR', theatreCode: 'XQS0517', city: 'Ghaziabad', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'SilverCity Cinemas', theatreName: 'Silver City Cinemas Scr 1', screenNumber: 1, location: 'Bulandshahr Road Industrial Area, Sector 13 201009', pincode: '201009', seats: 233, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1800, googleUrl: 'https://goo.gl/maps/kPnAQGNX7iFtjMqj9' },
  { id: '13', state: 'Delhi & NCR', theatreCode: 'XQS0468', city: 'Ghaziabad', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'SilverCity Cinemas', theatreName: 'Silver City Cinemas Scr 2', screenNumber: 2, location: 'Bulandshahr Road Industrial Area, Sector 13 201009', pincode: '201009', seats: 233, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1800, googleUrl: 'https://goo.gl/maps/kPnAQGNX7iFtjMqj9' },
  { id: '14', state: 'Delhi & NCR', theatreCode: 'XQS0759', city: 'Ghaziabad', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'SilverCity Cinemas', theatreName: 'Silver City Cinemas Scr 3', screenNumber: 3, location: 'Bulandshahr Road Industrial Area, Sector 13 201009', pincode: '201009', seats: 552, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2200, googleUrl: 'https://goo.gl/maps/kPnAQGNX7iFtjMqj9' },
  { id: '15', state: 'Delhi & NCR', theatreCode: 'XQS0994', city: 'Faridabad', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'SilverCity Cinemas', theatreName: 'Silvercity Cinemas- Screen 1', screenNumber: 1, location: 'Parsvnath City Mall, Sector-12 National Highway 2 121007', pincode: '121007', seats: 314, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/vSPoc9z4zMLyvKqh9' },
  { id: '16', state: 'Delhi & NCR', theatreCode: 'XQS0995', city: 'Faridabad', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'SilverCity Cinemas', theatreName: 'Silvercity Cinemas- Screen 2', screenNumber: 2, location: 'Parsvnath City Mall, Sector-12 National Highway 2 121007', pincode: '121007', seats: 201, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1500, googleUrl: 'https://goo.gl/maps/vSPoc9z4zMLyvKqh9' },
  { id: '17', state: 'Delhi & NCR', theatreCode: 'XQS0996', city: 'Faridabad', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'SilverCity Cinemas', theatreName: 'Silvercity Cinemas- Screen 3', screenNumber: 3, location: 'Parsvnath City Mall, Sector-12 National Highway 2 121007', pincode: '121007', seats: 65, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 1200, googleUrl: 'https://goo.gl/maps/vSPoc9z4zMLyvKqh9' },
  { id: '18', state: 'Delhi & NCR', theatreCode: 'XQW0015', city: 'Noida', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinema (Noida) Screen 1', screenNumber: 1, location: 'L-1 Center Stage Mall 201301', pincode: '201301', seats: 489, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3000, googleUrl: 'https://goo.gl/maps/zmnGSy43uU8BmWzb9' },
  { id: '19', state: 'Delhi & NCR', theatreCode: 'XQW0054', city: 'Noida', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinema (Noida) Screen 2', screenNumber: 2, location: 'L-1 Center Stage Mall 201301', pincode: '201301', seats: 485, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3000, googleUrl: 'https://goo.gl/maps/zmnGSy43uU8BmWzb9' },
  { id: '20', state: 'Delhi & NCR', theatreCode: 'XQW0014', city: 'Noida', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinema (Noida) Screen 3', screenNumber: 3, location: 'L-1 Center Stage Mall 201301', pincode: '201301', seats: 210, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2500, googleUrl: 'https://goo.gl/maps/zmnGSy43uU8BmWzb9' },
  { id: '21', state: 'Delhi & NCR', theatreCode: 'XQW0046', city: 'Noida', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinema (Noida) Screen 4', screenNumber: 4, location: 'L-1 Center Stage Mall 201301', pincode: '201301', seats: 206, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2500, googleUrl: 'https://goo.gl/maps/zmnGSy43uU8BmWzb9' },
  { id: '22', state: 'Delhi & NCR', theatreCode: 'XQW0055', city: 'Noida', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinema (Noida) Screen 5', screenNumber: 5, location: 'L-1 Center Stage Mall 201301', pincode: '201301', seats: 414, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3000, googleUrl: 'https://goo.gl/maps/zmnGSy43uU8BmWzb9' },
  { id: '23', state: 'Delhi & NCR', theatreCode: 'XQW0047', city: 'Kaushambi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinemas ( Kaushambi ) - Screen 1', screenNumber: 1, location: 'Kaushambi, Off Dr Burman Marg 201010', pincode: '201010', seats: 413, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2800, googleUrl: 'https://goo.gl/maps/TDfsnLG5extvpUnf9' },
  { id: '24', state: 'Delhi & NCR', theatreCode: 'XQW0048', city: 'Kaushambi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinemas ( Kaushambi ) - Screen 2', screenNumber: 2, location: 'Kaushambi, Off Dr Burman Marg 201010', pincode: '201010', seats: 224, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2500, googleUrl: 'https://goo.gl/maps/TDfsnLG5extvpUnf9' },
  { id: '25', state: 'Delhi & NCR', theatreCode: 'XQW0049', city: 'Kaushambi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinemas ( Kaushambi ) - Screen 3', screenNumber: 3, location: 'Kaushambi, Off Dr Burman Marg 201010', pincode: '201010', seats: 224, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2500, googleUrl: 'https://goo.gl/maps/TDfsnLG5extvpUnf9' },
  { id: '26', state: 'Delhi & NCR', theatreCode: 'XQW0050', city: 'Kaushambi', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Wave Cinemas ( Kaushambi ) - Screen 4', screenNumber: 4, location: 'Kaushambi, Off Dr Burman Marg 201010', pincode: '201010', seats: 331, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2800, googleUrl: 'https://goo.gl/maps/TDfsnLG5extvpUnf9' },
  { id: '27', state: 'Delhi & NCR', theatreCode: 'XQW0065', city: 'New Raj Nagar', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Waves Cinemas ( New Raj Nagar ) - Screen 1', screenNumber: 1, location: 'Raj Nagar, Block 1 P & T Colony 201002', pincode: '201002', seats: 251, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3000, googleUrl: 'https://goo.gl/maps/Pf1eT8sP5Fz6iaQYA' },
  { id: '28', state: 'Delhi & NCR', theatreCode: 'XQW0066', city: 'New Raj Nagar', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Waves Cinemas ( New Raj Nagar ) - Screen 2', screenNumber: 2, location: 'Raj Nagar, Block 1 P & T Colony 201002', pincode: '201002', seats: 251, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3000, googleUrl: 'https://goo.gl/maps/Pf1eT8sP5Fz6iaQYA' },
  { id: '29', state: 'Delhi & NCR', theatreCode: 'XQW0067', city: 'New Raj Nagar', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Waves Cinemas ( New Raj Nagar ) - Screen 3', screenNumber: 3, location: 'Raj Nagar, Block 1 P & T Colony 201002', pincode: '201002', seats: 215, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2800, googleUrl: 'https://goo.gl/maps/Pf1eT8sP5Fz6iaQYA' },
  { id: '30', state: 'Delhi & NCR', theatreCode: 'XQW0068', city: 'New Raj Nagar', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Infratech', theatreName: 'Waves Cinemas ( New Raj Nagar ) - Screen 4', screenNumber: 4, location: 'Raj Nagar, Block 1 P & T Colony 201002', pincode: '201002', seats: 215, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 2800, googleUrl: 'https://goo.gl/maps/Pf1eT8sP5Fz6iaQYA' },
  { id: '31', state: 'Delhi & NCR', theatreCode: 'XQE0177', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Legend Cinemas', theatreName: 'Legend Cinemas Screen 2 formally kow as Epic Cinemas Screen 2', screenNumber: 2, location: '2nd Floor Mall 51 Artemis Hospital Road Sector 51 122018', pincode: '122018', seats: 36, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3000, googleUrl: 'https://goo.gl/maps/YFMmypmQSS6fgAb3A' },
  { id: '32', state: 'Delhi & NCR', theatreCode: 'XQE0178', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Legend Cinemas', theatreName: 'Legend Cinemas Screen 3 formally kow as Epic Cinemas Screen 3', screenNumber: 3, location: '2nd Floor Mall 51 Artemis Hospital Road Sector 51 122018', pincode: '122018', seats: 50, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3500, googleUrl: 'https://goo.gl/maps/YFMmypmQSS6fgAb3A' },
  { id: '33', state: 'Delhi & NCR', theatreCode: 'XQE0179', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Legend Cinemas', theatreName: 'Legend Cinemas Screen 4 formally kow as Epic Cinemas Screen 4', screenNumber: 4, location: '2nd Floor Mall 51 Artemis Hospital Road Sector 51 122018', pincode: '122018', seats: 57, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 3500, googleUrl: 'https://goo.gl/maps/YFMmypmQSS6fgAb3A' },
  { id: '34', state: 'Delhi & NCR', theatreCode: 'XQW0097', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 1', screenNumber: 1, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 56, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 7000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
  { id: '35', state: 'Delhi & NCR', theatreCode: 'XQW0098', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 2', screenNumber: 2, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 56, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 7000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
  { id: '36', state: 'Delhi & NCR', theatreCode: 'XQW0099', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 3', screenNumber: 3, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 148, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 5000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
  { id: '37', state: 'Delhi & NCR', theatreCode: 'XQW0100', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 4', screenNumber: 4, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 156, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 5000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
  { id: '38', state: 'Delhi & NCR', theatreCode: 'XQW0101', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 5', screenNumber: 5, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 160, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 5000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
  { id: '39', state: 'Delhi & NCR', theatreCode: 'XQW0102', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 6', screenNumber: 6, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 162, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 5000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
  { id: '40', state: 'Delhi & NCR', theatreCode: 'XQW0103', city: 'Gurgaon', district: 'Delhi NCR', theatreType: 'Multiplex' as const, chainName: 'Wave Cinemas', theatreName: 'Wave Cinemas Screen 7', screenNumber: 7, location: 'Urbana Business Park, 2nd and 3rd Floor, M3M Urbana Premium Gurgaon - 122102', pincode: '122102', seats: 161, rating: 'AA+', category: 'Premium', ratePer10SecWeek: 5000, googleUrl: 'https://maps.app.goo.gl/XXzLc6mE6iyjvYEw6' },
];

const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;
const num = (n: number) => Math.round(n).toLocaleString('en-IN');
const fmtDate = (d: string) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
// Formats a free-text manually-entered value (e.g. "1200000") with Indian comma grouping
// when it parses as a plain number; otherwise shows it as typed.
const fmtManualValue = (v: string) => {
  const n = Number(v.replace(/,/g, ''));
  return Number.isFinite(n) && v.trim() !== '' ? `₹ ${n.toLocaleString('en-IN')}` : `₹ ${v}`;
};

const ScreenModal: React.FC<{ onClose: () => void; screens: QuoteScreen[] }> = ({ onClose, screens }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white w-full max-w-[95vw] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Quotation Screen List</h2>
          <p className="text-sm text-slate-500">{screens.length} screens included in this proposal</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50">
            <Download size={16} />
            Download List
          </button>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
            <X size={20} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="text-left border-collapse table-auto min-w-max">
          <thead className="sticky top-0 bg-white z-10 shadow-sm">
            <tr className="border-b border-slate-100">
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">Theatre</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">Theatre Code</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">Network</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 text-center whitespace-nowrap">Screen</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">Location</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">City</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">District</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">State</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 whitespace-nowrap">Pincode</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 text-center whitespace-nowrap">Type</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 text-center whitespace-nowrap">Category</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 text-center whitespace-nowrap">Rating</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 text-center whitespace-nowrap">Seats</th>
              <th className="px-4 py-4 text-[11px] font-bold text-slate-500 text-right whitespace-nowrap">Rate/10s/wk</th>
            </tr>
          </thead>
          <tbody>
            {screens.map((screen) => (
              <tr key={screen.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group text-[13px]">
                <td className="px-4 py-4 font-bold text-slate-800 whitespace-nowrap">
                  <a href={screen.googleUrl} target="_blank" rel="noreferrer" className="hover:text-blue-600 hover:underline">
                    {screen.theatreName}
                  </a>
                </td>
                <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.theatreCode}</td>
                <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.chainName}</td>
                <td className="px-4 py-4 text-center text-slate-500 font-semibold whitespace-nowrap">{screen.screenNumber}</td>
                <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap max-w-[220px] truncate" title={screen.location}>{screen.location}</td>
                <td className="px-4 py-4 text-slate-700 font-bold whitespace-nowrap">{screen.city}</td>
                <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.district}</td>
                <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.state}</td>
                <td className="px-4 py-4 text-slate-500 font-medium whitespace-nowrap">{screen.pincode}</td>
                <td className="px-4 py-4 text-center text-slate-500 font-medium whitespace-nowrap">{screen.theatreType}</td>
                <td className="px-4 py-4 text-center text-slate-500 font-medium whitespace-nowrap">{screen.category}</td>
                <td className="px-4 py-4 text-center whitespace-nowrap">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[11px] font-black rounded border border-slate-200">{screen.rating}</span>
                </td>
                <td className="px-4 py-4 text-center text-slate-700 font-bold whitespace-nowrap">{num(screen.seats)}</td>
                <td className="px-4 py-4 text-right font-black text-slate-900 whitespace-nowrap">{inr(screen.ratePer10SecWeek)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const MetricTile: React.FC<{ label: string; value: string; icon: React.ReactNode; formula: string }> = ({ label, value, icon, formula }) => {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);

  const showTooltip = () => {
    const rect = iconRef.current?.getBoundingClientRect();
    if (rect) setTooltipPos({ top: rect.top - 8, left: rect.right });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm relative">
      <div className="flex items-center gap-1.5 mb-2 text-slate-500">
        {icon}
        <p className="text-[11px] font-bold text-slate-600">{label}</p>
        <span
          ref={iconRef}
          className="ml-auto shrink-0 text-slate-500 hover:text-slate-700 cursor-help"
          onMouseEnter={showTooltip}
          onMouseLeave={() => setTooltipPos(null)}
        >
          <Info size={12} />
        </span>
      </div>
      <p className="text-lg font-black text-slate-900 tracking-tight">{value}</p>

      {/* Fixed positioning (computed from the icon's screen coords) so the tooltip escapes
          any ancestor's overflow clipping and always renders front-most, on top of the sidebar. */}
      {tooltipPos && (
        <div
          className="fixed z-[9999] w-56 pointer-events-none"
          style={{ top: tooltipPos.top, left: tooltipPos.left, transform: 'translate(-100%, -100%)' }}
        >
          <div className="bg-slate-900 text-white text-[11px] font-medium leading-relaxed rounded-xl px-3 py-2 shadow-xl">
            {formula}
          </div>
        </div>
      )}
    </div>
  );
};

const AssumptionInput: React.FC<{ label: string; value: number; onChange: (v: number) => void; suffix?: string }> = ({ label, value, onChange, suffix }) => (
  <div>
    <label className="text-[11px] font-bold text-slate-500 block mb-1">{label}</label>
    <div className="relative">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">{suffix}</span>}
    </div>
  </div>
);

const CampaignField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div>
    <p className="text-[11px] font-bold text-slate-500 mb-1">{label}</p>
    <p className="text-sm font-black text-slate-900">{value}</p>
  </div>
);

const LongTermPitchQuotationDetail: React.FC<LongTermPitchQuotationDetailProps> = ({ onBack, data }) => {
  const [showModal, setShowModal] = useState(false);

  const client = data?.client || 'Titan Company Ltd.';
  const brand = data?.brand || 'Fastrack';
  const qId = data?.quotationId || 'Q-2023-1044';
  const status = data?.status || 'RSM approval pending';
  const pitchType = data?.pitchType || 'Long Term Pitch';
  const objective = data?.objective || 'Brand Awareness';
  const targetStates = data?.targetStates || ['Delhi', 'Haryana'];
  const targetGroups = data?.targetGroups || ['Youth-heavy', 'Corporate crowd'];
  const hasBrandAssets = data?.hasBrandAssets || 'No';
  const sparqTag = data?.sparqTag || 'SparQ';
  const proposedStart = data?.proposedStart || 'Nov 01, 2023';
  const proposedEnd = data?.proposedEnd || 'Dec 31, 2023';
  const screens = data?.screens || DEFAULT_SCREENS;
  const campaignWindows = data?.campaignWindows || [];
  const breakdownDimensions = data?.breakdownDimensions || [];
  const otherIntegratedOffers = data?.otherIntegratedOffers;

  // The four real inputs that drive every downstream number — editable here so the
  // calculation visibly updates, same formulas as the Long Term Pitch sample workbook.
  const [adDurationSec, setAdDurationSec] = useState(data?.adDurationSec ?? 30);
  const [weeks, setWeeks] = useState(data?.weeks ?? 6);
  const [occupancyPct, setOccupancyPct] = useState(data?.occupancyPct ?? 70);
  const [discountPct, setDiscountPct] = useState(data?.discountPct ?? 35);

  const metrics = useMemo(() => {
    const totalScreens = screens.length;
    const seatsPerShow = screens.reduce((sum, s) => sum + s.seats, 0);
    const expectedEyeballs = seatsPerShow * 3 * 7 * (occupancyPct / 100) * weeks;
    const totalRatePer10SecWeek = screens.reduce((sum, s) => sum + s.ratePer10SecWeek, 0);
    const actualCost = (totalRatePer10SecWeek * weeks * adDurationSec) / 10;
    const offeredNetCost = actualCost * (1 - discountPct / 100);
    const estimatedCPC = expectedEyeballs > 0 ? offeredNetCost / expectedEyeballs : 0;
    return { totalScreens, seatsPerShow, expectedEyeballs, actualCost, offeredNetCost, estimatedCPC };
  }, [screens, adDurationSec, weeks, occupancyPct, discountPct]);

  // "Does brand have assets?" gates SparQ/Non-SparQ — only meaningful when Qube is
  // producing the creative (i.e. brand has no assets of their own to provide).
  const sparqDisplay = hasBrandAssets === 'Yes' ? 'N/A' : sparqTag;

  // Breakdown-by-Category sample — the only dimension actually computed for now (city/state/
  // theatre-type breakdowns are selectable on the builder but not yet wired to a real table
  // here; see the pitch-types scope decision memory note for why Category was chosen as the
  // representative sample).
  const categoryBreakdown = useMemo(() => {
    if (!breakdownDimensions.includes('Category')) return null;
    const groups = new Map<string, QuoteScreen[]>();
    screens.forEach((s) => {
      const arr = groups.get(s.category) || [];
      arr.push(s);
      groups.set(s.category, arr);
    });
    return Array.from(groups.entries()).map(([category, group]) => {
      const screensCount = group.length;
      const seats = group.reduce((sum, s) => sum + s.seats, 0);
      const rateSum = group.reduce((sum, s) => sum + s.ratePer10SecWeek, 0);
      const expectedEyeballs = seats * 3 * 7 * (occupancyPct / 100) * weeks;
      const actualCost = (rateSum * weeks * adDurationSec) / 10;
      const offeredCost = actualCost * (1 - discountPct / 100);
      const estimatedCPC = expectedEyeballs > 0 ? offeredCost / expectedEyeballs : 0;
      return { category, screensCount, seats, expectedEyeballs, actualCost, offeredCost, estimatedCPC };
    });
  }, [screens, breakdownDimensions, weeks, adDurationSec, occupancyPct, discountPct]);

  const hasOtherOffers =
    !!otherIntegratedOffers &&
    (!!otherIntegratedOffers.offScreenValue ||
      !!otherIntegratedOffers.consultancyValue ||
      (otherIntegratedOffers.movieAssociations && otherIntegratedOffers.movieAssociations.length > 0));

  return (
    <div className="min-h-screen bg-slate-50 p-8 max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-24 relative">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Overview</button>
          <ChevronRight size={14} />
          <button onClick={onBack} className="hover:text-slate-600 transition-colors">Quotations</button>
          <ChevronRight size={14} />
          <span className="text-slate-900">Quotation details</span>
          <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-black">{pitchType}</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500">
            <Moon size={20} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all">
            <Edit2 size={16} className="text-blue-500" />
            Edit
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all">
            <Download size={16} className="text-slate-500" />
            Download
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all">
            <Video size={18} />
            View Screens List
          </button>
        </div>
      </div>

      <div className="flex justify-between items-end mb-8 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{client}</h1>
            <span className={`px-2 py-0.5 text-[11px] font-black rounded border ${
              status.toLowerCase().includes('pending') ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'
            }`}>
              {status}
            </span>
          </div>
          <p className="text-sm font-bold text-slate-700 mb-0.5">Brand: <span className="text-blue-600">{brand}</span></p>
          <p className="text-xs text-slate-500 font-medium">Quotation ID: {qId}</p>
        </div>

        <div className="flex items-start gap-4 ml-auto">
          <div className="bg-white px-6 py-3 rounded-3xl border border-slate-200 shadow-sm text-left">
            <p className="text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1.5">
              <Calendar size={12} className="text-blue-500" /> Timeline
            </p>
            {campaignWindows.length > 0 ? (
              <div className="space-y-1">
                {campaignWindows.map((w, i) => (
                  <div key={i} className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-black text-slate-900">{fmtDate(w.start)} — {fmtDate(w.end)}</p>
                    {w.hasBonus && w.bonusStart && w.bonusEnd && (
                      <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-black rounded border border-amber-100 flex items-center gap-1">
                        <Sparkles size={10} /> Bonus {fmtDate(w.bonusStart)}–{fmtDate(w.bonusEnd)}
                      </span>
                    )}
                    {w.movieInFocus && (
                      <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                        <Film size={10} /> {w.movieInFocus}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm font-black text-slate-900">{proposedStart} — {proposedEnd}</p>
            )}
          </div>
          <div className="bg-emerald-50 px-8 py-3 rounded-3xl border border-emerald-100 shadow-sm text-right min-w-[240px]">
            <p className="text-[11px] font-bold text-emerald-600 mb-0.5">Offered Net Cost</p>
            <p className="text-5xl font-black tracking-tight text-emerald-900">{inr(metrics.offeredNetCost)}</p>
          </div>
        </div>
      </div>

      {/* Campaign Economics — the real formula engine from the Long Term Pitch sample */}
      <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm mb-6">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <IndianRupee size={18} className="text-emerald-600" />
          <h3 className="text-sm font-black text-slate-900">Quotation Highlights</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <AssumptionInput label="Ad Duration (sec)" value={adDurationSec} onChange={setAdDurationSec} />
          <AssumptionInput label="Total Weeks" value={weeks} onChange={setWeeks} />
          <AssumptionInput label="Avg Occupancy" value={occupancyPct} onChange={setOccupancyPct} suffix="%" />
          <AssumptionInput label="Discount" value={discountPct} onChange={setDiscountPct} suffix="%" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <MetricTile
            label="Total Screens"
            value={num(metrics.totalScreens)}
            icon={<Monitor size={13} />}
            formula="Count of screens included in this quotation."
          />
          <MetricTile
            label="Seats / Show"
            value={num(metrics.seatsPerShow)}
            icon={<Users size={13} />}
            formula="Sum of seating capacity across all selected screens."
          />
          <MetricTile
            label="Exp. Eyeballs"
            value={num(metrics.expectedEyeballs)}
            icon={<Eye size={13} />}
            formula="Seats/Show × 3 spots/day × 7 days × Occupancy % × Weeks"
          />
          <MetricTile
            label="Actual Cost"
            value={inr(metrics.actualCost)}
            icon={<IndianRupee size={13} />}
            formula="Σ(Rate/10s/wk across screens) × Weeks × Ad Duration ÷ 10"
          />
          <MetricTile
            label="Offered Net Cost"
            value={inr(metrics.offeredNetCost)}
            icon={<IndianRupee size={13} />}
            formula="Actual Cost × (1 − Discount %)"
          />
          <MetricTile
            label="Estimated CPC"
            value={`₹ ${metrics.estimatedCPC.toFixed(2)}`}
            icon={<Percent size={13} />}
            formula="Offered Net Cost ÷ Expected Eyeballs"
          />
        </div>
      </div>

      {/* Category breakdown — the one breakdown dimension actually computed today */}
      {categoryBreakdown && (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm mb-6">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Layers size={18} className="text-blue-600" />
            <h3 className="text-sm font-black text-slate-900">Breakdown by Category</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-2 text-[11px] font-bold text-slate-500">Category</th>
                  <th className="py-2 text-[11px] font-bold text-slate-500 text-center">Screens</th>
                  <th className="py-2 text-[11px] font-bold text-slate-500 text-center">Seats</th>
                  <th className="py-2 text-[11px] font-bold text-slate-500 text-right">Exp. Eyeballs</th>
                  <th className="py-2 text-[11px] font-bold text-slate-500 text-right">Actual Cost</th>
                  <th className="py-2 text-[11px] font-bold text-slate-500 text-right">Offered Net Cost</th>
                  <th className="py-2 text-[11px] font-bold text-slate-500 text-right">Estimated CPC</th>
                </tr>
              </thead>
              <tbody>
                {categoryBreakdown.map((row) => (
                  <tr key={row.category} className="border-b border-slate-50 text-[13px]">
                    <td className="py-2.5 font-bold text-slate-800">{row.category}</td>
                    <td className="py-2.5 text-center text-slate-700 font-semibold">{num(row.screensCount)}</td>
                    <td className="py-2.5 text-center text-slate-700 font-semibold">{num(row.seats)}</td>
                    <td className="py-2.5 text-right text-slate-700 font-bold">{num(row.expectedEyeballs)}</td>
                    <td className="py-2.5 text-right text-slate-700 font-bold">{inr(row.actualCost)}</td>
                    <td className="py-2.5 text-right text-emerald-700 font-black">{inr(row.offeredCost)}</td>
                    <td className="py-2.5 text-right text-amber-700 font-bold">₹ {row.estimatedCPC.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Other integrated offers — logged manually, not computed by the plan engine */}
      {hasOtherOffers && (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm mb-6">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Sparkles size={18} className="text-amber-500" />
            <h3 className="text-sm font-black text-slate-900">Other Integrated Offers</h3>
          </div>
          <div className="space-y-5">
            {otherIntegratedOffers?.offScreenValue && (
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600">Off-screen advertising</p>
                <p className="text-sm font-black text-slate-900">{fmtManualValue(otherIntegratedOffers.offScreenValue)}</p>
              </div>
            )}
            {otherIntegratedOffers?.consultancyValue && (
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600">Consultancy — other networks</p>
                <p className="text-sm font-black text-slate-900">{fmtManualValue(otherIntegratedOffers.consultancyValue)}</p>
              </div>
            )}
            {otherIntegratedOffers?.movieAssociations && otherIntegratedOffers.movieAssociations.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-600 mb-2">Movie associations</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="py-2 text-[11px] font-bold text-slate-500">Movie</th>
                        <th className="py-2 text-[11px] font-bold text-slate-500">Release</th>
                        <th className="py-2 text-[11px] font-bold text-slate-500">Starcast</th>
                        <th className="py-2 text-[11px] font-bold text-slate-500">Language</th>
                        <th className="py-2 text-[11px] font-bold text-slate-500">Type</th>
                        <th className="py-2 text-[11px] font-bold text-slate-500 text-right">Est. COA</th>
                        <th className="py-2 text-[11px] font-bold text-slate-500">Opportunities</th>
                      </tr>
                    </thead>
                    <tbody>
                      {otherIntegratedOffers.movieAssociations.map((row) => (
                        <tr key={row.id} className="border-b border-slate-50 text-[12px]">
                          <td className="py-2.5 font-bold text-slate-800 whitespace-nowrap">{row.movie}</td>
                          <td className="py-2.5 text-slate-500 whitespace-nowrap">{fmtDate(row.releaseDate)}</td>
                          <td className="py-2.5 text-slate-500">{row.starcast}</td>
                          <td className="py-2.5 text-slate-500 whitespace-nowrap">{row.language}</td>
                          <td className="py-2.5 text-slate-500 whitespace-nowrap">{row.typeOfAssociation}</td>
                          <td className="py-2.5 text-right font-black text-slate-900 whitespace-nowrap">{row.estimatedCOA ? fmtManualValue(row.estimatedCOA) : '—'}</td>
                          <td className="py-2.5 text-slate-500">{row.opportunities}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Campaign — flows from the disposition captured for this 'Interested' prospect */}
      <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm mb-3">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <Target size={18} className="text-blue-600" />
          <h3 className="text-sm font-black text-slate-900">Campaign Details</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-5">
            <CampaignField label="Type of Pitch" value={pitchType} />
            <CampaignField label="Campaign Objective" value={objective} />
          </div>
          <div className="space-y-5">
            <CampaignField label="Does Brand Have Assets?" value={hasBrandAssets} />
            <CampaignField label="SparQ / Non-SparQ" value={sparqDisplay} />
          </div>
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <MapPin size={12} className="text-slate-400" />
                <p className="text-[11px] font-bold text-slate-500">Target Markets (States)</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {targetStates.map((s) => (
                  <span key={s} className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg border border-slate-100">{s}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Layers size={12} className="text-slate-400" />
                <p className="text-[11px] font-bold text-slate-500">Target Groups</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {targetGroups.map((tg) => (
                  <span key={tg} className="px-3 py-1 bg-violet-50 text-violet-600 text-xs font-bold rounded-lg border border-violet-100">{tg}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Version history — kept as a small footer note, not a card of its own */}
      <div className="flex justify-end items-center gap-1.5 text-slate-400 mb-2">
        <History size={12} />
        <p className="text-[11px] font-semibold">Version 3 · Oct 29, 2023 · Latest</p>
      </div>

      {showModal && <ScreenModal onClose={() => setShowModal(false)} screens={screens} />}
    </div>
  );
};

export default LongTermPitchQuotationDetail;
