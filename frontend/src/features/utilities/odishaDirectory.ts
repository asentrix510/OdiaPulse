import type { BilingualText, GovernmentSchemeItem } from "../../types/api.ts";

export type HelplineCategory = "emergency" | "health" | "safety" | "utility" | "citizen";

export interface DirectoryHelplineItem {
  number: string;
  name: BilingualText;
  description: BilingualText;
  category: HelplineCategory;
  featured?: boolean;
}

export const SCHEME_CATEGORY_ORDER = [
  "women_welfare",
  "agriculture",
  "health",
  "education",
  "social_security",
  "housing_livelihood",
] as const;

export const SCHEME_CATEGORY_LABELS: Record<string, BilingualText> = {
  women_welfare: { en: "Women & Child", od: "ମହିଳା ଓ ଶିଶୁ" },
  agriculture: { en: "Agriculture", od: "କୃଷି ଓ ଚାଷୀ" },
  health: { en: "Health", od: "ସ୍ୱାସ୍ଥ୍ୟ" },
  education: { en: "Education & Youth", od: "ଶିକ୍ଷା ଓ ଯୁବ" },
  social_security: { en: "Pensions & Security", od: "ଭତ୍ତା ଓ ସୁରକ୍ଷା" },
  housing_livelihood: { en: "Housing & Livelihood", od: "ଆବାସ ଓ ଜୀବିକା" },
};

export const HELPLINE_CATEGORY_LABELS: Record<HelplineCategory, BilingualText> = {
  emergency: { en: "Emergency", od: "ଜରୁରୀକାଳୀନ" },
  health: { en: "Health", od: "ସ୍ୱାସ୍ଥ୍ୟ" },
  safety: { en: "Safety", od: "ସୁରକ୍ଷା" },
  utility: { en: "Utilities & Agri", od: "ସେବା ଓ କୃଷି" },
  citizen: { en: "Citizen Services", od: "ନାଗରିକ ସେବା" },
};

/**
 * Verified public toll-free & short-code numbers across Odisha and India.
 * Only the 4 highest-priority emergency numbers carry `featured: true` for large cards.
 */
