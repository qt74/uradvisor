export type Operator = "Ooredoo" | "Vodafone";
export type PlanType = "prepaid" | "postpaid";

export type Promo = {
  type: "percent_off" | "fixed_off" | "bonus_data_gb";
  value: number;
  months: number;
  label: string;
} | null;

export type ZoneId = "qatar" | "gcc" | "europe" | "asia" | "americas" | "africa";

export interface RoamingZone {
  id: ZoneId;
  label: string;
  short: string;
  blurb: string;
}

/** Schematic regions used by the coverage map. Not a geographic projection. */
export const ROAMING_ZONES: RoamingZone[] = [
  {
    id: "qatar",
    label: "Qatar — home network",
    short: "Qatar",
    blurb: "Your day-to-day network inside Qatar, on 4G and 5G.",
  },
  {
    id: "gcc",
    label: "GCC",
    short: "GCC",
    blurb: "Saudi Arabia, UAE, Kuwait, Oman and Bahrain.",
  },
  {
    id: "europe",
    label: "Turkey & Europe",
    short: "Europe",
    blurb: "Turkey, UK, Germany, France, Spain, Italy, Switzerland and more.",
  },
  {
    id: "asia",
    label: "Asia & Oceania",
    short: "Asia",
    blurb: "India, Pakistan, Bangladesh, Philippines, Thailand, Australia and more.",
  },
  {
    id: "americas",
    label: "Americas",
    short: "Americas",
    blurb: "United States, Canada and partner networks across Latin America.",
  },
  {
    id: "africa",
    label: "Africa & rest of world",
    short: "Africa & RoW",
    blurb: "Egypt, South Africa and other partner networks outside the regions above.",
  },
];

export interface Roaming {
  /** Roaming data included in the monthly plan, in GB. */
  includedDataGb: number;
  /** Roaming minutes included in the monthly plan. */
  includedMinutes: number;
  /** Human-readable zone list. */
  zones: string[];
  /** Zones reachable with the plan's own roaming allowance. */
  zoneIds: ZoneId[];
  /** Price of a bolt-on roaming pass, when the plan has no included allowance. */
  dailyPassPrice: number | null;
  note?: string;
}

export interface Overage {
  /** Effective QAR per extra GB (cheapest published add-on, or 0 when the plan keeps going at reduced speed). */
  dataPerGb: number;
  voicePerMinute: number;
  smsEach: number;
}

export interface Plan {
  id: string;
  operator: Operator;
  name: string;
  planType: PlanType;
  priceMonthly: number;
  /** Minimum commitment in months. 1 = rolling / prepaid recharge. */
  contractMonths: number;
  /** null = unlimited */
  dataGb: number | null;
  /** null = unlimited */
  voiceMinutes: number | null;
  /** null = unlimited */
  sms: number | null;
  roaming: Roaming;
  overage: Overage;
  promo: Promo;
  coverageScore: number;
  perks: string[];
  network: string[];
  /** Where the numbers come from. */
  source: string;
  sourceUrl: string;
}

export const CURRENCY = "QAR";
export const REGION = "QA";
export const TAX_RATE = 0;
export const DATASET_VERSION = "2026-09-20.2-live";
export const DATASET_UPDATED = "20 September 2026";

export interface OperatorProfile {
  operator: Operator;
  coverageScore: number;
  coverageBasis: string;
  highlights: string[];
  zoneIds: ZoneId[];
}

/**
 * Coverage scores are derived from the Opensignal Qatar Mobile Network Experience
 * report (November 2025), where Ooredoo took eight national awards and Vodafone four.
 * They are a relative quality indicator, not an operator-published coverage percentage.
 */
export const OPERATOR_PROFILES: Record<Operator, OperatorProfile> = {
  Ooredoo: {
    operator: "Ooredoo",
    coverageScore: 95,
    coverageBasis: "Opensignal Qatar, Nov 2025 — 8 national awards",
    highlights: [
      "Fastest overall and 5G download speeds",
      "Best Consistent Quality and Video Experience",
    ],
    zoneIds: ["qatar", "gcc", "europe", "asia", "americas", "africa"],
  },
  Vodafone: {
    operator: "Vodafone",
    coverageScore: 91,
    coverageBasis: "Opensignal Qatar, Nov 2025 — 4 national awards",
    highlights: [
      "Best Games Experience, overall and on 5G",
      "Strong availability and reliability scores",
    ],
    zoneIds: ["qatar", "gcc", "europe", "asia", "americas", "africa"],
  },
};

