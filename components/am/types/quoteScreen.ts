// Real screen-list shape, matching the Long Term Pitch sample format
// (State, Theatre Code, City/Town, District, Theatre Type, Chain Name, Theatre Name,
//  Screen, Location, Pin Code, No. of Seats, Theater Rating, Category, Rate/10s/wk, Google URL)
export interface QuoteScreen {
  id: string;
  state: string;
  theatreCode: string;
  city: string;
  district: string;
  theatreType: 'Multiplex' | 'Single Screen';
  chainName: string;
  theatreName: string;
  screenNumber: number;
  location: string;
  pincode: string;
  seats: number;
  rating: string;
  category: string;
  ratePer10SecWeek: number;
  googleUrl: string;
}