export const ODISHA_HELPLINE_DIRECTORY: DirectoryHelplineItem[] = [
  // --- Top 4 Critical Emergency Numbers (Big Cards) ---
  {
    number: "112",
    name: { en: "Universal Emergency (ERSS)", od: "ସାର୍ବଜନୀନ ଜରୁରୀକାଳୀନ ସେବା" },
    description: {
      en: "Single 24x7 number across Odisha for police, fire, rescue, and medical emergencies.",
      od: "ପୋଲିସ, ଅଗ୍ନିଶମ, ଉଦ୍ଧାର ଓ ଚିକିତ୍ସା ସହାୟତା ପାଇଁ ସାରା ଓଡ଼ିଶାରେ ୨୪ ଘଣ୍ଟିଆ ଏକକ ନମ୍ବର।",
    },
    category: "emergency",
    featured: true,
  },
  {
    number: "108",
    name: { en: "Emergency Ambulance", od: "ଜରୁରୀକାଳୀନ ଆମ୍ବୁଲାନ୍ସ" },
    description: {
      en: "Free 24x7 ambulance dispatch for accidents, trauma, and critical medical care.",
      od: "ଦୁର୍ଘଟଣା ଓ ଗୁରୁତର ଚିକିତ୍ସା ପାଇଁ ୨୪ ଘଣ୍ଟିଆ ଦେୟମୁକ୍ତ ଆମ୍ବୁଲାନ୍ସ ସେବା।",
    },
    category: "health",
    featured: true,
  },
  {
    number: "1070 / 1077",
    name: { en: "OSDMA Disaster Control", od: "ଓଡ଼ିଶା ବିପର୍ଯ୍ୟୟ ନିୟନ୍ତ୍ରଣ କକ୍ଷ" },
    description: {
      en: "State (1070) and district (1077) helpline for cyclones, floods, and relief updates.",
      od: "ବାତ୍ୟା, ବନ୍ୟା ଓ ରିଲିଫ ସୂଚନା ପାଇଁ ରାଜ୍ୟ (୧୦୭୦) ଓ ଜିଲ୍ଲା (୧୦୭୭) ନିୟନ୍ତ୍ରଣ କକ୍ଷ।",
    },
    category: "emergency",
    featured: true,
  },
  {
    number: "181",
    name: { en: "Women Helpline Odisha", od: "ମହିଳା ହେଲ୍ପଲାଇନ ଓଡ଼ିଶା" },
    description: {
      en: "24x7 immediate assistance, rescue, and counselling support for women in distress.",
      od: "ଅସୁବିଧାରେ ଥିବା ମହିଳାଙ୍କ ପାଇଁ ୨୪ ଘଣ୍ଟିଆ ତୁରନ୍ତ ସହାୟତା ଓ ପରାମର୍ଶ।",
    },
    category: "safety",
    featured: true,
  },

  // --- Secondary Important Public Numbers (Compact Directory Rows) ---
  {
    number: "100",
    name: { en: "Police Control Room", od: "ପୋଲିସ ନିୟନ୍ତ୍ରଣ କକ୍ଷ" },
    description: { en: "Direct police response and law-and-order assistance.", od: "ତୁରନ୍ତ ପୋଲିସ ସହାୟତା ଓ ସୁରକ୍ଷା ପାଇଁ।" },
    category: "emergency",
  },
  {
    number: "101",
    name: { en: "Fire & Rescue Service", od: "ଅଗ୍ନିଶମ ଓ ଉଦ୍ଧାର ସେବା" },
    description: { en: "Report fires, chemical leaks, and urgent rescue calls.", od: "ଅଗ୍ନିକାଣ୍ଡ ଓ ଜରୁରୀ ଉଦ୍ଧାର କାର୍ଯ୍ୟ ପାଇଁ।" },
    category: "emergency",
  },
  {
    number: "102",
    name: { en: "Janani Ambulance", od: "ଜନନୀ ଆମ୍ବୁଲାନ୍ସ (ମାତୃ ଓ ଶିଶୁ)" },
    description: { en: "Free transport for pregnant mothers and newborn infants.", od: "ଗର୍ଭବତୀ ମହିଳା ଓ ନବଜାତ ଶିଶୁଙ୍କ ପାଇଁ ଦେୟମୁକ୍ତ ଯାନବାହାନ।" },
    category: "health",
  },
  {
    number: "104",
    name: { en: "Odisha Health Advisory (NHM)", od: "ଓଡ଼ିଶା ସ୍ୱାସ୍ଥ୍ୟ ପରାମର୍ଶ" },
    description: { en: "Medical advice, health scheme guidance, and grievance line.", od: "ଡାକ୍ତରୀ ପରାମର୍ଶ ଓ ସ୍ୱାସ୍ଥ୍ୟ ଯୋଜନା ସୂଚନା।" },
    category: "health",
  },
  {
    number: "14416",
    name: { en: "Tele-MANAS Mental Health", od: "ଟେଲି-ମାନସ ମାନସିକ ସ୍ୱାସ୍ଥ୍ୟ" },
    description: { en: "Confidential 24x7 mental health counselling.", od: "୨୪ ଘଣ୍ଟିଆ ଗୋପନୀୟ ମାନସିକ ସ୍ୱାସ୍ଥ୍ୟ ପରାମର୍ଶ।" },
    category: "health",
  },
  {
    number: "1097",
    name: { en: "HIV / AIDS Information Line", od: "ଏଚ୍ଆଇଭି / ଏଡ୍ସ ସୂଚନା ସେବା" },
    description: { en: "Toll-free awareness and counselling support.", od: "ଦେୟମୁକ୍ତ ସଚେତନତା ଓ ପରାମର୍ଶ ସେବା।" },
    category: "health",
  },
  {
    number: "1098",
    name: { en: "Childline India", od: "ଚାଇଲ୍ଡଲାଇନ ଶିଶୁ ସୁରକ୍ଷା" },
    description: { en: "24x7 protection and rescue for children in need.", od: "ଅସହାୟ ଶିଶୁଙ୍କ ସୁରକ୍ଷା ଓ ଉଦ୍ଧାର ପାଇଁ ୨୪ ଘଣ୍ଟିଆ ସେବା।" },
    category: "safety",
  },
  {
    number: "1091",
    name: { en: "Women Distress (Police)", od: "ମହିଳା ସୁରକ୍ଷା (ପୋଲିସ)" },
    description: { en: "Police desk dedicated to women's safety complaints.", od: "ମହିଳାଙ୍କ ସୁରକ୍ଷା ଅଭିଯୋଗ ପାଇଁ ପୋଲିସ ସେବା।" },
    category: "safety",
  },
  {
    number: "1930",
    name: { en: "Cyber Crime Helpline", od: "ସାଇବର ଅପରାଧ ହେଲ୍ପଲାଇନ" },
    description: { en: "Report online financial fraud and UPI scams quickly.", od: "ଅନଲାଇନ୍ ଠକେଇ ଓ ସାଇବର ଅପରାଧ ତୁରନ୍ତ ଜଣାନ୍ତୁ।" },
    category: "safety",
  },
  {
    number: "14567",
    name: { en: "Elder Line (Senior Citizens)", od: "ବରିଷ୍ଠ ନାଗରିକ ସହାୟତା" },
    description: { en: "Support, legal guidance, and pension info for elders.", od: "ବରିଷ୍ଠ ନାଗରିକଙ୍କ ପାଇଁ ସହାୟତା ଓ ପରାମର୍ଶ।" },
    category: "safety",
  },
  {
    number: "1912",
    name: { en: "Electricity Outage & Billing", od: "ବିଦ୍ୟୁତ୍ ସେବା ଓ ଅଭିଯୋଗ" },
    description: { en: "TPCODL, TPWODL, TPSODL & TPNODL centralized helpline.", od: "ସାରା ଓଡ଼ିଶାର ବିଦ୍ୟୁତ୍ ବିଭ୍ରାଟ ଓ ବିଲ୍ ଅଭିଯୋଗ ପାଇଁ।" },
    category: "utility",
  },
  {
    number: "155333",
    name: { en: "Krushi Samruddhi / Ama Krushi", od: "କୃଷି ସମୃଦ୍ଧି / ଆମ କୃଷି" },
    description: { en: "Odisha agriculture advisory and crop care guidance.", od: "ଓଡ଼ିଶାର ଚାଷୀଙ୍କ ପାଇଁ କୃଷି ପରାମର୍ଶ ସେବା।" },
    category: "utility",
  },
  {
    number: "1800-180-1551",
    name: { en: "Kisan Call Centre", od: "କିଷାନ କଲ୍ ସେଣ୍ଟର" },
    description: { en: "National toll-free farming helpline in Odia and English.", od: "ଓଡ଼ିଆ ଓ ଇଂରାଜୀରେ ଚାଷୀଙ୍କ ପାଇଁ ଦେୟମୁକ୍ତ ସହାୟତା।" },
    category: "utility",
  },
  {
    number: "1906",
    name: { en: "LPG Gas Leak Emergency", od: "ଏଲପିଜି ଗ୍ୟାସ ଲିକ୍ ଜରୁରୀକାଳୀନ" },
    description: { en: "24x7 emergency dispatch for domestic gas leakage.", od: "ରୋଷେଇ ଗ୍ୟାସ ଲିକ୍ ପାଇଁ ୨୪ ଘଣ୍ଟିଆ ଜରୁରୀକାଳୀନ ସେବା।" },
    category: "utility",
  },
  {
    number: "1967",
    name: { en: "Ration & PDS Food Helpline", od: "ରାସନ ଓ ଖାଦ୍ୟ ଯୋଗାଣ ସେବା" },
    description: { en: "NFSA / SFSS ration card and PDS grievances in Odisha.", od: "ରାସନ କାର୍ଡ ଓ ସାଧାରଣ ବଣ୍ଟନ ଅଭିଯୋଗ ପାଇଁ।" },
    category: "citizen",
  },
  {
    number: "1064",
    name: { en: "Odisha Vigilance Anti-Corruption", od: "ଓଡ଼ିଶା ଭିଜିଲାନ୍ସ ହେଲ୍ପଲାଇନ" },
    description: { en: "Report bribery or corruption involving public offices.", od: "ସରକାରୀ ଦୁର୍ନୀତି ଓ ଲାଞ୍ଚ ଅଭିଯୋଗ ଜଣାନ୍ତୁ।" },
    category: "citizen",
  },
  {
    number: "139",
    name: { en: "Railway Enquiry & Security", od: "ରେଳ ସୂଚନା ଓ ସୁରକ୍ଷା" },
    description: { en: "PNR, train schedules, and onboard passenger safety.", od: "ଟ୍ରେନ୍ ସୂଚନା ଓ ଯାତ୍ରୀ ସୁରକ୍ଷା ପାଇଁ।" },
    category: "citizen",
  },
  {
    number: "1073",
    name: { en: "Road Accident Emergency", od: "ସଡ଼କ ଦୁର୍ଘଟଣା ଜରୁରୀକାଳୀନ" },
    description: { en: "Quick road mishap reporting and rescue dispatch.", od: "ସଡ଼କ ଦୁର୍ଘଟଣା ସୂଚନା ଓ ଉଦ୍ଧାର ସହାୟତା।" },
    category: "emergency",
  },
  {
    number: "1033",
    name: { en: "National Highway Helpline", od: "ଜାତୀୟ ରାଜପଥ ସହାୟତା" },
    description: { en: "NHAI ambulance, towing, and highway hazard help.", od: "ଜାତୀୟ ରାଜପଥରେ ଆମ୍ବୁଲାନ୍ସ ଓ ଜରୁରୀ ସହାୟତା।" },
    category: "utility",
  },
  {
    number: "1915",
    name: { en: "National Consumer Helpline", od: "ଜାତୀୟ ଉପଭୋକ୍ତା ହେଲ୍ପଲାଇନ" },
    description: { en: "Raise billing, product, and service complaints.", od: "ଦ୍ରବ୍ୟ ଓ ସେବା ସମ୍ପର୍କିତ ଉପଭୋକ୍ତା ଅଭିଯୋଗ ପାଇଁ।" },
    category: "citizen",
  },
  {
    number: "1800-208-1414",
    name: { en: "Odisha Tourism (OTDC)", od: "ଓଡ଼ିଶା ପର୍ଯ୍ୟଟନ ସହାୟତା" },
    description: { en: "Travel bookings, Panthanivas info, and visitor help.", od: "ପର୍ଯ୍ୟଟନ ସୂଚନା ଓ ପାନ୍ଥନିବାସ ସହାୟତା।" },
    category: "citizen",
  },
];

/**
 * Comprehensive catalog of Odisha State & Joint Welfare Schemes.
 * Written originally from factual public government program details; links point strictly to official portals.
 */