export const DATA_SOURCES = [
  {
    label: "Ooredoo postpaid tariff C10-01 (v155, effective 28 Aug 2026)",
    url: "https://www.ooredoo.qa/web/wp-content/uploads/2026/08/C10-01-Postpaid-Mobile-Services-155-1.pdf",
  },
  {
    label: "Ooredoo prepaid (Hala) tariff C11-01 (v193, effective 20 Jul 2026)",
    url: "https://www.ooredoo.qa/web/wp-content/uploads/2026/07/C11-01-Prepaid-Mobile-Services-193.pdf",
  },
  {
    label: "Vodafone Qatar postpaid tariff C01 (v90, 13 Sep 2026)",
    url: "https://www.vodafone.qa/en/about-us/media/document/1551521426929/260913-postpaid-tariff-notification-v1.pdf",
  },
  {
    label: "Vodafone Qatar prepaid tariff C02 (v96, 10 Jun 2026)",
    url: "https://www.vodafone.qa/en/about-us/media/document/1551520856225/260610-tariff-notification-prepaid-v1-.pdf",
  },
  {
    label: "Ooredoo Shahry+ plan page (promotional pricing)",
    url: "https://www.ooredoo.qa/web/en/postpaid-plans/shahry/",
  },
  {
    label: "Opensignal Qatar Mobile Network Experience, Nov 2025",
    url: "https://insights.opensignal.com/reports/2025/11/qatar/mobile-network-experience",
  },
];

const OOREDOO_TARIFF =
  "https://www.ooredoo.qa/web/wp-content/uploads/2026/08/C10-01-Postpaid-Mobile-Services-155-1.pdf";
const HALA_TARIFF =
  "https://www.ooredoo.qa/web/wp-content/uploads/2026/07/C11-01-Prepaid-Mobile-Services-193.pdf";
const VF_TARIFF =
  "https://www.vodafone.qa/en/about-us/media/document/1551521426929/260913-postpaid-tariff-notification-v1.pdf";
const VF_PREPAID_TARIFF =
  "https://www.vodafone.qa/en/about-us/media/document/1551520856225/260610-tariff-notification-prepaid-v1-.pdf";

const OOREDOO_COVERAGE = OPERATOR_PROFILES.Ooredoo.coverageScore;
const VODAFONE_COVERAGE = OPERATOR_PROFILES.Vodafone.coverageScore;

const noRoaming = (note: string): Roaming => ({
  includedDataGb: 0,
  includedMinutes: 0,
  zones: [],
  zoneIds: [],
  dailyPassPrice: null,
  note,
});

