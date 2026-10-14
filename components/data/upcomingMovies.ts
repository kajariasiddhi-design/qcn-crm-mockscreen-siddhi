// Upcoming movie data sourced from cinemaip.ai/upcoming (Sept 2026 release window).
// Shared by both AM's and RSM's Marketing & Enablement pages so the two identical
// "Movie Insights" views stay on one dataset instead of two hand-kept copies.

export interface RelevantClient {
  name: string;
  reason: string;
}

export interface CastMember {
  name: string;
  character?: string;
}

export interface CrewMember {
  name: string;
  role: string;
}

export interface SocialBuzz {
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  totalMentions: string;
  totalEngagement: string;
  uniqueAuthors: string;
  avgEngagement: string;
  asOf: string;
}

export interface UpcomingMovie {
  id: string;
  title: string;
  certification: string;
  certificationNote: string;
  releaseDate: string;
  genres: string[];
  languages: string[];
  region: string;
  synopsis: string;
  director?: string;
  producers?: string;
  writtenBy?: string;
  music?: string;
  runtime?: string;
  cast: CastMember[];
  crew: CrewMember[];
  social?: SocialBuzz;
  relevantClients: RelevantClient[];
}

export const UPCOMING_MOVIES: UpcomingMovie[] = [
  {
    id: 'mirzapur-the-movie',
    title: 'Mirzapur: The Movie',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '4 Sept 2026',
    genres: ['Action', 'Crime', 'Thriller'],
    languages: ['Hindi', 'Telugu'],
    region: 'National',
    synopsis: 'The big-screen finale of the Mirzapur saga, bringing the fight for the throne of purvanchal to a head as old rivalries between the Tripathi and Pandit families reach their conclusion.',
    director: 'Gurmmeet Singh',
    producers: 'Ritesh Sidhwani, Farhan Akhtar',
    writtenBy: 'Puneet Krishna',
    runtime: 'N/A',
    cast: [
      { name: 'Pankaj Tripathi', character: 'Akhandanand Tripathi' },
      { name: 'Ali Fazal', character: 'Guddu Pandit' },
      { name: 'Divyendu Sharma', character: 'Munna Tripathi' },
      { name: 'Rasika Dugal', character: 'Beena Tripathi' },
      { name: 'Shriya Pilgaonkar', character: 'Sweety Gupta' },
      { name: 'Shweta Tripathi', character: "Gajgamini 'Golu' Gupta" },
      { name: 'Ravi Kishan' },
      { name: 'Jitendra Kumar' },
      { name: 'Abhishek Banerjee', character: 'Compounder' },
    ],
    crew: [
      { name: 'Gurmmeet Singh', role: 'Director' },
      { name: 'Ritesh Sidhwani', role: 'Producer' },
      { name: 'Farhan Akhtar', role: 'Producer' },
      { name: 'Puneet Krishna', role: 'Writer' },
    ],
    social: { positivePct: -8, neutralPct: 65, negativePct: 43, totalMentions: '13.7K', totalEngagement: '388.2K', uniqueAuthors: '7.5K', avgEngagement: '28.3x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Reliance Retail', reason: 'Matches Region: National & Genre: Crime/Thriller mass appeal' },
      { name: 'Maruti Suzuki', reason: 'Matches Star Cast: Pankaj Tripathi, Ali Fazal (Pan-India recall)' },
      { name: 'Zomato Ltd', reason: 'Matches TG: Youth-heavy & OTT-crossover audience' },
    ],
  },
  {
    id: 'mandaadi',
    title: 'Mandaadi',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '10 Sept 2026',
    genres: ['Action', 'Drama', 'Sports'],
    languages: ['Tamil', 'Telugu'],
    region: 'South',
    synopsis: "The story follows a fierce battle between Kaali's and Saattaappuli's teams as they compete in a traditional sailboat race held in South India.",
    director: 'Pugazhendhi Mathimaran',
    producers: 'Elred Kumar',
    runtime: 'N/A',
    music: 'G. V. Prakash Kumar',
    cast: [
      { name: 'Soori' },
      { name: 'Suhas' },
      { name: 'Mahima Nambiar' },
      { name: 'Sathyaraj' },
      { name: 'Ravindra Vijay' },
      { name: 'Sachana Namidass' },
      { name: 'Achyuth Kumar' },
    ],
    crew: [
      { name: 'Pugazhendhi Mathimaran', role: 'Director' },
      { name: 'Elred Kumar', role: 'Director, Producer' },
      { name: 'Vetrimaaran', role: 'Director' },
      { name: 'G. V. Prakash Kumar', role: 'Music' },
      { name: 'S. R. Kathiir', role: 'Cinematographer' },
      { name: 'Pradeep E. Ragav', role: 'Editor' },
      { name: 'Peter Hein', role: 'Action Director' },
    ],
    social: { positivePct: 97, neutralPct: 2, negativePct: 1, totalMentions: '8.9K', totalEngagement: '413.0K', uniqueAuthors: '3.8K', avgEngagement: '46.4x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Fastrack', reason: 'Matches Genre: Sports & TG: Youth-heavy' },
      { name: 'Titan Company', reason: 'Matches Region: South' },
      { name: 'Amazon Prime', reason: 'Matches Region: South & Genre: Action' },
    ],
  },
  {
    id: 'mahaprabhu-jagannath',
    title: 'Mahaprabhu Jagannath',
    certification: 'U',
    certificationNote: 'Suitable for All ages',
    releaseDate: '4 Sept 2026',
    genres: ['Animation', 'Family', 'Mythological'],
    languages: ['Hindi', 'Odia', 'Telugu'],
    region: 'National',
    synopsis: 'In Kaliyug, the powerful asura Aham traps devotees and divine beings inside a mysterious mercury world, believing no force can defeat him. To rescue them, Mahaprabhu Jagannath, along with Balaram and Garud, journeys across realms and confronts Aham with wisdom instead of destruction.',
    director: 'Shripad Warkhedkar',
    producers: 'Durga Prasad Dalai',
    writtenBy: 'Pallavi Sharma P',
    runtime: '1 hr 44 min',
    music: 'Arijit Shrivastava',
    cast: [
      { name: 'Prachi Save Saathi', character: 'Jagan' },
      { name: 'Sonal Kaushal', character: 'Balram' },
      { name: 'Aadityaraj Sharma', character: 'Ahamasur' },
      { name: 'Chandrasekhar Sahoo', character: 'Animation director' },
      { name: 'Rajib Lochan Sethy', character: 'Animation director' },
    ],
    crew: [
      { name: 'Shripad Warkhedkar', role: 'Director' },
      { name: 'Durga Prasad Dalai', role: 'Producer' },
      { name: 'Pallavi Sharma P', role: 'Writer' },
      { name: 'Arijit Shrivastava', role: 'Musician' },
    ],
    social: { positivePct: 0, neutralPct: 60, negativePct: 40, totalMentions: '10', totalEngagement: '20', uniqueAuthors: '6', avgEngagement: '2.0x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Nestle India', reason: 'Matches Genre: Family & TG: Kids/Family' },
      { name: 'Sonata', reason: 'Matches Region: National & mass family appeal' },
    ],
  },
  {
    id: 'im-game',
    title: 'I`m Game',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '3 Sept 2026',
    genres: ['Fantasy', 'Thriller'],
    languages: ['Malayalam', 'Hindi', 'Tamil', 'Telugu'],
    region: 'Pan-India',
    synopsis: 'A fearless gambler who trusts luck more than life gets caught in a series of crazy and unexpected events that turn his world upside down. What follows is a thrilling ride filled with fun, surprises, action, and unforgettable moments.',
    director: 'Nahas Hidhayath',
    producers: 'Jom Varghese, Dulquer Salmaan',
    writtenBy: 'Ismail Aboobacker, Sajeer Baba, Bilal Moidu',
    runtime: 'N/A',
    music: 'Jakes Bejoy',
    cast: [
      { name: 'Dulquer Salmaan' },
      { name: 'Kayadu Lohar' },
      { name: 'Antony Varghese', character: 'Pepe' },
      { name: 'Samyuktha Viswanathan' },
      { name: 'Mysskin' },
    ],
    crew: [
      { name: 'Nahas Hidhayath', role: 'Director' },
      { name: 'Jom Varghese', role: 'Producer' },
      { name: 'Dulquer Salmaan', role: 'Producer' },
      { name: 'Jakes Bejoy', role: 'Composer, Music' },
    ],
    social: { positivePct: 90, neutralPct: 6, negativePct: 4, totalMentions: '28.5K', totalEngagement: '283.8K', uniqueAuthors: '5.1K', avgEngagement: '9.9x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'PepsiCo India', reason: 'Matches Star Cast: Dulquer Salmaan (Pan-India)' },
      { name: 'Samsung India', reason: 'Matches TG: Youth-heavy & Genre: Thriller' },
    ],
  },
  {
    id: 'sardar-2',
    title: 'Sardar 2',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '10 Sept 2026',
    genres: ['Action', 'Thriller'],
    languages: ['Tamil', 'Telugu', 'Hindi'],
    region: 'Pan-India',
    synopsis: '"Sardar 2" is a sequel to the 2022 Tamil movie "Sardar", directed by P.S. Mithran and featuring Karthi in the lead role.',
    director: 'P. S. Mithran',
    producers: 'S. Lakshman Kumar',
    runtime: 'N/A',
    music: 'Sam C.S.',
    cast: [
      { name: 'Karthi' },
      { name: 'Malavika Mohanan' },
      { name: 'S. J. Suryah' },
      { name: 'Ashika Ranganath' },
      { name: 'Yogi Babu' },
      { name: 'Rajisha Vijayan' },
    ],
    crew: [
      { name: 'P. S. Mithran', role: 'Director' },
      { name: 'S. Lakshman Kumar', role: 'Producer' },
      { name: 'Sam C.S.', role: 'Music' },
    ],
    social: { positivePct: 91, neutralPct: 5, negativePct: 4, totalMentions: '23.5K', totalEngagement: '330.8K', uniqueAuthors: '7.1K', avgEngagement: '14.1x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Maruti Suzuki', reason: 'Matches Genre: Action & South/National crossover' },
      { name: 'ICICI Bank', reason: 'Matches Region: National' },
    ],
  },
  {
    id: 'the-magic-faraway-tree',
    title: 'The Magic Faraway Tree',
    certification: 'UA 7+',
    certificationNote: 'Suitable for 7+',
    releaseDate: '4 Sept 2026',
    genres: ['Adventure', 'Family', 'Fantasy'],
    languages: ['English'],
    region: 'National (English)',
    synopsis: 'A modern family relocates to the countryside, where the children discover a magical tree with eccentric residents. They\'re transported to fantastical lands, rekindling their family bond through adventures.',
    director: 'Ben Gregor',
    runtime: '1 hr 50 min',
    cast: [
      { name: 'Andrew Garfield' },
      { name: 'Rebecca Ferguson' },
      { name: 'Nonso Anozie' },
    ],
    crew: [
      { name: 'Ben Gregor', role: 'Director' },
    ],
    social: { positivePct: 93, neutralPct: 4, negativePct: 3, totalMentions: '365', totalEngagement: '1.9K', uniqueAuthors: '192', avgEngagement: '5.2x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Nestle India', reason: 'Matches Genre: Family & TG: Kids' },
      { name: 'Nykaa', reason: 'Matches TG: Youth/Family urban English-speaking audience' },
    ],
  },
  {
    id: 'dharmasthala-niyojakavargam',
    title: 'Dharmasthala Niyojakavargam',
    certification: 'UA16+',
    certificationNote: 'Suitable for 16+',
    releaseDate: '4 Sept 2026',
    genres: ['Action', 'Drama', 'Political'],
    languages: ['Telugu'],
    region: 'South',
    synopsis: "Eeswaraiah, a humble tea-stall owner, loses his son Bhadri, a bright and principled student murdered for standing up against a campus drug nexus protected by a seven-time MLA. Urged not to let his son's fight go in vain, Eeswaraiah enters the political battlefield, choosing democracy over despair in his fight for justice.",
    director: 'Jai Jnana Prabha Thota',
    producers: 'Merum Bhaskar',
    runtime: 'N/A',
    music: 'Mahavir Yallandar Rao',
    cast: [
      { name: 'Suman', character: 'Eeswaraiah' },
      { name: 'Saikumar Pudipeddi', character: 'Bhairaj' },
      { name: 'Rayancha Kokkura', character: 'Vaishnavi' },
      { name: 'Vithika Sheru', character: 'Arundhati' },
      { name: 'Rajiv Kanakala', character: 'Vasudev' },
      { name: 'Kasthuri Shankar', character: 'Kasthuri' },
      { name: 'Shivakumar Ramachandravarapu', character: 'Vishwa' },
    ],
    crew: [
      { name: 'Jai Jnana Prabha Thota', role: 'Director' },
      { name: 'Merum Bhaskar', role: 'Producer' },
      { name: 'Mahavir Yallandar Rao', role: 'Musician' },
    ],
    social: { positivePct: 75, neutralPct: 15, negativePct: 10, totalMentions: '590', totalEngagement: '2.8K', uniqueAuthors: '282', avgEngagement: '4.8x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Titan Company', reason: 'Matches Region: South' },
      { name: 'Tata Motors', reason: 'Matches Genre: Action/Drama mass appeal' },
    ],
  },
  {
    id: 'immortal',
    title: 'Immortal',
    certification: 'UA16+',
    certificationNote: 'Suitable for 16+',
    releaseDate: '4 Sept 2026',
    genres: ['Fantasy', 'Horror', 'Thriller'],
    languages: ['Tamil'],
    region: 'South',
    synopsis: "A bachelor happily moves in as a tenant in a young woman's apartment, but soon strange and frightening events begin to unfold, turning his new home into a nightmare and forcing him to find a way to escape.",
    director: 'Mariyappan Chinna',
    producers: 'Arunkumar Dhanasekaran',
    runtime: '2 hr 11 min',
    music: 'G. V. Prakash Kumar',
    cast: [
      { name: 'G. V. Prakash Kumar' },
      { name: 'Kayadu Lohar' },
      { name: 'T. M. Karthik Srinivasan' },
      { name: 'Lollu Sabha Maaran' },
      { name: 'Adithya Kathir' },
    ],
    crew: [
      { name: 'Mariyappan Chinna', role: 'Director' },
      { name: 'Arunkumar Dhanasekaran', role: 'Producer' },
      { name: 'G. V. Prakash Kumar', role: 'Music' },
    ],
    social: { positivePct: 98, neutralPct: 1, negativePct: 1, totalMentions: '2.2K', totalEngagement: '14.5K', uniqueAuthors: '1.1K', avgEngagement: '6.6x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Zomato Ltd', reason: 'Matches TG: Youth-heavy & Genre: Horror/Thriller' },
      { name: 'Fastrack', reason: 'Matches Region: South & TG: Youth-heavy' },
    ],
  },
  {
    id: 'demonte-colony-3',
    title: 'Demonte Colony 3',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '10 Sept 2026',
    genres: ['Horror', 'Thriller'],
    languages: ['Tamil'],
    region: 'South',
    synopsis: 'Srini and Debbie set out to find a missing librarian, but their search soon leads them into a dark and mysterious world. As they uncover hidden secrets, they find themselves unraveling a sinister mystery far more dangerous than they imagined.',
    director: 'R. Ajay Gnanamuthu',
    producers: 'Sudhan Sundaram',
    runtime: 'N/A',
    music: 'Sam C S',
    cast: [
      { name: 'Arulnithi Tamilarasu' },
      { name: 'Priya Bhavani Shankar' },
      { name: 'Guru Somasundaram' },
      { name: 'Meenakshi Govindarajan' },
      { name: 'Miya George' },
    ],
    crew: [
      { name: 'R. Ajay Gnanamuthu', role: 'Director' },
      { name: 'Sudhan Sundaram', role: 'Producer' },
      { name: 'Sam C S', role: 'Music' },
    ],
    social: { positivePct: 0, neutralPct: 60, negativePct: 40, totalMentions: '160', totalEngagement: '825', uniqueAuthors: '90', avgEngagement: '5.2x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Amazon Prime', reason: 'Matches Genre: Horror franchise & Region: South' },
      { name: 'Fastrack', reason: 'Matches TG: Youth-heavy' },
    ],
  },
  {
    id: 'jeevan-bheema-yojana',
    title: 'Jeevan Bheema Yojana',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '4 Sept 2026',
    genres: ['Comedy', 'Crime', 'Thriller'],
    languages: ['Hindi'],
    region: 'North/National',
    synopsis: 'The plot centers on Jeevan and Yojna, a couple drowning in debt who hatch an insurance scheme after crossing paths with Bheema, a stranger who bears a striking resemblance to Jeevan — but things spiral out of control when he turns out to be tangled up in a diamond smuggling racket.',
    director: 'Abhishek Dogra',
    runtime: 'N/A',
    cast: [
      { name: 'Arshad Warsi' },
      { name: 'Sanjeeda Shaikh' },
      { name: 'Vijay Raaz' },
    ],
    crew: [
      { name: 'Abhishek Dogra', role: 'Director' },
    ],
    social: { positivePct: 0, neutralPct: 60, negativePct: 40, totalMentions: '85', totalEngagement: '40', uniqueAuthors: '45', avgEngagement: '0.5x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'ICICI Bank', reason: 'Category tie-in: insurance-themed plot' },
      { name: 'Reliance Retail', reason: 'Matches Region: National' },
    ],
  },
  {
    id: 'onslaught',
    title: 'Onslaught',
    certification: 'UA',
    certificationNote: 'Suitable for 7+ with parental guidance',
    releaseDate: '4 Sept 2026',
    genres: ['Action', 'Thriller'],
    languages: ['English'],
    region: 'National (English)',
    synopsis: 'When a rogue squad of genetically engineered super soldiers break loose in the desert, a badass Army sniper must unleash hell to protect her young daughter.',
    director: 'Adam Wingard',
    runtime: 'N/A',
    cast: [
      { name: 'Adria Arjona' },
      { name: 'Rebecca Hall' },
      { name: 'Reginald VelJohnson' },
      { name: 'Michael Biehn' },
      { name: 'Dan Stevens' },
    ],
    crew: [
      { name: 'Adam Wingard', role: 'Director' },
    ],
    social: { positivePct: 40, neutralPct: 36, negativePct: 24, totalMentions: '21.4K', totalEngagement: '1.42M', uniqueAuthors: '8.6K', avgEngagement: '66.4x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Samsung India', reason: 'Matches TG: Youth-heavy, English-speaking audience' },
      { name: 'Maruti Suzuki', reason: 'Matches Genre: Action' },
    ],
  },
  {
    id: '7-star-boys',
    title: '7 Star Boys',
    certification: 'U',
    certificationNote: 'Suitable for All ages',
    releaseDate: '4 Sept 2026',
    genres: ['Drama', 'Sports'],
    languages: ['Tamil'],
    region: 'South',
    synopsis: 'A group of football-loving boys finds a place to play after joining hands with the hero to clean up an unused ground. When a local tournament is announced, Indian football star I. M. Vijayan arrives to train them.',
    director: 'Nikhil Premraj',
    runtime: '2 hr 5 min',
    music: 'Jakes Bejoy',
    cast: [
      { name: 'Antony Varghese' },
      { name: 'Balu Varghese' },
      { name: 'IM Vijayan' },
      { name: 'Jumana Abdu Rahman' },
      { name: 'T. G. Ravi' },
      { name: 'Nishanth Sagar' },
    ],
    crew: [
      { name: 'Nikhil Premraj', role: 'Director' },
      { name: 'Jakes Bejoy', role: 'Musician' },
    ],
    relevantClients: [
      { name: 'Fastrack', reason: 'Matches Genre: Sports & TG: Youth-heavy' },
      { name: 'Titan Company', reason: 'Matches Region: South' },
    ],
  },
  {
    id: 'winkle-twinkle',
    title: 'Winkle Twinkle',
    certification: 'UA16+',
    certificationNote: 'Suitable for 16+',
    releaseDate: '4 Sept 2026',
    genres: ['Drama', 'Fantasy', 'Political'],
    languages: ['Bengali'],
    region: 'East',
    synopsis: 'An idealistic political activist returns to a world that has changed beyond recognition, forcing him to confront the clash between his long-held beliefs and modern realities. Torn between family, ideology, and his own sense of identity, he embarks on a deeply personal journey of self-discovery and change.',
    director: 'Srijit Mukherji',
    producers: 'Firdausul Hasan, Moni Shankar Bose',
    writtenBy: 'Bratya Basu',
    runtime: '2 hr 3 min',
    cast: [
      { name: 'Ritwick Chakraborty' },
      { name: 'Parambrata Chatterjee' },
      { name: 'Rajatava Dutta' },
      { name: 'Sohini Sarkar' },
      { name: 'Angana Roy AR' },
      { name: 'Bratya Basu' },
    ],
    crew: [
      { name: 'Srijit Mukherji', role: 'Director' },
      { name: 'Bratya Basu', role: 'Writer' },
    ],
    social: { positivePct: 0, neutralPct: 60, negativePct: 40, totalMentions: '30', totalEngagement: '105', uniqueAuthors: '12', avgEngagement: '3.5x', asOf: '2 Sept 2026' },
    relevantClients: [
      { name: 'Sonata', reason: 'Matches Region: East & mass appeal' },
      { name: 'Nykaa', reason: 'Matches TG: Urban audience' },
    ],
  },
];