export const ODISHA_SCHEME_CATALOG: GovernmentSchemeItem[] = [
  // --- Women & Child Welfare ---
  {
    slug: "subhadra-yojana",
    name: { en: "Subhadra Yojana", od: "ସୁଭଦ୍ରା ଯୋଜନା" },
    department: { en: "Women & Child Development Dept, Odisha", od: "ମହିଳା ଓ ଶିଶୁ ବିକାଶ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Flagship direct-benefit program supporting financial independence of eligible women across Odisha.",
      od: "ଓଡ଼ିଶାର ଯୋଗ୍ୟ ମହିଳାଙ୍କ ଆର୍ଥିକ ସ୍ୱାବଲମ୍ବନ ପାଇଁ ପ୍ରମୁଖ ସିଧାସଳଖ ସହାୟତା ଯୋଜନା।",
    },
    eligibility: {
      en: "Resident women aged 21–60 meeting income and government-guideline criteria.",
      od: "୨୧ ରୁ ୬୦ ବର୍ଷ ବୟସର ଯୋଗ୍ୟ ଓଡ଼ିଆ ମହିଳା।",
    },
    benefit: {
      en: "₹10,000 per year in two ₹5,000 DBT instalments (up to five years).",
      od: "ବାର୍ଷିକ ₹୧୦,୦୦୦ (ଦୁଇଟି ₹୫,୦୦୦ କିସ୍ତିରେ ସିଧାସଳଖ ବ୍ୟାଙ୍କ ଖାତାକୁ)।",
    },
    official_url: "https://subhadra.odisha.gov.in/",
    category: "women_welfare",
  },
  {
    slug: "mission-shakti",
    name: { en: "Mission Shakti", od: "ମିଶନ ଶକ୍ତି" },
    department: { en: "Department of Mission Shakti, Odisha", od: "ମିଶନ ଶକ୍ତି ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "State movement strengthening Women Self-Help Groups (WSHGs) with bank linkage, training, and market access.",
      od: "ମହିଳା ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀଙ୍କୁ ବ୍ୟାଙ୍କ ଋଣ, ତାଲିମ ଓ ବଜାର ସୁବିଧା ଯୋଗାଉଥିବା ଯୋଜନା।",
    },
    eligibility: {
      en: "Registered Women Self-Help Groups and federations in Odisha.",
      od: "ଓଡ଼ିଶାର ପଞ୍ଜୀକୃତ ମହିଳା ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ।",
    },
    benefit: {
      en: "Subsidized/interest-free credit, enterprise grants, and livelihood support.",
      od: "ସହଜ ଋଣ, ଉଦ୍ୟୋଗ ଅନୁଦାନ ଓ ଜୀବିକା ସହାୟତା।",
    },
    official_url: "https://missionshakti.odisha.gov.in/",
    category: "women_welfare",
  },
  {
    slug: "mamata-yojana",
    name: { en: "Mamata Yojana", od: "ମମତା ଯୋଜନା" },
    department: { en: "Women & Child Development Dept, Odisha", od: "ମହିଳା ଓ ଶିଶୁ ବିକାଶ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Conditional maternity benefit promoting nutrition and healthcare for expectant and nursing mothers.",
      od: "ଗର୍ଭବତୀ ଓ ପ୍ରସୂତି ମହିଳାଙ୍କ ପୁଷ୍ଟି ଓ ସ୍ୱାସ୍ଥ୍ୟ ସୁରକ୍ଷା ପାଇଁ ଆର୍ଥିକ ସହାୟତା ଯୋଜନା।",
    },
    eligibility: {
      en: "Pregnant and lactating women aged 19+ residing in Odisha.",
      od: "୧୯ ବର୍ଷରୁ ଊର୍ଦ୍ଧ୍ୱ ଓଡ଼ିଶାର ଗର୍ଭବତୀ ଓ ପ୍ରସୂତି ମହିଳା।",
    },
    benefit: {
      en: "Direct cash support linked to prenatal checkups and child immunisation.",
      od: "ପ୍ରସବପୂର୍ବ ପରୀକ୍ଷା ଓ ଟିକାକରଣ ସହ ଜଡ଼ିତ ସିଧାସଳଖ ଅର୍ଥ ସହାୟତା।",
    },
    official_url: "https://wcd.odisha.gov.in/",
    category: "women_welfare",
  },
  {
    slug: "kanya-bibaha-yojana",
    name: { en: "Mukhya Mantri Kanya Bibaha Yojana", od: "ମୁଖ୍ୟମନ୍ତ୍ରୀ କନ୍ୟା ବିବାହ ଯୋଜନା" },
    department: { en: "Women & Child Development Dept, Odisha", od: "ମହିଳା ଓ ଶିଶୁ ବିକାଶ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Marriage assistance supporting brides from economically vulnerable families through community ceremonies.",
      od: "ଆର୍ଥିକ ଦୁର୍ବଳ ପରିବାରର କନ୍ୟାଙ୍କ ବିବାହ ପାଇଁ ସରକାରୀ ସହାୟତା ଯୋଜନା।",
    },
    eligibility: {
      en: "Eligible adult brides from low-income families meeting department norms.",
      od: "ବିଭାଗୀୟ ନିୟମ ଅନୁଯାୟୀ ଯୋଗ୍ୟ ସ୍ୱଳ୍ପ ଆୟ ପରିବାରର କନ୍ୟା।",
    },
    benefit: {
      en: "Direct financial grant and wedding support as per latest state guidelines.",
      od: "ସରକାରୀ ନିୟମ ଅନୁଯାୟୀ ବିବାହ ସହାୟତା ଅନୁଦାନ।",
    },
    official_url: "https://wcd.odisha.gov.in/",
    category: "women_welfare",
  },
  {
    slug: "ashirbad-yojana",
    name: { en: "Ashirbad Yojana", od: "ଆଶୀର୍ବାଦ ଯୋଜନା" },
    department: { en: "Women & Child Development Dept, Odisha", od: "ମହିଳା ଓ ଶିଶୁ ବିକାଶ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Monthly maintenance, education, and care support for orphaned or vulnerable children.",
      od: "ଅନାଥ ଓ ଅସୁରକ୍ଷିତ ଶିଶୁଙ୍କ ପାଳନ, ଶିକ୍ଷା ଓ ସ୍ୱାସ୍ଥ୍ୟ ପାଇଁ ମାସିକ ସହାୟତା।",
    },
    eligibility: {
      en: "Children who lost one or both parents or primary earning member.",
      od: "ପିତାମାତା କିମ୍ବା ମୁଖ୍ୟ ଉପାର୍ଜନକାରୀଙ୍କୁ ହରାଇଥିବା ଶିଶୁ।",
    },
    benefit: {
      en: "Recurring monthly DBT allowance plus education and health linkage.",
      od: "ମାସିକ ବ୍ୟାଙ୍କ ସହାୟତା ଓ ଶିକ୍ଷା, ସ୍ୱାସ୍ଥ୍ୟ ସୁବିଧା।",
    },
    official_url: "https://wcd.odisha.gov.in/",
    category: "women_welfare",
  },
  {
    slug: "beti-bachao-beti-padhao",
    name: { en: "Beti Bachao Beti Padhao", od: "ବେଟି ବଚାଓ ବେଟି ପଢ଼ାଓ" },
    department: { en: "Ministry of Women & Child Development", od: "ମହିଳା ଓ ଶିଶୁ ବିକାଶ ମନ୍ତ୍ରଣାଳୟ" },
    summary: {
      en: "Joint awareness and education drive promoting survival, protection, and schooling of the girl child.",
      od: "କନ୍ୟା ଶିଶୁର ସୁରକ୍ଷା, ଶିକ୍ଷା ଓ ସଶକ୍ତିକରଣ ପାଇଁ ମିଳିତ ଯୋଜନା।",
    },
    eligibility: {
      en: "Girl children and families across Odisha districts.",
      od: "ଓଡ଼ିଶାର ସମସ୍ତ ଜିଲ୍ଲାର କନ୍ୟା ଶିଶୁ ଓ ପରିବାର।",
    },
    benefit: {
      en: "District-level awareness, school retention drives, and scholarship linkages.",
      od: "ସଚେତନତା କାର୍ଯ୍ୟକ୍ରମ, ବିଦ୍ୟାଳୟ ସହାୟତା ଓ ବୃତ୍ତି ସଂଯୋଗ।",
    },
    official_url: "https://wcd.gov.in/",
    category: "women_welfare",
  },

  // --- Agriculture & Farmers ---
  {
    slug: "cm-kisan",
    name: { en: "CM-KISAN Odisha", od: "ସିଏମ୍-କିଷାନ ଓଡ଼ିଶା" },
    department: { en: "Agriculture & Farmers' Empowerment Dept", od: "କୃଷି ଓ କୃଷକ ସଶକ୍ତିକରଣ ବିଭାଗ" },
    summary: {
      en: "Direct seasonal support helping small, marginal, and landless farming households manage crop inputs.",
      od: "କ୍ଷୁଦ୍ର, ନାମମାତ୍ର ଓ ଭୂମିହୀନ ଚାଷୀଙ୍କୁ ଖରିଫ ଓ ରବି ଋତୁରେ ଆର୍ଥିକ ସହାୟତା।",
    },
    eligibility: {
      en: "Eligible small/marginal farmers and landless agricultural households in Odisha.",
      od: "ଓଡ଼ିଶାର ଯୋଗ୍ୟ କ୍ଷୁଦ୍ର, ନାମମାତ୍ର ଓ ଭୂମିହୀନ କୃଷକ ପରିବାର।",
    },
    benefit: {
      en: "₹4,000 yearly for eligible farmers (two instalments) and livelihood grant for landless families.",
      od: "ବାର୍ଷିକ ₹୪,୦୦୦ ଚାଷ ସହାୟତା ଓ ଭୂମିହୀନଙ୍କ ପାଇଁ ଜୀବିକା ଅନୁଦାନ।",
    },
    official_url: "https://cmkisan.odisha.gov.in/",
    category: "agriculture",
  },
  {
    slug: "samrudha-krushaka-yojana",
    name: { en: "Samrudha Krushaka Yojana", od: "ସମୃଦ୍ଧ କୃଷକ ଯୋଜନା" },
    department: { en: "Food Supplies & Agriculture Dept, Odisha", od: "ଖାଦ୍ୟ ଯୋଗାଣ ଓ କୃଷି ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Enhanced paddy procurement input assistance raising total return per quintal for registered farmers.",
      od: "ପଞ୍ଜୀକୃତ ଧାନ ଚାଷୀଙ୍କୁ କ୍ୱିଣ୍ଟାଲ ପିଛା ଅତିରିକ୍ତ ଇନପୁଟ ସହାୟତା ଯୋଗାଉଥିବା ଯୋଜନା।",
    },
    eligibility: {
      en: "Registered farmers selling paddy at official Odisha procurement centres (mandis).",
      od: "ସରକାରୀ ମଣ୍ଡିରେ ଧାନ ବିକ୍ରି କରୁଥିବା ପଞ୍ଜୀକୃତ ଚାଷୀ।",
    },
    benefit: {
      en: "MSP plus additional state input assistance transferred directly to farmer bank accounts.",
      od: "ସର୍ବନିମ୍ନ ସହାୟକ ମୂଲ୍ୟ (MSP) ସହ ଅତିରିକ୍ତ ସରକାରୀ ସହାୟତା।",
    },
    official_url: "https://foododisha.in/",
    category: "agriculture",
  },
  {
    slug: "pm-kisan",
    name: { en: "PM-KISAN Samman Nidhi", od: "ପିଏମ୍-କିଷାନ ସମ୍ମାନ ନିଧି" },
    department: { en: "Ministry of Agriculture & Farmers Welfare", od: "କୃଷି ଓ କୃଷକ କଲ୍ୟାଣ ମନ୍ତ୍ରଣାଳୟ" },
    summary: {
      en: "Central income-support scheme supplementing agricultural input expenses of landholding farmers.",
      od: "ଜମିଧାରୀ ଚାଷୀ ପରିବାରକୁ ବାର୍ଷିକ ଆୟ ସହାୟତା ପ୍ରଦାନ କରୁଥିବା କେନ୍ଦ୍ରୀୟ ଯୋଜନା।",
    },
    eligibility: {
      en: "Landholding farmer families with valid e-KYC and seeded bank accounts.",
      od: "ଇ-କେୱାଇସି ସମ୍ପୂର୍ଣ୍ଣ ଥିବା ଯୋଗ୍ୟ ଜମିଧାରୀ ଚାଷୀ ପରିବାର।",
    },
    benefit: {
      en: "₹6,000 per year in three equal ₹2,000 instalments via DBT.",
      od: "ବାର୍ଷିକ ₹୬,୦୦୦ (ତିନୋଟି ₹୨,୦୦୦ କିସ୍ତିରେ ସିଧାସଳଖ ପ୍ରଦାନ)।",
    },
    official_url: "https://pmkisan.gov.in/",
    category: "agriculture",
  },
  {
    slug: "krushak-odisha",
    name: { en: "Krushak Odisha Unified Portal", od: "କୃଷକ ଓଡ଼ିଶା ପୋର୍ଟାଲ୍" },
    department: { en: "Agriculture & Farmers' Empowerment Dept", od: "କୃଷି ଓ କୃଷକ ସଶକ୍ତିକରଣ ବିଭାଗ" },
    summary: {
      en: "Single-window farmer registration portal unlocking subsidies, machinery grants, and crop advisories.",
      od: "ଚାଷୀ ପଞ୍ଜୀକରଣ, ଯନ୍ତ୍ରପାତି ସବସିଡି ଓ କୃଷି ସୂଚନା ପାଇଁ ଏକକ ପୋର୍ଟାଲ୍।",
    },
    eligibility: {
      en: "All farmers and agri-entrepreneurs operating in Odisha.",
      od: "ଓଡ଼ିଶାର ସମସ୍ତ ଚାଷୀ ଓ କୃଷି ଉଦ୍ୟୋଗୀ।",
    },
    benefit: {
      en: "Verified Farmer ID enabling streamlined access to state agri schemes.",
      od: "ସରକାରୀ କୃଷି ଯୋଜନା ଓ ସବସିଡି ପାଇଁ ସରଳ ପ୍ରବେଶ।",
    },
    official_url: "https://krushak.odisha.gov.in/",
    category: "agriculture",
  },
  {
    slug: "pmfby",
    name: { en: "PM Fasal Bima Yojana (PMFBY)", od: "ପ୍ରଧାନମନ୍ତ୍ରୀ ଫସଲ ବୀମା ଯୋଜନା" },
    department: { en: "Dept of Agriculture & Cooperation", od: "କୃଷି ଓ ସହଯୋଗ ବିଭାଗ" },
    summary: {
      en: "Low-premium crop insurance protecting farmers against cyclones, droughts, floods, and pest loss.",
      od: "ବାତ୍ୟା, ମରୁଡ଼ି ଓ ବନ୍ୟା କ୍ଷତିରୁ ଚାଷୀଙ୍କୁ ସୁରକ୍ଷା ଦେଉଥିବା ଫସଲ ବୀମା ଯୋଜନା।",
    },
    eligibility: {
      en: "Loanee and non-loanee farmers cultivating notified crops in Odisha.",
      od: "ଅଧିସୂଚିତ ଫସଲ ଚାଷ କରୁଥିବା ଓଡ଼ିଶାର ସମସ୍ତ ଚାଷୀ।",
    },
    benefit: {
      en: "Affordable crop loss compensation for natural calamities.",
      od: "ପ୍ରାକୃତିକ ବିପର୍ଯ୍ୟୟ ଜନିତ ଫସଲ କ୍ଷତିପୂରଣ।",
    },
    official_url: "https://pmfby.gov.in/",
    category: "agriculture",
  },
  {
    slug: "shree-anna-abhiyan",
    name: { en: "Shree Anna Abhiyan (Millets Mission)", od: "ଶ୍ରୀ ଅନ୍ନ ଅଭିଯାନ (ମିଲେଟ୍ ମିଶନ)" },
    department: { en: "Agriculture & Farmers' Empowerment Dept", od: "କୃଷି ଓ କୃଷକ ସଶକ୍ତିକରଣ ବିଭାଗ" },
    summary: {
      en: "Incentivizes millet cultivation (ragi/mandia), processing, and procurement across tribal and rural blocks.",
      od: "ମାଣ୍ଡିଆ ଓ ଅନ୍ୟାନ୍ୟ କ୍ଷୁଦ୍ର ଶସ୍ୟ ଚାଷ, ପ୍ରକ୍ରିୟାକରଣ ଓ କ୍ରୟ ପାଇଁ ପ୍ରୋତ୍ସାହନ।",
    },
    eligibility: {
      en: "Farmers and WSHGs participating in millet farming across covered blocks.",
      od: "ଯୋଜନାଭୁକ୍ତ ବ୍ଲକର ଚାଷୀ ଓ ମହିଳା ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ।",
    },
    benefit: {
      en: "Input incentives, seed support, and assured procurement at MSP.",
      od: "ଚାଷ ପ୍ରୋତ୍ସାହନ, ବିହନ ସହାୟତା ଓ ସହାୟକ ମୂଲ୍ୟରେ କ୍ରୟ।",
    },
    official_url: "https://agri.odisha.gov.in/",
    category: "agriculture",
  },

  // --- Health & Nutrition ---
  {
    slug: "gopabandhu-jan-arogya",
    name: { en: "Gopabandhu Jan Arogya Yojana (GJAY)", od: "ଗୋପବନ୍ଧୁ ଜନ ଆରୋଗ୍ୟ ଯୋଜନା" },
    department: { en: "Health & Family Welfare Dept, Odisha", od: "ସ୍ୱାସ୍ଥ୍ୟ ଓ ପରିବାର କଲ୍ୟାଣ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Cashless inpatient care across empanelled government and private hospitals in Odisha and India.",
      od: "ତାଲିକାଭୁକ୍ତ ସରକାରୀ ଓ ଘରୋଇ ଡାକ୍ତରଖାନାରେ ଦେୟମୁକ୍ତ ଚିକିତ୍ସା ସୁବିଧା।",
    },
    eligibility: {
      en: "NFSA and SFSS ration-card holding families in Odisha.",
      od: "ଓଡ଼ିଶାର ଏନ୍ଏଫ୍ଏସ୍ଏ / ଏସ୍ଏଫ୍ଏସ୍ଏସ୍ ରାସନ କାର୍ଡଧାରୀ ପରିବାର।",
    },
    benefit: {
      en: "Up to ₹5 lakh/year per family (additional cover up to ₹10 lakh for women).",
      od: "ପରିବାର ପିଛା ବାର୍ଷିକ ₹୫ ଲକ୍ଷ (ମହିଳାଙ୍କ ପାଇଁ ₹୧୦ ଲକ୍ଷ ପର୍ଯ୍ୟନ୍ତ)।",
    },
    official_url: "https://health.odisha.gov.in/",
    category: "health",
  },
  {
    slug: "ayushman-bharat-pmjay",
    name: { en: "Ayushman Bharat (PM-JAY)", od: "ଆୟୁଷ୍ମାନ ଭାରତ (ପିଏମ୍-ଜୟ)" },
    department: { en: "National Health Authority / H&FW Odisha", od: "ଜାତୀୟ ସ୍ୱାସ୍ଥ୍ୟ ପ୍ରାଧିକରଣ" },
    summary: {
      en: "Integrated national health cover complementing GJAY for cashless secondary and tertiary treatment.",
      od: "ସାରା ଦେଶରେ ଦେୟମୁକ୍ତ ଗୁରୁତର ଚିକିତ୍ସା ପାଇଁ ସମନ୍ୱିତ ସ୍ୱାସ୍ଥ୍ୟ ସୁରକ୍ଷା।",
    },
    eligibility: {
      en: "Eligible families plus senior citizens aged 70+ under central norms.",
      od: "ଯୋଗ୍ୟ ପରିବାର ଓ ୭୦ ବର୍ଷରୁ ଊର୍ଦ୍ଧ୍ୱ ବରିଷ୍ଠ ନାଗରିକ।",
    },
    benefit: {
      en: "Up to ₹5 lakh annual family coverage across nationwide network hospitals.",
      od: "ସାରା ଦେଶର ତାଲିକାଭୁକ୍ତ ଚିକିତ୍ସାଳୟରେ ₹୫ ଲକ୍ଷ ପର୍ଯ୍ୟନ୍ତ ସୁରକ୍ଷା।",
    },
    official_url: "https://pmjay.gov.in/",
    category: "health",
  },
  {
    slug: "janani-suraksha-yojana",
    name: { en: "Janani Suraksha Yojana (JSY)", od: "ଜନନୀ ସୁରକ୍ଷା ଯୋଜନା" },
    department: { en: "National Health Mission, Odisha", od: "ଜାତୀୟ ସ୍ୱାସ୍ଥ୍ୟ ମିଶନ, ଓଡ଼ିଶା" },
    summary: {
      en: "Promotes safe institutional deliveries to lower maternal and neonatal mortality.",
      od: "ସୁରକ୍ଷିତ ପ୍ରସବ ଓ ନବଜାତ ଶିଶୁଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ସୁରକ୍ଷା ପାଇଁ ଯୋଜନା।",
    },
    eligibility: {
      en: "Pregnant women delivering at government or accredited facilities.",
      od: "ସରକାରୀ କିମ୍ବା ସ୍ୱୀକୃତିପ୍ରାପ୍ତ ଡାକ୍ତରଖାନାରେ ପ୍ରସବ କରୁଥିବା ମହିଳା।",
    },
    benefit: {
      en: "Cash incentive plus free delivery, transport (102), and postnatal care.",
      od: "ଆର୍ଥିକ ପ୍ରୋତ୍ସାହନ, ଦେୟମୁକ୍ତ ପ୍ରସବ ଓ ଯାନବାହାନ (୧୦୨) ସୁବିଧା।",
    },
    official_url: "https://nhmodisha.gov.in/",
    category: "health",
  },
  {
    slug: "nidan-niramaya",
    name: { en: "Nidan & Niramaya Free Healthcare", od: "ନିଦାନ ଓ ନିରାମୟ ଦେୟମୁକ୍ତ ସେବା" },
    department: { en: "Health & Family Welfare Dept, Odisha", od: "ସ୍ୱାସ୍ଥ୍ୟ ଓ ପରିବାର କଲ୍ୟାଣ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Free essential medicines (Niramaya) and diagnostic lab tests (Nidan) at public hospitals.",
      od: "ସରକାରୀ ଚିକିତ୍ସାଳୟରେ ଦେୟମୁକ୍ତ ଔଷଧ (ନିରାମୟ) ଓ ପରୀକ୍ଷା (ନିଦାନ)।",
    },
    eligibility: {
      en: "All patients visiting Odisha government PHCs, CHCs, and district hospitals.",
      od: "ସରକାରୀ ସ୍ୱାସ୍ଥ୍ୟକେନ୍ଦ୍ର ଓ ଜିଲ୍ଲା ଚିକିତ୍ସାଳୟର ସମସ୍ତ ରୋଗୀ।",
    },
    benefit: {
      en: "Zero-cost essential drugs and routine pathology/imaging tests.",
      od: "ବିନା ମୂଲ୍ୟରେ ଅତ୍ୟାବଶ୍ୟକ ଔଷଧ ଓ ରୋଗ ନିରୂପଣ ପରୀକ୍ଷା।",
    },
    official_url: "https://health.odisha.gov.in/",
    category: "health",
  },
  {
    slug: "khushi-scheme",
    name: { en: "Khushi Menstrual Hygiene Scheme", od: "ଖୁସି ଯୋଜନା" },
    department: { en: "Health & Family Welfare Dept, Odisha", od: "ସ୍ୱାସ୍ଥ୍ୟ ଓ ପରିବାର କଲ୍ୟାଣ ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Improves menstrual health and hygiene among adolescent schoolgirls across the state.",
      od: "କିଶୋରୀ ଛାତ୍ରୀଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ଓ ପରିଚ୍ଛନ୍ନତା ସୁରକ୍ଷା ପାଇଁ ରାଜ୍ୟ ଯୋଜନା।",
    },
    eligibility: {
      en: "Schoolgirls studying in Classes 6 to 12 in government and aided schools.",
      od: "ସରକାରୀ ଓ ଅନୁଦାନପ୍ରାପ୍ତ ବିଦ୍ୟାଳୟର ଷଷ୍ଠରୁ ଦ୍ୱାଦଶ ଶ୍ରେଣୀ ଛାତ୍ରୀ।",
    },
    benefit: {
      en: "Free sanitary pads and hygiene awareness sessions at school.",
      od: "ବିଦ୍ୟାଳୟରେ ଦେୟମୁକ୍ତ ସାନିଟାରି ପ୍ୟାଡ୍ ଓ ସଚେତନତା।",
    },
    official_url: "https://health.odisha.gov.in/",
    category: "health",
  },

  // --- Education & Youth ---
  {
    slug: "state-scholarship-portal",
    name: { en: "Odisha State Scholarship Portal", od: "ଓଡ଼ିଶା ରାଜ୍ୟ ବୃତ୍ତି ପୋର୍ଟାଲ୍" },
    department: { en: "Higher Education / ST-SC Development Depts", od: "ଉଚ୍ଚ ଶିକ୍ଷା / ଅନୁସୂଚିତ ଜାତି-ଜନଜାତି ବିଭାଗ" },
    summary: {
      en: "Centralized portal for pre-matric, post-matric, merit, and technical scholarships in Odisha.",
      od: "ମାଟ୍ରିକ ପୂର୍ବ, ପରବର୍ତ୍ତୀ ଓ ଉଚ୍ଚଶିକ୍ଷା ବୃତ୍ତି ପାଇଁ ଏକକ ସରକାରୀ ପୋର୍ଟାଲ୍।",
    },
    eligibility: {
      en: "Eligible SC, ST, OBC/SEBC, minority, and meritorious students of Odisha.",
      od: "ଓଡ଼ିଶାର ଯୋଗ୍ୟ ଛାତ୍ରଛାତ୍ରୀ (ଏସ୍ସି, ଏସ୍ଟି, ଓବିସି ଓ ମେଧାବୀ)।",
    },
    benefit: {
      en: "Direct tuition and maintenance scholarship deposits into student accounts.",
      od: "ଛାତ୍ରଛାତ୍ରୀଙ୍କ ବ୍ୟାଙ୍କ ଖାତାକୁ ସିଧାସଳଖ ବୃତ୍ତି ରାଶି।",
    },
    official_url: "https://scholarship.odisha.gov.in/",
    category: "education",
  },
  {
    slug: "godabarisha-vidyarthi",
    name: { en: "Godabarisha Vidyarthi Protsahana", od: "ଗୋଦାବରୀଶ ବିଦ୍ୟାର୍ଥୀ ପ୍ରୋତ୍ସାହନ" },
    department: { en: "Higher Education Dept, Odisha", od: "ଉଚ୍ଚ ଶିକ୍ଷା ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Digital empowerment assistance providing laptops to high-performing Plus Two graduates.",
      od: "ମେଧାବୀ ଯୁକ୍ତ ଦୁଇ ଛାତ୍ରଛାତ୍ରୀଙ୍କୁ ଡିଜିଟାଲ୍ ଶିକ୍ଷା ପାଇଁ ଲାପଟପ୍ ସହାୟତା।",
    },
    eligibility: {
      en: "Meritorious Odisha students passing CHSE +2 exams per annual cutoff.",
      od: "ମେଧା ତାଲିକାରେ ସ୍ଥାନ ପାଇଥିବା ଯୁକ୍ତ ଦୁଇ ଉତ୍ତୀର୍ଣ୍ଣ ଛାତ୍ରଛାତ୍ରୀ।",
    },
    benefit: {
      en: "Financial assistance transferred via DBT to purchase a laptop.",
      od: "ଲାପଟପ୍ କିଣିବା ପାଇଁ ସିଧାସଳଖ ବ୍ୟାଙ୍କ ସହାୟତା।",
    },
    official_url: "https://dhe.odisha.gov.in/",
    category: "education",
  },
  {
    slug: "kalinga-sikhya-sathi",
    name: { en: "Kalinga Sikhya Sathi Yojana", od: "କଳିଙ୍ଗ ଶିକ୍ଷା ସାଥୀ ଯୋଜନା" },
    department: { en: "Higher Education Dept, Odisha", od: "ଉଚ୍ଚ ଶିକ୍ଷା ବିଭାଗ, ଓଡ଼ିଶା" },
    summary: {
      en: "Interest-subsidized education loan support helping Odisha students pursue higher studies.",
      od: "ଉଚ୍ଚଶିକ୍ଷା ପାଇଁ ସ୍ୱଳ୍ପ ସୁଧରେ ଶିକ୍ଷା ଋଣ ସହାୟତା ଯୋଜନା।",
    },
    eligibility: {
      en: "Permanent Odisha residents admitted to recognized higher education programs.",
      od: "ମାନ୍ୟତାପ୍ରାପ୍ତ ଉଚ୍ଚଶିକ୍ଷା ପ୍ରତିଷ୍ଠାନରେ ନାମ ଲେଖାଇଥିବା ଓଡ଼ିଆ ଛାତ୍ରଛାତ୍ରୀ।",
    },
    benefit: {
      en: "Education loans up to ₹10 lakh at 1% interest rate per annum (subject to norms).",
      od: "ବାର୍ଷିକ ୧% ସୁଧ ହାରରେ ₹୧୦ ଲକ୍ଷ ପର୍ଯ୍ୟନ୍ତ ଶିକ୍ଷା ଋଣ।",
    },
    official_url: "https://dhe.odisha.gov.in/",
    category: "education",
  },
  {
    slug: "sudakshya-skill-odisha",
    name: { en: "Skill Odisha & Sudakshya", od: "ସ୍କିଲ୍ ଓଡ଼ିଶା ଓ ସୁଦକ୍ଷା" },
    department: { en: "Skill Development & Technical Education", od: "ଦକ୍ଷତା ବିକାଶ ଓ ବୈଷୟିକ ଶିକ୍ଷା ବିଭାଗ" },
    summary: {
      en: "Vocational training, ITI/polytechnic incentives for girls, and placement-linked youth skilling.",
      od: "ଯୁବପିଢ଼ିଙ୍କ ପାଇଁ ବୃତ୍ତିଗତ ତାଲିମ ଓ ଝିଅମାନଙ୍କ ପାଇଁ ଆଇଟିଆଇ ପ୍ରୋତ୍ସାହନ।",
    },
    eligibility: {
      en: "Youth and girl students enrolling in government ITIs and skill centers.",
      od: "ସରକାରୀ ଆଇଟିଆଇ ଓ ଦକ୍ଷତା କେନ୍ଦ୍ରରେ ନାମ ଲେଖାଇଥିବା ଯୁବପିଢ଼ି।",
    },
    benefit: {
      en: "Free/subsidized training, stipends, and industry placement linkage.",
      od: "ତାଲିମ, ଛାତ୍ରବୃତ୍ତି ଓ ନିଯୁକ୍ତି ସଂଯୋଗ।",
    },
    official_url: "https://skillodisha.gov.in/",
    category: "education",
  },

  // --- Pensions & Social Security ---
  {
    slug: "madhu-babu-pension",
    name: { en: "Madhu Babu Pension Yojana (MBPY)", od: "ମଧୁବାବୁ ପେନସନ ଯୋଜନା" },
    department: { en: "SSEPD Dept, Odisha", od: "ସାମାଜିକ ସୁରକ୍ଷା ଓ ଭିନ୍ନକ୍ଷମ ସଶକ୍ତିକରଣ ବିଭାଗ" },
    summary: {
      en: "Monthly social security pension supporting seniors, widows, and persons with disabilities.",
      od: "ବରିଷ୍ଠ ନାଗରିକ, ବିଧବା ଓ ଭିନ୍ନକ୍ଷମଙ୍କ ପାଇଁ ମାସିକ ସାମାଜିକ ସୁରକ୍ଷା ଭତ୍ତା।",
    },
    eligibility: {
      en: "Eligible elderly (60+), widows, PwDs, and vulnerable groups meeting income limits.",
      od: "ଯୋଗ୍ୟ ବରିଷ୍ଠ (୬୦+), ବିଧବା ଓ ଭିନ୍ନକ୍ଷମ ନାଗରିକ।",
    },
    benefit: {
      en: "Monthly pension credited directly to the beneficiary account (higher slabs for 80+).",
      od: "ମାସିକ ଭତ୍ତା ସିଧାସଳଖ ବ୍ୟାଙ୍କ ଖାତାକୁ ପ୍ରଦାନ।",
    },
    official_url: "https://ssepd.odisha.gov.in/",
    category: "social_security",
  },
  {
    slug: "nsap-pension",
    name: { en: "NSAP National Social Assistance", od: "ଜାତୀୟ ସାମାଜିକ ସହାୟତା (ଏନ୍ଏସ୍ଏପି)" },
    department: { en: "Ministry of Rural Development / SSEPD", od: "ଗ୍ରାମ୍ୟ ଉନ୍ନୟନ ମନ୍ତ୍ରଣାଳୟ" },
    summary: {
      en: "Central old-age, widow, disability, and family-benefit assistance for BPL households.",
      od: "ଦାରିଦ୍ର୍ୟ ସୀମାରେଖା ତଳର ପରିବାର ପାଇଁ ବାର୍ଦ୍ଧକ୍ୟ, ବିଧବା ଓ ଭିନ୍ନକ୍ଷମ ଭତ୍ତା।",
    },
    eligibility: {
      en: "BPL households covering aged, widowed, or severely disabled members.",
      od: "ବିପିଏଲ୍ ତାଲିକାଭୁକ୍ତ ବରିଷ୍ଠ, ବିଧବା ଓ ଭିନ୍ନକ୍ଷମ ସଦସ୍ୟ।",
    },
    benefit: {
      en: "Monthly pension and one-time bereavement aid under NFBS.",
      od: "ମାସିକ ଭତ୍ତା ଓ ଏକକାଳୀନ ପରିବାର ସହାୟତା।",
    },
    official_url: "https://nsap.nic.in/",
    category: "social_security",
  },
  {
    slug: "bbsa-disability",
    name: { en: "Bhim Bhoi Bhinnakhyama Samarthya", od: "ଭୀମଭୋଇ ଭିନ୍ନକ୍ଷମ ସାମର୍ଥ୍ୟ ଅଭିଯାନ" },
    department: { en: "SSEPD Dept, Odisha", od: "ସାମାଜିକ ସୁରକ୍ଷା ଓ ଭିନ୍ନକ୍ଷମ ସଶକ୍ତିକରଣ ବିଭାଗ" },
    summary: {
      en: "Camp-based UDID registration, assistive devices, and rehabilitation for persons with disabilities.",
      od: "ଭିନ୍ନକ୍ଷମଙ୍କୁ ପରିଚୟପତ୍ର, ସହାୟକ ଉପକରଣ ଓ ଥଇଥାନ ସେବା ଯୋଗାଉଥିବା ଅଭିଯାନ।",
    },
    eligibility: {
      en: "Persons with benchmark disabilities residing in Odisha.",
      od: "ଓଡ଼ିଶାର ଭିନ୍ନକ୍ଷମ ନାଗରିକ।",
    },
    benefit: {
      en: "Free disability certification, wheelchairs/hearing aids, and skill access.",
      od: "ଦେୟମୁକ୍ତ ପ୍ରମାଣପତ୍ର, ସହାୟକ ଉପକରଣ ଓ ଦକ୍ଷତା ତାଲିମ।",
    },
    official_url: "https://ssepd.odisha.gov.in/",
    category: "social_security",
  },
  {
    slug: "harishchandra-sahayata",
    name: { en: "Harishchandra Sahayata Yojana", od: "ହରିଶ୍ଚନ୍ଦ୍ର ସହାୟତା ଯୋଜନା" },
    department: { en: "Revenue & Disaster Management, Odisha", od: "ରାଜସ୍ୱ ଓ ବିପର୍ଯ୍ୟୟ ପରିଚାଳନା ବିଭାଗ" },
    summary: {
      en: "Immediate funeral and cremation financial assistance for poor and destitute families.",
      od: "ଗରିବ ଓ ଅସହାୟ ପରିବାରଙ୍କୁ ଅନ୍ତିମ ସଂସ୍କାର ପାଇଁ ତୁରନ୍ତ ଆର୍ଥିକ ସହାୟତା।",
    },
    eligibility: {
      en: "Financially needy families in rural and urban Odisha.",
      od: "ଓଡ଼ିଶାର ଗ୍ରାମାଞ୍ଚଳ ଓ ସହରାଞ୍ଚଳର ଅସହାୟ ପରିବାର।",
    },
    benefit: {
      en: "One-time cremation grant disbursed via GP/ULB or designated hospitals.",
      od: "ପଞ୍ଚାୟତ/ପୌରାଞ୍ଚଳ କିମ୍ବା ଡାକ୍ତରଖାନା ମାଧ୍ୟମରେ ଏକକାଳୀନ ସହାୟତା।",
    },
    official_url: "https://odisha.gov.in/",
    category: "social_security",
  },

  // --- Housing, Food & Livelihood ---
  {
    slug: "antyodaya-gruha-yojana",
    name: { en: "Antyodaya Gruha Yojana", od: "ଅନ୍ତ୍ୟୋଦୟ ଗୃହ ଯୋଜନା" },
    department: { en: "Panchayati Raj & Drinking Water Dept", od: "ପଞ୍ଚାୟତିରାଜ ଓ ପାନୀୟ ଜଳ ବିଭାଗ" },
    summary: {
      en: "State housing program delivering pucca homes for eligible homeless and kutcha-house households.",
      od: "ଗୃହହୀନ ଓ କଚ୍ଚା ଘରେ ରହୁଥିବା ଯୋଗ୍ୟ ପରିବାରଙ୍କୁ ପକ୍କା ଘର ଯୋଗାଣ ଯୋଜନା।",
    },
    eligibility: {
      en: "Eligible rural households left out of existing housing lists or hit by calamities.",
      od: "ଆବାସ ଯୋଜନାରୁ ବଞ୍ଚିତ କିମ୍ବା ବିପର୍ଯ୍ୟୟ ପ୍ରଭାବିତ ଯୋଗ୍ୟ ପରିବାର।",
    },
    benefit: {
      en: "Direct financial grant in tranches to construct a pucca dwelling.",
      od: "ପକ୍କା ଘର ନିର୍ମାଣ ପାଇଁ କିସ୍ତିରେ ସିଧାସଳଖ ଅର୍ଥ ସହାୟତା।",
    },
    official_url: "https://odisha.gov.in/",
    category: "housing_livelihood",
  },
  {
    slug: "pm-awas-yojana",
    name: { en: "PM Awas Yojana (Gramin / Urban)", od: "ପ୍ରଧାନମନ୍ତ୍ରୀ ଆବାସ ଯୋଜନା" },
    department: { en: "MoRD / Housing & Urban Development", od: "ଗ୍ରାମ୍ୟ ଓ ସହରାଞ୍ଚଳ ଉନ୍ନୟନ ବିଭାଗ" },
    summary: {
      en: "Affordable pucca housing assistance with toilet, water, and electricity convergence.",
      od: "ଶୌଚାଳୟ, ଜଳ ଓ ବିଦ୍ୟୁତ୍ ସଂଯୋଗ ସହ ପକ୍କା ଘର ପାଇଁ ସହାୟତା।",
    },
    eligibility: {
      en: "Houseless and low-income families identified under SECC / PMAY norms.",
      od: "ଯୋଗ୍ୟ ଗୃହହୀନ ଓ ସ୍ୱଳ୍ପ ଆୟ ପରିବାର।",
    },
    benefit: {
      en: "Construction subsidy and linked basic household amenities.",
      od: "ଗୃହ ନିର୍ମାଣ ଅନୁଦାନ ଓ ମୌଳିକ ସୁବିଧା।",
    },
    official_url: "https://pmayg.nic.in/",
    category: "housing_livelihood",
  },
  {
    slug: "nfsa-sfss-ration",
    name: { en: "NFSA & SFSS Ration Security", od: "ରାସନ ଓ ଖାଦ୍ୟ ସୁରକ୍ଷା (ଏନ୍ଏଫ୍ଏସ୍ଏ)" },
    department: { en: "Food Supplies & Consumer Welfare, Odisha", od: "ଖାଦ୍ୟ ଯୋଗାଣ ଓ ଖାଉଟି କଲ୍ୟାଣ ବିଭାଗ" },
    summary: {
      en: "Subsidized/free monthly food grains distributed via Fair Price Shops across Odisha.",
      od: "ସୁଲଭ ମୂଲ୍ୟ ଦୋକାନ ମାଧ୍ୟମରେ ଯୋଗ୍ୟ ପରିବାରଙ୍କୁ ମାସିକ ଖାଦ୍ୟଶସ୍ୟ ବଣ୍ଟନ।",
    },
    eligibility: {
      en: "NFSA and State Food Security Scheme (SFSS) ration card holders.",
      od: "ଏନ୍ଏଫ୍ଏସ୍ଏ ଓ ରାଜ୍ୟ ଖାଦ୍ୟ ସୁରକ୍ଷା ରାସନ କାର୍ଡଧାରୀ।",
    },
    benefit: {
      en: "Monthly food-grain entitlement plus One Nation One Ration portability.",
      od: "ମାସିକ ଖାଦ୍ୟଶସ୍ୟ ଓ ଯେକୌଣସି ସ୍ଥାନରୁ ରାସନ ଉଠାଣ ସୁବିଧା।",
    },
    official_url: "https://foododisha.in/",
    category: "housing_livelihood",
  },
  {
    slug: "vikasit-gaon-vikasit-odisha",
    name: { en: "Vikasit Gaon Vikasit Odisha", od: "ବିକଶିତ ଗାଁ ବିକଶିତ ଓଡ଼ିଶା" },
    department: { en: "Panchayati Raj & Drinking Water Dept", od: "ପଞ୍ଚାୟତିରାଜ ଓ ପାନୀୟ ଜଳ ବିଭାଗ" },
    summary: {
      en: "Grassroots infrastructure initiative upgrading village roads, community halls, and civic amenities.",
      od: "ଗ୍ରାମାଞ୍ଚଳର ରାସ୍ତା, ଗୋଷ୍ଠୀ କେନ୍ଦ୍ର ଓ ମୌଳିକ ଭିତ୍ତିଭୂମିର ଉନ୍ନତି ପାଇଁ ଯୋଜନା।",
    },
    eligibility: {
      en: "Gram Panchayats and local communities across all 30 Odisha districts.",
      od: "ଓଡ଼ିଶାର ୩୦ଟି ଜିଲ୍ଲାର ସମସ୍ତ ଗ୍ରାମ ପଞ୍ଚାୟତ।",
    },
    benefit: {
      en: "Local asset creation, connectivity upgrades, and community development funds.",
      od: "ସ୍ଥାନୀୟ ବିକାଶ ଓ ଉନ୍ନତ ଯୋଗାଯୋଗ ସୁବିଧା।",
    },
    official_url: "https://odisha.gov.in/",
    category: "housing_livelihood",
  },
  {
    slug: "mgnrega",
    name: { en: "MGNREGA Rural Employment", od: "ମହାତ୍ମା ଗାନ୍ଧୀ ନିଶ୍ଚିତ କର୍ମ ନିଯୁକ୍ତି" },
    department: { en: "Panchayati Raj / Rural Development", od: "ପଞ୍ଚାୟତିରାଜ ଓ ଗ୍ରାମ୍ୟ ଉନ୍ନୟନ ବିଭାଗ" },
    summary: {
      en: "Legal guarantee of wage employment creating durable rural water and land assets.",
      od: "ଗ୍ରାମାଞ୍ଚଳ ପରିବାରଙ୍କ ପାଇଁ ନିଶ୍ଚିତ ମଜୁରି ଭିତ୍ତିକ କର୍ମସଂସ୍ଥାନ ଯୋଜନା।",
    },
    eligibility: {
      en: "Adult rural household members willing to perform unskilled manual work.",
      od: "ଅକୁଶଳ ଶ୍ରମ କରିବାକୁ ଇଚ୍ଛୁକ ଗ୍ରାମାଞ୍ଚଳର ବୟସ୍କ ସଦସ୍ୟ।",
    },
    benefit: {
      en: "Up to 100 days of guaranteed wage employment per financial year.",
      od: "ବାର୍ଷିକ ୧୦୦ ଦିନର ନିଶ୍ଚିତ ମଜୁରି ଭିତ୍ତିକ କାମ।",
    },
    official_url: "https://nrega.nic.in/",
    category: "housing_livelihood",
  },
  {
    slug: "pm-vishwakarma",
    name: { en: "PM Vishwakarma Artisan Support", od: "ପିଏମ୍ ବିଶ୍ୱକର୍ମା କାରିଗର ସହାୟତା" },
    department: { en: "Ministry of MSME / Industries Odisha", od: "ଏମ୍ଏସ୍ଏମ୍ଇ ଓ ଶିଳ୍ପ ବିଭାଗ" },
    summary: {
      en: "Skill upgrade, toolkit incentive, and collateral-free credit for traditional artisans and craftspeople.",
      od: "ପାରମ୍ପରିକ କାରିଗରଙ୍କ ପାଇଁ ତାଲିମ, ଉପକରଣ ସହାୟତା ଓ ସହଜ ଋଣ ଯୋଜନା।",
    },
    eligibility: {
      en: "Eligible artisans practicing recognized traditional trades in Odisha.",
      od: "ପାରମ୍ପରିକ କାରିଗରୀ ବୃତ୍ତିରେ ନିୟୋଜିତ ଓଡ଼ିଶାର କାରିଗର।",
    },
    benefit: {
      en: "Toolkit grant, training stipend, and low-interest enterprise loans.",
      od: "ଉପକରଣ ଅନୁଦାନ, ତାଲିମ ଭତ୍ତା ଓ ସ୍ୱଳ୍ପ ସୁଧରେ ଋଣ।",
    },
    official_url: "https://pmvishwakarma.gov.in/",
    category: "housing_livelihood",
  },
];