export const plans: Plan[] = [
  // ---------------------------------------------------------------- Ooredoo postpaid
  {
    id: "ooredoo-shahry-select",
    operator: "Ooredoo",
    name: "Shahry+ Select",
    planType: "postpaid",
    priceMonthly: 100,
    contractMonths: 3,
    dataGb: 8,
    voiceMinutes: 150,
    sms: 150,
    roaming: noRoaming("No roaming allowance — Ooredoo Passport charges QAR 1 per MB/minute/SMS."),
    overage: { dataPerGb: 7.5, voicePerMinute: 0.5, smsEach: 0.5 },
    promo: null,
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Unlimited data at 128 kbps after allowance",
      "Unlimited WhatsApp data",
      "Build-your-own add-ons",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 2",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-shahry-go",
    operator: "Ooredoo",
    name: "Shahry+ Go",
    planType: "postpaid",
    priceMonthly: 140,
    contractMonths: 3,
    dataGb: 15,
    voiceMinutes: 500,
    sms: 500,
    roaming: noRoaming("No roaming allowance — Ooredoo Passport charges QAR 1 per MB/minute/SMS."),
    overage: { dataPerGb: 7.5, voicePerMinute: 0.5, smsEach: 0.5 },
    promo: { type: "fixed_off", value: 10, months: 4, label: "QAR 10 off for the first 4 months" },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "500 local mins & SMS shared",
      "Up to 300 international minutes",
      "Urban Point included",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 5 + Shahry+ plan page",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-shahry-shahid",
    operator: "Ooredoo",
    name: "Shahry+ Shahid",
    planType: "postpaid",
    priceMonthly: 180,
    contractMonths: 3,
    dataGb: 8,
    voiceMinutes: 150,
    sms: 150,
    roaming: noRoaming("No roaming allowance — Ooredoo Passport charges QAR 1 per MB/minute/SMS."),
    overage: { dataPerGb: 7.5, voicePerMinute: 0.5, smsEach: 0.5 },
    promo: { type: "fixed_off", value: 35, months: 4, label: "QAR 35 off for the first 4 months" },
    coverageScore: OOREDOO_COVERAGE,
    perks: ["Shahid VIP included", "Unlimited Shahid streaming data", "Urban Point included"],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 5 + Shahry+ plan page",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-shahry-super",
    operator: "Ooredoo",
    name: "Shahry+ Super",
    planType: "postpaid",
    priceMonthly: 200,
    contractMonths: 3,
    dataGb: 25,
    voiceMinutes: null,
    sms: null,
    roaming: noRoaming("No roaming allowance — Ooredoo Passport charges QAR 1 per MB/minute/SMS."),
    overage: { dataPerGb: 7.5, voicePerMinute: 0.5, smsEach: 0.5 },
    promo: { type: "fixed_off", value: 40, months: 4, label: "QAR 40 off for the first 4 months" },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Unlimited local mins & SMS",
      "20 GB social media data",
      "One streaming service included",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 5 + Shahry+ plan page",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-shahry-social",
    operator: "Ooredoo",
    name: "Shahry+ Social",
    planType: "postpaid",
    priceMonthly: 250,
    contractMonths: 3,
    dataGb: 40,
    voiceMinutes: null,
    sms: null,
    roaming: noRoaming("No roaming allowance — Ooredoo Passport charges QAR 1 per MB/minute/SMS."),
    overage: { dataPerGb: 7.5, voicePerMinute: 0.5, smsEach: 0.5 },
    promo: { type: "fixed_off", value: 40, months: 4, label: "QAR 40 off for the first 4 months" },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Unlimited local mins & SMS",
      "Unlimited social media data",
      "One streaming service included",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 5 + Shahry+ plan page",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-qatarna-pro",
    operator: "Ooredoo",
    name: "Qatarna+ Pro",
    planType: "postpaid",
    priceMonthly: 365,
    contractMonths: 3,
    dataGb: null,
    voiceMinutes: null,
    sms: null,
    roaming: {
      includedDataGb: 15,
      includedMinutes: 0,
      zones: ["Ooredoo Passport partner networks"],
      zoneIds: ["gcc", "europe", "asia", "americas", "africa"],
      dailyPassPrice: null,
      note: "15 GB roaming data on Ooredoo Passport partner networks. Roaming minutes are not included.",
    },
    overage: { dataPerGb: 0, voicePerMinute: 0, smsEach: 0 },
    promo: null,
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Unlimited local data (125 GB full speed)",
      "Unlimited social media data",
      "2 lifestyle benefits",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 6",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-qatarna-premium",
    operator: "Ooredoo",
    name: "Qatarna+ Premium",
    planType: "postpaid",
    priceMonthly: 525,
    contractMonths: 3,
    dataGb: null,
    voiceMinutes: null,
    sms: null,
    roaming: {
      includedDataGb: 30,
      includedMinutes: 100,
      zones: ["GCC (unlimited)", "Ooredoo Passport partner networks"],
      zoneIds: ["gcc", "europe", "asia", "americas", "africa"],
      dailyPassPrice: null,
      note: "Unlimited calls, SMS and data while roaming in the GCC, plus 30 GB and 100 minutes on Passport networks.",
    },
    overage: { dataPerGb: 0, voicePerMinute: 0, smsEach: 0 },
    promo: null,
    coverageScore: OOREDOO_COVERAGE,
    perks: ["Unlimited local & GCC roaming", "350 GB at full speed", "3 lifestyle benefits"],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 6",
    sourceUrl: OOREDOO_TARIFF,
  },
  {
    id: "ooredoo-qatarna-platinum",
    operator: "Ooredoo",
    name: "Qatarna+ Platinum",
    planType: "postpaid",
    priceMonthly: 925,
    contractMonths: 3,
    dataGb: null,
    voiceMinutes: null,
    sms: null,
    roaming: {
      includedDataGb: 100,
      includedMinutes: 200,
      zones: ["GCC + 31 countries (unlimited)", "Ooredoo Passport partner networks"],
      zoneIds: ["gcc", "europe", "asia", "americas", "africa"],
      dailyPassPrice: null,
      note: "Unlimited calls, SMS and data roaming across the GCC and 31 further countries, plus 100 GB on Passport networks.",
    },
    overage: { dataPerGb: 0, voicePerMinute: 0, smsEach: 0 },
    promo: null,
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Unlimited roaming in 36 countries",
      "1 multi-SIM + Apple Watch eSIM",
      "VIP valet service",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C10-01 v155, table 6",
    sourceUrl: OOREDOO_TARIFF,
  },

  // ---------------------------------------------------------------- Ooredoo prepaid (Hala)
  {
    id: "ooredoo-hala-super-75",
    operator: "Ooredoo",
    name: "Hala Super 75",
    planType: "prepaid",
    priceMonthly: 75,
    contractMonths: 1,
    dataGb: 10,
    voiceMinutes: 300,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.75, smsEach: 0.3 },
    promo: {
      type: "bonus_data_gb",
      value: 1.5,
      months: 12,
      label: "+1.5 GB digital bonus when you recharge in the app",
    },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Endless data at 256 kbps",
      "20 international minutes + country bonus",
      "3 free passes",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C11-01 v193, figure 7 (28-day recharge)",
    sourceUrl: HALA_TARIFF,
  },
  {
    id: "ooredoo-hala-super-100",
    operator: "Ooredoo",
    name: "Hala Super 100",
    planType: "prepaid",
    priceMonthly: 100,
    contractMonths: 1,
    dataGb: 16,
    voiceMinutes: 400,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.75, smsEach: 0.3 },
    promo: {
      type: "bonus_data_gb",
      value: 2.4,
      months: 12,
      label: "+2.4 GB digital bonus when you recharge in the app",
    },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Endless data at 256 kbps",
      "20 international minutes + country bonus",
      "Unused allowance carries over",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C11-01 v193, figure 5 (28-day recharge)",
    sourceUrl: HALA_TARIFF,
  },
  {
    id: "ooredoo-hala-super-125",
    operator: "Ooredoo",
    name: "Hala Super 125",
    planType: "prepaid",
    priceMonthly: 125,
    contractMonths: 1,
    dataGb: 19,
    voiceMinutes: 500,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.75, smsEach: 0.3 },
    promo: {
      type: "bonus_data_gb",
      value: 2.8,
      months: 12,
      label: "+2.8 GB digital bonus when you recharge in the app",
    },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Endless data at 256 kbps",
      "20 international minutes + country bonus",
      "3 free passes",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C11-01 v193, figure 7 (28-day recharge)",
    sourceUrl: HALA_TARIFF,
  },
  {
    id: "ooredoo-hala-super-200",
    operator: "Ooredoo",
    name: "Hala Super 200",
    planType: "prepaid",
    priceMonthly: 200,
    contractMonths: 1,
    dataGb: 32,
    voiceMinutes: 1000,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.75, smsEach: 0.3 },
    promo: {
      type: "bonus_data_gb",
      value: 6.8,
      months: 12,
      label: "+6.8 GB digital bonus when you recharge in the app",
    },
    coverageScore: OOREDOO_COVERAGE,
    perks: [
      "Endless data at 1 Mbps",
      "1,000 local minutes",
      "20 international minutes + country bonus",
    ],
    network: ["4G", "5G"],
    source: "Ooredoo tariff C11-01 v193, figure 5 (28-day recharge)",
    sourceUrl: HALA_TARIFF,
  },

  // ---------------------------------------------------------------- Vodafone postpaid
  {
    id: "vodafone-postpaid-essential",
    operator: "Vodafone",
    name: "Postpaid+ Essential",
    planType: "postpaid",
    priceMonthly: 130,
    contractMonths: 3,
    dataGb: 15,
    voiceMinutes: 500,
    sms: 500,
    roaming: noRoaming(
      "No roaming allowance — add a Passport pack or Roam Like Home before travelling.",
    ),
    overage: { dataPerGb: 10, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: [
      "500 local mins & SMS shared",
      "Up to 300 international minutes",
      "Vodafone MyBook included",
    ],
    network: ["4G", "5G"],
    source: "Vodafone tariff C01 v90, section 4.2",
    sourceUrl: VF_TARIFF,
  },
  {
    id: "vodafone-postpaid-extra",
    operator: "Vodafone",
    name: "Postpaid+ Extra",
    planType: "postpaid",
    priceMonthly: 180,
    contractMonths: 3,
    dataGb: 40,
    voiceMinutes: null,
    sms: null,
    roaming: noRoaming(
      "No roaming allowance — add a Passport pack or Roam Like Home before travelling.",
    ),
    overage: { dataPerGb: 4, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: [
      "Unlimited local mins & SMS",
      "Endless data at 512 kbps",
      "Up to 300 international minutes",
    ],
    network: ["4G", "5G"],
    source: "Vodafone tariff C01 v90, section 4.2",
    sourceUrl: VF_TARIFF,
  },
  {
    id: "vodafone-postpaid-max",
    operator: "Vodafone",
    name: "Postpaid+ Max",
    planType: "postpaid",
    priceMonthly: 230,
    contractMonths: 3,
    dataGb: 60,
    voiceMinutes: null,
    sms: null,
    roaming: noRoaming(
      "No roaming allowance — add a Passport pack or Roam Like Home before travelling.",
    ),
    overage: { dataPerGb: 4, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: [
      "Unlimited local mins & SMS",
      "Endless data at 1 Mbps",
      "Up to 300 international minutes",
    ],
    network: ["4G", "5G"],
    source: "Vodafone tariff C01 v90, section 4.2",
    sourceUrl: VF_TARIFF,
  },
  {
    id: "vodafone-unlimited-plus",
    operator: "Vodafone",
    name: "Unlimited+",
    planType: "postpaid",
    priceMonthly: 300,
    contractMonths: 3,
    dataGb: null,
    voiceMinutes: null,
    sms: null,
    roaming: {
      includedDataGb: 15,
      includedMinutes: 0,
      zones: ["Global roaming data"],
      zoneIds: ["gcc", "europe", "asia", "americas", "africa"],
      dailyPassPrice: null,
      note: "15 GB global roaming data. Roaming minutes are not included, but Call+ is free.",
    },
    overage: { dataPerGb: 2.5, voicePerMinute: 0, smsEach: 0 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: ["Unlimited local data at 10 Mbps", "200 international minutes", "Call+ included"],
    network: ["4G", "5G"],
    source: "Vodafone tariff C01 v90, section 4.1",
    sourceUrl: VF_TARIFF,
  },
  {
    id: "vodafone-unlimited-premium",
    operator: "Vodafone",
    name: "Unlimited+ Premium",
    planType: "postpaid",
    priceMonthly: 450,
    contractMonths: 3,
    dataGb: null,
    voiceMinutes: null,
    sms: null,
    roaming: {
      includedDataGb: 20,
      includedMinutes: 1100,
      zones: ["GCC Roam Like Home (unlimited)", "Global roaming"],
      zoneIds: ["gcc", "europe", "asia", "americas", "africa"],
      dailyPassPrice: null,
      note: "Unlimited GCC Roam Like Home data plus 1,000 GCC minutes, 100 global roaming minutes and 20 GB global data.",
    },
    overage: { dataPerGb: 2.5, voicePerMinute: 0, smsEach: 0 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: ["Unlimited GCC roaming", "300 international minutes", "Valet parking + Vodafone World"],
    network: ["4G", "5G"],
    source: "Vodafone tariff C01 v90, section 4.1",
    sourceUrl: VF_TARIFF,
  },
  {
    id: "vodafone-unlimited-platinum",
    operator: "Vodafone",
    name: "Unlimited+ Platinum",
    planType: "postpaid",
    priceMonthly: 750,
    contractMonths: 3,
    dataGb: null,
    voiceMinutes: null,
    sms: null,
    roaming: {
      includedDataGb: 50,
      includedMinutes: 300,
      zones: ["GCC + 30 countries Roam Like Home", "Global roaming"],
      zoneIds: ["gcc", "europe", "asia", "americas", "africa"],
      dailyPassPrice: null,
      note: "Roam Like Home across the GCC and 30 further countries, plus 50 GB global roaming data and 300 roaming minutes.",
    },
    overage: { dataPerGb: 2.5, voicePerMinute: 0, smsEach: 0 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: [
      "Unlimited calls in Qatar, GCC & 30 countries",
      "400 international minutes",
      "1 free local SIM",
    ],
    network: ["4G", "5G"],
    source: "Vodafone tariff C01 v90, section 4.1",
    sourceUrl: VF_TARIFF,
  },

  // ---------------------------------------------------------------- Vodafone prepaid (Combo+)
  {
    id: "vodafone-combo-75",
    operator: "Vodafone",
    name: "Combo+ 75",
    planType: "prepaid",
    priceMonthly: 75,
    contractMonths: 1,
    dataGb: 10,
    voiceMinutes: 300,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: ["Endless data at 256 kbps", "20 international minutes + bonus", "3 free passes"],
    network: ["4G", "5G"],
    source: "Vodafone prepaid tariff C02 v96, section 4.4 (28-day recharge)",
    sourceUrl: VF_PREPAID_TARIFF,
  },
  {
    id: "vodafone-combo-100",
    operator: "Vodafone",
    name: "Combo+ 100",
    planType: "prepaid",
    priceMonthly: 100,
    contractMonths: 1,
    dataGb: 16,
    voiceMinutes: 400,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: [
      "Endless data at 256 kbps",
      "20 international minutes + bonus",
      "Vodafone MyBook included",
    ],
    network: ["4G", "5G"],
    source: "Vodafone prepaid tariff C02 v96, section 4.4 (28-day recharge)",
    sourceUrl: VF_PREPAID_TARIFF,
  },
  {
    id: "vodafone-combo-150",
    operator: "Vodafone",
    name: "Combo+ 150",
    planType: "prepaid",
    priceMonthly: 150,
    contractMonths: 1,
    dataGb: 24,
    voiceMinutes: 750,
    sms: 0,
    roaming: noRoaming("No roaming allowance on this recharge."),
    overage: { dataPerGb: 0, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: ["Endless data at 512 kbps", "750 local minutes", "3 free passes"],
    network: ["4G", "5G"],
    source: "Vodafone prepaid tariff C02 v96, section 4.4 (28-day recharge)",
    sourceUrl: VF_PREPAID_TARIFF,
  },
  {
    id: "vodafone-combo-250",
    operator: "Vodafone",
    name: "Combo+ 250",
    planType: "prepaid",
    priceMonthly: 250,
    contractMonths: 1,
    dataGb: 30,
    voiceMinutes: 1000,
    sms: 0,
    roaming: {
      includedDataGb: 1,
      includedMinutes: 0,
      zones: ["Vodafone Passport countries"],
      zoneIds: ["gcc", "europe", "asia"],
      dailyPassPrice: null,
      note: "1 GB roaming data usable in Vodafone Passport countries, valid for 180 days.",
    },
    overage: { dataPerGb: 0, voicePerMinute: 0.35, smsEach: 0.3 },
    promo: null,
    coverageScore: VODAFONE_COVERAGE,
    perks: ["180-day validity", "60 international minutes", "1 GB roaming data"],
    network: ["4G", "5G"],
    source: "Vodafone prepaid tariff C02 v96, section 4.4 (180-day recharge)",
    sourceUrl: VF_PREPAID_TARIFF,
  },
];