export const OFFICIAL_PORTAL_LINKS: Array<{ key: string; label: BilingualText; url: string }> = [
  { key: "odisha_gov", label: { en: "Govt of Odisha", od: "ଓଡ଼ିଶା ସରକାର" }, url: "https://odisha.gov.in/" },
  { key: "janasunani", label: { en: "Janasunani Grievance", od: "ଜନଶୁଣାଣି ପୋର୍ଟାଲ୍" }, url: "https://janasunani.odisha.gov.in/" },
  { key: "scholarship", label: { en: "State Scholarship", od: "ରାଜ୍ୟ ବୃତ୍ତି ପୋର୍ଟାଲ୍" }, url: "https://scholarship.odisha.gov.in/" },
  { key: "krushak_odisha", label: { en: "Krushak Odisha", od: "କୃଷକ ଓଡ଼ିଶା" }, url: "https://krushak.odisha.gov.in/" },
  { key: "enam_portal", label: { en: "e-NAM Mandi", od: "ଇ-ନାମ୍ ମଣ୍ଡି" }, url: "https://enam.gov.in/web/dashboard/trade-data" },
  { key: "osdma", label: { en: "OSDMA Disaster", od: "ଓସ୍ଡମା ବିପର୍ଯ୍ୟୟ" }, url: "https://www.osdma.org/" },
];
