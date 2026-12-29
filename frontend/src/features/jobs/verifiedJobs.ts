import type {
  BilingualText,
  JobListingItem,
  JobListResponse,
  JobPortalLink,
} from "../../types/api.ts";

export const SECTOR_LABELS: Record<string, BilingualText> = {
  odisha_govt: { en: "Odisha Govt", od: "ଓଡ଼ିଶା ସରକାର" },
  psu: { en: "PSU & Industry", od: "ପିଏସୟୁ ଓ ଶିଳ୍ପ" },
  healthcare: { en: "Healthcare", od: "ସ୍ୱାସ୍ଥ୍ୟସେବା" },
  education_research: { en: "Education & Research", od: "ଶିକ୍ଷା ଓ ଗବେଷଣା" },
  defence_police: { en: "Police & Defence", od: "ପୋଲିସ ଓ ପ୍ରତିରକ୍ଷା" },
  judiciary: { en: "Judiciary & Legal", od: "ନ୍ୟାୟପାଳିକା" },
  railway: { en: "Railway (ECoR)", od: "ରେଳବାଇ (ECoR)" },
  banking_insurance: { en: "Banking & Insurance", od: "ବ୍ୟାଙ୍କିଂ ଓ ବୀମା" },
  it_software: { en: "IT & Software", od: "ଆଇଟି ଓ ସଫ୍ଟୱେର୍" },
  private_sector: { en: "Private Industry & Corp", od: "ଘରୋଇ ଶିଳ୍ପ ଓ କର୍ପୋରେଟ୍" },
  central_govt: { en: "Central Govt (Odisha)", od: "କେନ୍ଦ୍ର ସରକାର (ଓଡ଼ିଶା)" },
};

export const ROLE_LABELS: Record<string, BilingualText> = {
  administrative: { en: "Admin & Officer", od: "ପ୍ରଶାସନିକ ଓ ଅଫିସର" },
  engineering: { en: "Engineering & Technical", od: "ଇଞ୍ଜିନିୟରିଂ ଓ ଟେକ୍ନିକାଲ" },
  medical: { en: "Medical & Nursing", od: "ସ୍ୱାସ୍ଥ୍ୟ ଓ ନର୍ସିଂ" },
  teaching: { en: "Teaching & Faculty", od: "ଶିକ୍ଷକତା" },
  police_defence: { en: "Police & Uniformed", od: "ପୋଲିସ ଓ ବାହିନୀ" },
  clerical: { en: "Clerk & Assistant", od: "କିରାଣୀ ଓ ସହାୟକ" },
  legal: { en: "Legal & Judiciary", od: "ଆଇନ ଓ ନ୍ୟାୟ" },
  railway_ops: { en: "Railway Operations", od: "ରେଳ ସେବା" },
  banking_finance: { en: "Banking & Finance", od: "ବ୍ୟାଙ୍କିଂ ଓ ଅର୍ଥ" },
  software_it: { en: "Software & IT", od: "ସଫ୍ଟୱେର୍ ଓ ଆଇଟି" },
  data_ai: { en: "Data, AI & Cloud", od: "ଡାଟା, ଏଆଇ ଓ କ୍ଲାଉଡ୍" },
  apprentice: { en: "Apprentice & Trainee", od: "ଆପ୍ରେଣ୍ଟିସ୍ ଓ ପ୍ରଶିକ୍ଷାର୍ଥୀ" },
  product_design: { en: "Product, Ops & Support", od: "ପ୍ରଡକ୍ଟ, ଅପ୍ସ ଓ ସପୋର୍ଟ" },
  general: { en: "General", od: "ସାଧାରଣ" },
};

export const QUALIFICATION_LABELS: Record<string, BilingualText> = {
  "10th": { en: "10th Pass", od: "ଦଶମ ପାସ୍" },
  "12th": { en: "12th / +2 Pass", od: "+୨ ପାସ୍" },
  iti_diploma: { en: "ITI / Diploma", od: "ଆଇଟିଆଇ / ଡିପ୍ଲୋମା" },
  graduate: { en: "Graduate", od: "ସ୍ନାତକ" },
  postgraduate: { en: "Postgraduate / PhD", od: "ସ୍ନାତକୋତ୍ତର / ପିଏଚଡି" },
  engineering: { en: "B.E. / B.Tech", od: "ବି.ଇ / ବି.ଟେକ୍" },
  medical: { en: "Medical / Nursing", od: "ମେଡିକାଲ / ନର୍ସିଂ" },
  any: { en: "Check Notice", od: "ବିଜ୍ଞପ୍ତି ଦେଖନ୍ତୁ" },
};

export const VERIFIED_PORTALS: JobPortalLink[] = [
  { key: "opsc", name: { en: "OPSC — Odisha Public Service Commission", od: "OPSC — ଓଡ଼ିଶା ଲୋକ ସେବା ଆୟୋଗ" }, url: "https://www.opsc.gov.in/", scope: "odisha", sector: "odisha_govt" },
  { key: "ossc", name: { en: "OSSC — Odisha Staff Selection Commission", od: "OSSC — ଓଡ଼ିଶା କର୍ମଚାରୀ ଚୟନ ଆୟୋଗ" }, url: "https://www.ossc.gov.in/", scope: "odisha", sector: "odisha_govt" },
  { key: "osssc", name: { en: "OSSSC — Subordinate Staff Selection", od: "OSSSC — ଅଧସ୍ତନ କର୍ମଚାରୀ ଚୟନ" }, url: "https://www.osssc.gov.in/", scope: "odisha", sector: "odisha_govt" },
  { key: "ousssc", name: { en: "Odisha Police & Uniformed Recruitment", od: "ଓଡ଼ିଶା ପୋଲିସ ଓ ବାହିନୀ ନିଯୁକ୍ତି" }, url: "https://ousssc.odisha.gov.in/", scope: "odisha", sector: "defence_police" },
  { key: "ohc", name: { en: "Orissa High Court Recruitment", od: "ଓଡ଼ିଶା ଉଚ୍ଚ ନ୍ୟାୟାଳୟ ନିଯୁକ୍ତି" }, url: "https://orissahighcourt.nic.in/", scope: "odisha", sector: "judiciary" },
  { key: "bse_odisha", name: { en: "BSE Odisha (OTET / Teacher)", od: "BSE ଓଡ଼ିଶା (OTET / ଶିକ୍ଷକ)" }, url: "https://www.bseodisha.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "nhm_odisha", name: { en: "NHM Odisha Health Recruitment", od: "NHM ଓଡ଼ିଶା ସ୍ୱାସ୍ଥ୍ୟ ନିଯୁକ୍ତି" }, url: "https://nhmodisha.gov.in/", scope: "odisha", sector: "healthcare" },
  { key: "dmet_odisha", name: { en: "DMET Odisha Medical Colleges", od: "DMET ଓଡ଼ିଶା ମେଡିକାଲ କଲେଜ" }, url: "https://www.dmetodisha.gov.in/", scope: "odisha", sector: "healthcare" },
  { key: "aiims_bbsr", name: { en: "AIIMS Bhubaneswar", od: "ଏମ୍ସ ଭୁବନେଶ୍ୱର" }, url: "https://aiimsbhubaneswar.nic.in/", scope: "odisha", sector: "healthcare" },
  { key: "nit_rkl", name: { en: "NIT Rourkela", od: "ଏନଆଇଟି ରାଉରକେଲା" }, url: "https://www.nitrkl.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "iit_bbs", name: { en: "IIT Bhubaneswar", od: "ଆଇଆଇଟି ଭୁବନେଶ୍ୱର" }, url: "https://www.iitbbs.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "iiser_bpr", name: { en: "IISER Berhampur", od: "ଆଇଆଇଏସଇଆର ବ୍ରହ୍ମପୁର" }, url: "https://www.iiserbpr.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "iim_sbp", name: { en: "IIM Sambalpur", od: "ଆଇଆଇଏମ ସମ୍ବଲପୁର" }, url: "https://iimsambalpur.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "niser", name: { en: "NISER Bhubaneswar", od: "ନାଇଜର ଭୁବନେଶ୍ୱର" }, url: "https://www.niser.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "vssut", name: { en: "VSSUT Burla", od: "ଭିଏସଏସୟୁଟି ବୁର୍ଲା" }, url: "https://www.vssut.ac.in/", scope: "odisha", sector: "education_research" },
  { key: "crri", name: { en: "ICAR-CRRI Cuttack", od: "ICAR-CRRI କଟକ" }, url: "https://icar-crri.in/", scope: "odisha", sector: "education_research" },
  { key: "optcl", name: { en: "OPTCL — Odisha Power Transmission", od: "OPTCL — ଓଡ଼ିଶା ପାୱାର ଟ୍ରାନ୍ସମିସନ" }, url: "https://optcl.co.in/", scope: "odisha", sector: "psu" },
  { key: "ohpc", name: { en: "OHPC — Hydro Power Corporation", od: "OHPC — ଜଳ ବିଦ୍ୟୁତ ନିଗମ" }, url: "https://www.ohpcltd.com/", scope: "odisha", sector: "psu" },
  { key: "omc", name: { en: "OMC — Odisha Mining Corporation", od: "OMC — ଓଡ଼ିଶା ଖଣି ନିଗମ" }, url: "https://omcltd.in/", scope: "odisha", sector: "psu" },
  { key: "nalco", name: { en: "NALCO India Careers", od: "ନାଲକୋ ଇଣ୍ଡିଆ କ୍ୟାରିଅର" }, url: "https://www.nalcoindia.com/", scope: "odisha", sector: "psu" },
  { key: "mcl", name: { en: "MCL — Mahanadi Coalfields Ltd.", od: "MCL — ମହାନଦୀ କୋଲଫିଲ୍ଡ୍ସ" }, url: "https://www.mahanadicoal.in/", scope: "odisha", sector: "psu" },
  { key: "sail_rsp", name: { en: "SAIL Rourkela Steel Plant", od: "ସେଲ୍ ରାଉରକେଲା ଷ୍ଟିଲ୍ ପ୍ଲାଣ୍ଟ" }, url: "https://sailcareers.com/", scope: "odisha", sector: "psu" },
  { key: "ppa", name: { en: "Paradip Port Authority", od: "ପାରାଦୀପ ବନ୍ଦର କର୍ତ୍ତୃପକ୍ଷ" }, url: "https://paradipport.gov.in/", scope: "odisha", sector: "psu" },
  { key: "rrc_ecor", name: { en: "East Coast Railway / RRC Bhubaneswar", od: "ପୂର୍ବତଟ ରେଳବାଇ / RRC ଭୁବନେଶ୍ୱର" }, url: "https://rrcbbs.org.in/", scope: "odisha", sector: "railway" },
  { key: "ocac", name: { en: "OCAC — Odisha IT Agency", od: "OCAC — ଓଡ଼ିଶା ଆଇଟି ସଂସ୍ଥା" }, url: "https://www.ocac.in/", scope: "odisha", sector: "it_software" },
  { key: "csm_tech", name: { en: "CSM Technologies (Bhubaneswar)", od: "CSM ଟେକ୍ନୋଲୋଜିଜ୍ (ଭୁବନେଶ୍ୱର)" }, url: "https://www.csm.tech/explore-openings", scope: "odisha", sector: "it_software" },
  { key: "tatwa", name: { en: "TATWA Technologies (Bhubaneswar)", od: "TATWA ଟେକ୍ନୋଲୋଜିଜ୍ (ଭୁବନେଶ୍ୱର)" }, url: "https://www.tatwa.com/careers", scope: "odisha", sector: "it_software" },
  { key: "mindfire", name: { en: "Mindfire Solutions (Bhubaneswar)", od: "ମାଇଣ୍ଡଫାୟାର ସଲ୍ୟୁସନ୍ସ (ଭୁବନେଶ୍ୱର)" }, url: "https://apply.mindfiresolutions.com/", scope: "odisha", sector: "it_software" },
  { key: "esspl", name: { en: "ESSPL (Bhubaneswar HQ)", od: "ESSPL (ଭୁବନେଶ୍ୱର ମୁଖ୍ୟାଳୟ)" }, url: "https://www.esspl.com/career/", scope: "odisha", sector: "it_software" },
  { key: "infosys", name: { en: "Infosys Careers (Bhubaneswar DC)", od: "ଇନଫୋସିସ୍ କ୍ୟାରିଅର (ଭୁବନେଶ୍ୱର)" }, url: "https://www.infosys.com/careers.html", scope: "odisha", sector: "it_software" },
  { key: "tcs", name: { en: "TCS Careers (Bhubaneswar Center)", od: "ଟିସିଏସ୍ କ୍ୟାରିଅର (ଭୁବନେଶ୍ୱର)" }, url: "https://www.tcs.com/careers", scope: "odisha", sector: "it_software" },
  { key: "wipro", name: { en: "Wipro Careers (Odisha)", od: "ୱିପ୍ରୋ କ୍ୟାରିଅର (ଓଡ଼ିଶା)" }, url: "https://careers.wipro.com/", scope: "odisha", sector: "it_software" },
  { key: "ltimindtree", name: { en: "LTIMindtree Careers (Bhubaneswar)", od: "LTIMindtree କ୍ୟାରିଅର (ଭୁବନେଶ୍ୱର)" }, url: "https://www.ltimindtree.com/careers/", scope: "odisha", sector: "it_software" },
  { key: "techmahindra", name: { en: "Tech Mahindra Careers (Bhubaneswar)", od: "ଟେକ୍ ମହିନ୍ଦ୍ରା କ୍ୟାରିଅର (ଭୁବନେଶ୍ୱର)" }, url: "https://careers.techmahindra.com/", scope: "odisha", sector: "it_software" },
  { key: "deloitte", name: { en: "Deloitte India Careers", od: "ଡେଲଏଟ୍ ଇଣ୍ଡିଆ କ୍ୟାରିଅର" }, url: "https://www2.deloitte.com/in/en/careers.html", scope: "odisha", sector: "it_software" },
  { key: "tata_steel", name: { en: "Tata Steel (Kalinganagar / Odisha)", od: "ଟାଟା ଷ୍ଟିଲ୍ (କଳିଙ୍ଗନଗର)" }, url: "https://tatasteel.ripplehire.com/", scope: "odisha", sector: "private_sector" },
  { key: "vedanta", name: { en: "Vedanta Ltd. (Jharsuguda / Lanjigarh)", od: "ବେଦାନ୍ତ (ଝାରସୁଗୁଡ଼ା)" }, url: "https://www.vedantalimited.com/", scope: "odisha", sector: "private_sector" },
  { key: "jindal_angul", name: { en: "Jindal Steel & Power (Angul)", od: "ଜିନ୍ଦଲ ଷ୍ଟିଲ୍ (ଅନୁଗୁଳ)" }, url: "https://www.jindalsteel.in/", scope: "odisha", sector: "private_sector" },
  { key: "amns_paradip", name: { en: "AM/NS India (Paradip)", od: "AM/NS ଇଣ୍ଡିଆ (ପାରାଦୀପ)" }, url: "https://www.amns.in/", scope: "odisha", sector: "private_sector" },
  { key: "apollo_bbsr", name: { en: "Apollo Hospitals (Bhubaneswar)", od: "ଆପୋଲୋ ହସ୍ପିଟାଲ୍ (ଭୁବନେଶ୍ୱର)" }, url: "https://www.apollohospitals.com/careers/", scope: "odisha", sector: "private_sector" },
  { key: "kims_bbsr", name: { en: "KIMS Hospital (Bhubaneswar)", od: "କିମ୍ସ ହସ୍ପିଟାଲ୍ (ଭୁବନେଶ୍ୱର)" }, url: "https://kims.kiit.ac.in/career/", scope: "odisha", sector: "private_sector" },
  { key: "sum_hospital", name: { en: "SUM Ultimate Medicare (BBSR)", od: "ସମ୍ ଅଲ୍ଟିମେଟ୍ (ଭୁବନେଶ୍ୱର)" }, url: "https://www.soahospitals.com/", scope: "odisha", sector: "private_sector" },
  { key: "utkal_hospital", name: { en: "Utkal Hospital (Bhubaneswar)", od: "ଉତ୍କଳ ହସ୍ପିଟାଲ୍ (ଭୁବନେଶ୍ୱର)" }, url: "https://utkalhospital.com/", scope: "odisha", sector: "private_sector" },
  { key: "hdfc_bank", name: { en: "HDFC Bank Careers (Odisha)", od: "HDFC ବ୍ୟାଙ୍କ କ୍ୟାରିଅର" }, url: "https://www.hdfcbank.com/aboutus/reliable-banking/careers", scope: "odisha", sector: "private_sector" },
  { key: "icici_bank", name: { en: "ICICI Bank Careers (Odisha)", od: "ICICI ବ୍ୟାଙ୍କ କ୍ୟାରିଅର" }, url: "https://www.icicibank.com/careers", scope: "odisha", sector: "private_sector" },
  { key: "axis_bank", name: { en: "Axis Bank Careers (Odisha)", od: "Axis ବ୍ୟାଙ୍କ କ୍ୟାରିଅର" }, url: "https://www.axisbank.com/careers", scope: "odisha", sector: "private_sector" },
  { key: "kotak_bank", name: { en: "Kotak Mahindra Bank Careers", od: "କୋଟକ୍ ବ୍ୟାଙ୍କ କ୍ୟାରିଅର" }, url: "https://www.kotak.com/en/about-us/careers.html", scope: "odisha", sector: "private_sector" },
  { key: "bandhan_bank", name: { en: "Bandhan Bank Careers (Odisha)", od: "ବନ୍ଧନ ବ୍ୟାଙ୍କ କ୍ୟାରିଅର" }, url: "https://bandhanbank.com/careers", scope: "odisha", sector: "private_sector" },
  { key: "mayfair", name: { en: "Mayfair Hotels & Resorts (Odisha)", od: "ମେଫେୟାର ହୋଟେଲ୍ସ (ଓଡ଼ିଶା)" }, url: "https://www.mayfairhotels.com/careers", scope: "odisha", sector: "private_sector" },
];

function mkJob(
  id: number,
  url: string,
  title: string,
  organization: string,
  summary: string,
  source_name: string,
  official_url: string,
  sector: string,
  role_category: string,
  qualification: string,
  opts: Partial<JobListingItem> = {}
): JobListingItem {
  return {
    id,
    url,
    title,
    organization,
    summary,
    source_name,
    official_url,
    advt_no: opts.advt_no ?? null,
    scope: "odisha",
    employment_type:
      opts.employment_type ??
      (sector === "it_software" || sector === "private_sector" ? "private" : "govt"),
    sector,
    sector_label: SECTOR_LABELS[sector] ?? SECTOR_LABELS.odisha_govt,
    role_category,
    role_label: ROLE_LABELS[role_category] ?? ROLE_LABELS.general,
    qualification,
    qualification_label: QUALIFICATION_LABELS[qualification] ?? QUALIFICATION_LABELS.any,
    district_slug: opts.district_slug ?? null,
    vacancies: opts.vacancies ?? null,
    age_min: opts.age_min ?? null,
    age_max: opts.age_max ?? null,
    salary_info: opts.salary_info ?? null,
    apply_mode: opts.apply_mode ?? "online",
    status: opts.status ?? "open",
    start_date: opts.start_date ?? null,
    last_date: opts.last_date ?? null,
    exam_date: opts.exam_date ?? null,
    is_verified: true,
    is_featured: Boolean(opts.is_featured),
    published_at: opts.published_at ?? "2026-12-26T10:00:00Z",
  };
}

export const VERIFIED_JOBS_SNAPSHOT: JobListingItem[] = [
  mkJob(-1, "https://www.ossc.gov.in/#cglre-2026", "OSSC CGLRE 2026 — Group B & C (Junior Assistant, Auditor, Inspector & WEO)", "Odisha Staff Selection Commission (OSSC)", "Indicative notice for 1,133 (+11 provisional) Group B & C vacancies including Junior Assistant, Auditor, Inspector of Supplies, WEO, and GPDO.", "OSSC Official Portal", "https://www.ossc.gov.in/", "odisha_govt", "administrative", "graduate", { advt_no: "CGLRE-2026", vacancies: 1133, age_min: 21, age_max: 42, salary_info: "ORSP Level (Group B & C)", is_featured: true, published_at: "2026-12-23T10:00:00Z" }),
  mkJob(-2, "https://www.ossc.gov.in/#ctsre-2026-4717", "OSSC CTSRE-2026 — Junior Engineer (Civil) & Architectural Assistant", "Odisha Staff Selection Commission (OSSC)", "294 Group-B posts (285 JE Civil, 9 Architectural Assistant). Diploma in Civil Engg / Architectural Assistantship with Odia required. Final submission by 4 Feb 2027.", "OSSC Official Portal", "https://www.ossc.gov.in/", "odisha_govt", "engineering", "iti_diploma", { advt_no: "4717/OSSC", vacancies: 294, age_min: 21, age_max: 42, start_date: "2027-01-02", last_date: "2027-02-01", status: "upcoming", is_featured: true }),
  mkJob(-3, "https://www.ossc.gov.in/#cglre-specialist-2026", "OSSC CGLRE Specialist-2026 — Statistical, Technical & Field Posts", "Odisha Staff Selection Commission (OSSC)", "77 Group-B specialist vacancies (Pay Level-9): Statistical Investigator (28), Technical Asst (25), Field Asst (17), Legal Metrology (4), Physiotherapist (2).", "OSSC Official Portal", "https://www.ossc.gov.in/", "odisha_govt", "engineering", "graduate", { advt_no: "CGLRE Specialist-2026", vacancies: 77, age_min: 21, age_max: 42, salary_info: "Pay Level-9 (ORSP)" }),
  mkJob(-4, "https://www.ossc.gov.in/#nursing-tutor-2026-4668", "OSSC Nursing Tutor Recruitment 2026 (Group-B)", "Odisha Staff Selection Commission (OSSC)", "197 Group-B Nursing Tutor vacancies (65 women). Pay Level-9 (₹35,400 basic). Requires M.Sc. Nursing qualification.", "OSSC Official Portal", "https://www.ossc.gov.in/", "healthcare", "medical", "medical", { advt_no: "4668/OSSC", vacancies: 197, age_min: 21, age_max: 42, salary_info: "Pay Level-9 (₹35,400 basic)" }),
  mkJob(-5, "https://www.ossc.gov.in/#asst-lecturer-4687", "OSSC Assistant Lecturer & Instructor Recruitment 2027 (Group-B)", "Odisha Staff Selection Commission (OSSC)", "18 Group-B posts under Odia Language, Literature & Culture Dept: 9 Assistant Lecturers & 9 Instructors. Registration 5 Jan–4 Feb 2027.", "OSSC Official Portal", "https://www.ossc.gov.in/", "education_research", "teaching", "graduate", { advt_no: "IIE-94/2026-4687/OSSC", district_slug: "khordha", vacancies: 18, age_min: 21, age_max: 42, start_date: "2027-01-05", last_date: "2027-02-04", status: "upcoming" }),
  mkJob(-6, "https://www.opsc.gov.in/#aso-home-2026-15", "OPSC Assistant Section Officer (ASO) — Home Department", "Odisha Public Service Commission (OPSC)", "340 Group-B ASO vacancies (114 women). Written exam scheduled 17 Jan 2027 (admit cards from 6 Jan 2027).", "OPSC Official Portal", "https://www.opsc.gov.in/", "odisha_govt", "administrative", "graduate", { advt_no: "15 of 2026-27", district_slug: "khordha", vacancies: 340, age_min: 21, age_max: 42, exam_date: "2027-01-17", status: "exam_scheduled", is_featured: true }),
  mkJob(-7, "https://www.opsc.gov.in/#ocs-2026", "OPSC Odisha Civil Services (OCS) — Revised Group A & B Posts", "Odisha Public Service Commission (OPSC)", "465 revised Group A & B vacancies across OAS, OFS, OPS, and allied state services. Check opsc.gov.in for schedule updates.", "OPSC Official Portal", "https://www.opsc.gov.in/", "odisha_govt", "administrative", "graduate", { advt_no: "OPSC OCS", vacancies: 465, age_min: 21, age_max: 42 }),
  mkJob(-8, "https://www.opsc.gov.in/#imo-exam-2027", "OPSC Insurance Medical Officer (IMO) — Written Exam Schedule", "Odisha Public Service Commission (OPSC)", "OPSC Insurance Medical Officer written exam scheduled for 21 Feb 2027. Check opsc.gov.in for admission certificate.", "OPSC Official Portal", "https://www.opsc.gov.in/", "healthcare", "medical", "medical", { exam_date: "2027-02-21", status: "exam_scheduled" }),
  mkJob(-9, "https://www.osssc.gov.in/#ophthalmic-officer-2026", "OSSSC Ophthalmic Officer 2026 (District Cadre Group-C)", "Odisha Subordinate Staff Selection Commission (OSSSC)", "238 Group-C district cadre posts. +2 Science + 2-yr Ophthalmic course required. Final submission extended to 31 Dec 2026.", "OSSSC Official Portal", "https://www.osssc.gov.in/", "healthcare", "medical", "iti_diploma", { advt_no: "OSSSC-OO-2026", vacancies: 238, age_min: 21, age_max: 42, last_date: "2026-12-31", is_featured: true }),
  mkJob(-10, "https://ousssc.odisha.gov.in/#01-cre-2026", "Odisha Police Combined Uniformed Services — 7,268 Posts (01-CRE-2026)", "OUSSSC / Odisha Police", "Combined recruitment for Constable (Civil), Communication, OISF, Firefighter, Driver, and Traffic Constable. Age limits 18–32 by post.", "OUSSSC Official Portal", "https://ousssc.odisha.gov.in/", "defence_police", "police_defence", "12th", { advt_no: "01-CRE-2026", vacancies: 7268, age_min: 18, age_max: 32, status: "exam_scheduled", is_featured: true }),
  mkJob(-11, "https://optcl.co.in/#mppr-05-2026-27", "OPTCL Trainee Recruitment 2027 — 229 MT, JMT, JSA & JMOT Posts", "Odisha Power Transmission Corp. Ltd. (OPTCL)", "Short notice (MPP&R-05/2026-27): MT (17), JMT Electrical/Telecom (98), JSA Trainee (14), JMOT (100). Odia mandatory.", "OPTCL Official Portal", "https://optcl.co.in/", "psu", "engineering", "iti_diploma", { advt_no: "MPP&R-05/2026-27", vacancies: 229, age_min: 18, age_max: 32, status: "upcoming", is_featured: true, published_at: "2026-12-29T09:00:00Z" }),
  mkJob(-12, "https://www.nalcoindia.com/#exec-10260613", "NALCO Executive Recruitment 2027 (DM, Manager, Sr. Manager & DGM)", "National Aluminium Company Ltd. (NALCO)", "51 executive posts across Finance, HR, CS, Mech, Elec, Civil, E&I, Mining, and Chemical. Upper age 35–48 by grade.", "NALCO Careers", "https://www.nalcoindia.com/", "psu", "engineering", "engineering", { advt_no: "10260613", district_slug: "anugul", vacancies: 51, age_max: 48, start_date: "2026-12-30", last_date: "2027-01-19", status: "upcoming", is_featured: true, published_at: "2026-12-28T10:00:00Z" }),
  mkJob(-13, "https://aiimsbhubaneswar.nic.in/#sr-non-academic-2027", "AIIMS Bhubaneswar Senior Resident (Non-Academic) — 87 Posts", "AIIMS Bhubaneswar", "87 Non-Academic Senior Resident positions. MBBS with MD/MS/DNB/DM/M.Ch required. Online applications close 4 Jan 2027.", "AIIMS Bhubaneswar", "https://aiimsbhubaneswar.nic.in/", "healthcare", "medical", "medical", { district_slug: "khordha", vacancies: 87, age_max: 45, last_date: "2027-01-04", is_featured: true }),
  mkJob(-14, "https://aiimsbhubaneswar.nic.in/#icmr-pts-ii-jan-2027", "AIIMS Bhubaneswar — Project Technical Support-II (ICMR Walk-In)", "AIIMS Bhubaneswar", "Walk-in interview on 5 Jan 2027 at College of Nursing, AIIMS Bhubaneswar. Emoluments: ₹20,000/month + HRA.", "AIIMS Bhubaneswar", "https://aiimsbhubaneswar.nic.in/", "healthcare", "medical", "graduate", { district_slug: "khordha", vacancies: 1, salary_info: "₹20,000/month + HRA", apply_mode: "walk_in", last_date: "2027-01-05" }),
  mkJob(-15, "https://rep.iitbbs.ac.in/#recruitment-jan-2027", "IIT Bhubaneswar REP — Heads, Junior Engineer, Executive & MTS", "IIT Bhubaneswar Research & Entrepreneurship Park", "6 posts: Heads (max 45), Junior Engineer (max 38), Executive (max 35), MTS (10th pass, max 30). Closes 4 Jan 2027.", "IIT Bhubaneswar REP", "https://rep.iitbbs.ac.in/", "education_research", "engineering", "graduate", { district_slug: "khordha", vacancies: 6, age_min: 18, age_max: 45, last_date: "2027-01-04" }),
  mkJob(-16, "https://www.iiserbpr.ac.in/#dofa-2026-01", "IISER Berhampur Faculty Recruitment (Assistant / Associate / Professor)", "IISER Berhampur", "Faculty recruitment (Advt. IISERBPR/DOFA/2026/01) across Biological, Math, and Computer Sciences. Closes 7 Jan 2027.", "IISER Berhampur", "https://www.iiserbpr.ac.in/", "education_research", "teaching", "postgraduate", { advt_no: "IISERBPR/DOFA/2026/01", district_slug: "ganjam", last_date: "2027-01-07" }),
  mkJob(-17, "https://iimsambalpur.ac.in/#non-teaching-dec-2026", "IIM Sambalpur Non-Teaching — Assistant Admin Officer & Assistants", "Indian Institute of Management (IIM) Sambalpur", "Assistant Administrative Officer (Accounts, HR, MDP, Programs) & Admin Assistants. Closes 11 Jan 2027.", "IIM Sambalpur", "https://iimsambalpur.ac.in/", "education_research", "administrative", "graduate", { advt_no: "ADVT/IIMSBP/2026/Dec/17", district_slug: "sambalpur", last_date: "2027-01-11" }),
  mkJob(-18, "https://www.niser.ac.in/#dca-2027", "NISER Bhubaneswar — Deputy Controller of Accounts", "NISER Bhubaneswar", "Regular financial/admin officer opening at Jatni, Khordha. Closing in Feb 2027 — check niser.ac.in for exact date.", "NISER Bhubaneswar", "https://www.niser.ac.in/", "education_research", "banking_finance", "postgraduate", { district_slug: "khordha", vacancies: 1 }),
  mkJob(-19, "https://www.nitrkl.ac.in/#adhoc-faculty-spring-2027", "NIT Rourkela Ad-hoc Faculty Recruitment (Spring 2027 Semester)", "NIT Rourkela", "Ad-hoc faculty openings in School of Management & Mathematics. Application/walk-in windows run 3–5 Jan 2027.", "NIT Rourkela Official", "https://www.nitrkl.ac.in/", "education_research", "teaching", "postgraduate", { district_slug: "sundargarh", apply_mode: "walk_in", last_date: "2027-01-05" }),
  mkJob(-20, "https://www.vssut.ac.in/#vssut-assist-ceo-2027", "VSSUT Burla — Chief Executive Officer (VSSUT-ASSIST Incubator)", "VSSUT Burla", "Contractual CEO position under VSSUT-ASSIST Technology Business Incubator. Offline application closes 7 Jan 2027.", "VSSUT Burla", "https://www.vssut.ac.in/", "education_research", "administrative", "postgraduate", { district_slug: "sambalpur", vacancies: 1, apply_mode: "offline", last_date: "2027-01-07" }),
  mkJob(-21, "https://icar-crri.in/#yp-ii-jan-2027", "ICAR-CRRI Cuttack — Young Professional-I/II & Project Posts", "ICAR-Central Rice Research Institute (CRRI), Cuttack", "Walk-in interviews and project roles (YP-I/II, AFO) in Cuttack. Schedule runs through 7 Jan 2027.", "ICAR-CRRI Cuttack", "https://icar-crri.in/", "education_research", "administrative", "graduate", { district_slug: "cuttack", apply_mode: "walk_in", last_date: "2027-01-07" }),
  mkJob(-22, "https://kendrapada.odisha.gov.in/#nhm-jan-2027", "NHM Kendrapada — Medical Officers, Optometrists, Dental Tech & Yoga", "CDM&PHO / NHM Kendrapada", "District health recruitment: Medical Officers, Paediatricians, Optometrists, Dental Technicians & Yoga Instructors. By 12 Jan 2027.", "Kendrapada District Portal", "https://kendrapada.odisha.gov.in/", "healthcare", "medical", "medical", { district_slug: "kendrapara", apply_mode: "walk_in", last_date: "2027-01-12" }),
  mkJob(-23, "https://kalahandi.odisha.gov.in/#samagra-shiksha-srp-120", "Samagra Shiksha Kalahandi — 120 Resource Person (SRP) Posts", "Samagra Shiksha, Kalahandi", "120 Secondary Stage Resource Person posts for serving Govt. TGTs of Kalahandi district. Offline closes 15 Jan 2027.", "Kalahandi District Portal", "https://kalahandi.odisha.gov.in/", "education_research", "teaching", "graduate", { district_slug: "kalahandi", vacancies: 120, apply_mode: "offline", last_date: "2027-01-15" }),
  mkJob(-24, "https://boudh.odisha.gov.in/#jogana-sahayaka-jan-2027", "Panchayat Samiti Boudh — Jogana Sahayaka (Supply Assistant)", "Panchayat Samiti, Boudh", "Offline district recruitment for Jogana Sahayaka (Supply Assistant) in Boudh. Closes 20 Jan 2027.", "Boudh District Portal", "https://boudh.odisha.gov.in/", "odisha_govt", "clerical", "10th", { district_slug: "baudh", apply_mode: "offline", last_date: "2027-01-20" }),
  mkJob(-25, "https://khurda.dcourts.gov.in/#ftsc-advt-07", "District Court Khurda (Bhubaneswar) — Steno, Typist & Junior Clerk", "District Court, Khurda (FTSC)", "5 contractual re-engagement posts for retired ministerial staff (max age 70). Offline apply by 20 Jan 2027.", "District Court Khurda", "https://khurda.dcourts.gov.in/", "judiciary", "clerical", "any", { advt_no: "Advt. 07 (FTSC)", district_slug: "khordha", vacancies: 5, age_max: 70, apply_mode: "offline", last_date: "2027-01-20" }),
  mkJob(-26, "https://orissahighcourt.nic.in/#law-reporter-2027", "Orissa High Court, Cuttack — Law Reporter Recruitment 2027", "Orissa High Court, Cuttack", "Offline recruitment for Law Reporter position at High Court of Orissa, Cuttack. Submit by 10 Jan 2027.", "Orissa High Court", "https://orissahighcourt.nic.in/", "judiciary", "legal", "graduate", { district_slug: "cuttack", vacancies: 1, apply_mode: "offline", last_date: "2027-01-10" }),
  mkJob(-27, "https://ipr.odisha.gov.in/#cic-sic-2027", "Govt. of Odisha I&PR — Chief Information Commissioner & SIC", "Information & Public Relations Dept., Odisha", "Statutory recruitment for State Chief Information Commissioner & SIC. Closing 2 Jan 2027.", "Odisha I&PR Portal", "https://ipr.odisha.gov.in/", "odisha_govt", "administrative", "postgraduate", { district_slug: "khordha", vacancies: 2, apply_mode: "offline", last_date: "2027-01-02" }),
  mkJob(-28, "https://ganjam.odisha.gov.in/#aps-gopalpur-2027", "Army Public School Gopalpur (Ganjam) — PGT, TGT, PRT & Staff", "Army Public School, Gopalpur", "Teaching and non-teaching openings (PGT, TGT, PRT, Lab Asst, Accountant). Last date 23 Jan 2027.", "APS Gopalpur / Ganjam", "https://www.awesindia.com/", "defence_police", "teaching", "graduate", { district_slug: "ganjam", apply_mode: "offline", last_date: "2027-01-23" }),
  mkJob(-29, "https://www.bseodisha.ac.in/#otet-2027", "BSE Odisha — OTET 2027 (Odisha Teacher Eligibility Test)", "Board of Secondary Education (BSE), Odisha", "Odisha Teacher Eligibility Test scheduled for 31 Jan 2027. Check bseodisha.ac.in for admit cards & instructions.", "BSE Odisha Official", "https://www.bseodisha.ac.in/", "education_research", "teaching", "graduate", { advt_no: "OTET-2027", district_slug: "cuttack", exam_date: "2027-01-31", status: "exam_scheduled" }),
  mkJob(-30, "https://rrcbbs.org.in/#rrb-ntpc-2027-odisha", "RRB NTPC UG CBT-1 (CEN 07/2026) — East Coast Railway / Odisha", "RRB / RRC Bhubaneswar", "CBT-1 exam schedule for Odisha & ECoR zone candidates: 2, 4–9, and 11 Jan 2027.", "RRB / RRC Bhubaneswar", "https://rrcbbs.org.in/", "railway", "railway_ops", "12th", { advt_no: "CEN 07/2026", district_slug: "khordha", exam_date: "2027-01-02", status: "exam_scheduled" }),
  mkJob(-31, "https://www.csm.tech/job-details/java-tech-lead-jl001", "CSM Technologies — Java Tech Lead (Bhubaneswar)", "CSM Technologies", "Live Bhubaneswar opening (Ref. JL001, 1 post). 8–12 yrs experience in Java, Spring Boot, and enterprise architecture. Posted 21 Dec 2026.", "CSM Technologies Careers", "https://www.csm.tech/job-details/java-tech-lead-jl001", "it_software", "software_it", "engineering", { advt_no: "JL001", district_slug: "khordha", vacancies: 1, salary_info: "8–12 yrs · BE/B.Tech/MCA", is_featured: true, published_at: "2026-12-21T10:00:00Z" }),
  mkJob(-32, "https://www.tatwa.com/apply-now.php?position=Azure%20Integration%20Services%20Engineer", "TATWA Technologies — Azure Integration Services Engineer", "TATWA Technologies", "Bhubaneswar role (min 2+ yrs). JavaScript/TypeScript, Azure Event Hubs, ARM/Terraform/Bicep, CI/CD pipelines, and API integration.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "data_ai", "engineering", { district_slug: "khordha", salary_info: "2+ yrs · Bhubaneswar", is_featured: true, published_at: "2026-12-27T10:00:00Z" }),
  mkJob(-33, "https://www.tatwa.com/apply-now.php?position=Senior%20Azure%20Integration%20Developer", "TATWA Technologies — Senior Azure Integration Developer", "TATWA Technologies", "7+ yrs experience. Locations: Bhubaneswar / Noida / Hyderabad. Notice period max 1 month.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "data_ai", "engineering", { district_slug: "khordha", salary_info: "7+ yrs · Notice ≤ 1 month", published_at: "2026-12-26T10:00:00Z" }),
  mkJob(-34, "https://www.tatwa.com/apply-now.php?position=Data%20Engineer", "TATWA Technologies — Data Engineer (Bhubaneswar)", "TATWA Technologies", "Bhubaneswar opening (min 4+ yrs). SQL optimization, DBT Core/Cloud, Power BI/DAX, Azure DevOps, GitHub Actions, and data governance.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "data_ai", "engineering", { district_slug: "khordha", salary_info: "4+ yrs · Bhubaneswar", is_featured: true, published_at: "2026-12-27T09:00:00Z" }),
  mkJob(-35, "https://www.tatwa.com/apply-now.php?position=IBM%20Planning%20Analytics%20/%20TM1%20Consultant", "TATWA Technologies — IBM Planning Analytics / TM1 Consultant", "TATWA Technologies", "Bhubaneswar opening (min 5+ yrs). IBM Planning Analytics, budgeting/forecasting, SQL, ETL, and REST APIs.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "data_ai", "graduate", { district_slug: "khordha", salary_info: "5+ yrs · Bhubaneswar", published_at: "2026-12-25T11:00:00Z" }),
  mkJob(-36, "https://www.tatwa.com/apply-now.php?position=Senior%20Service%20Desk%20Analyst", "TATWA Technologies — Senior Service Desk Analyst", "TATWA Technologies", "Bhubaneswar opening (3–5+ yrs). ITIL 4 Foundation, ITSM/ticketing tools, remote support, RMM monitoring, and Intune/Autopilot.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "product_design", "graduate", { district_slug: "khordha", salary_info: "3–5+ yrs · Bhubaneswar", published_at: "2026-12-25T09:00:00Z" }),
  mkJob(-37, "https://www.tatwa.com/apply-now.php?position=Manager%20%E2%80%93%20IT%20Sales", "TATWA Technologies — Manager, IT Sales (Bhubaneswar)", "TATWA Technologies", "Bhubaneswar opening (6–8 yrs). IT/application/services sales and enterprise business development.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "product_design", "graduate", { district_slug: "khordha", salary_info: "6–8 yrs · Bhubaneswar", published_at: "2026-12-24T11:00:00Z" }),
  mkJob(-38, "https://www.tatwa.com/careers#node-js-developer", "TATWA Technologies — Node.js Developer (Bhubaneswar)", "TATWA Technologies", "Bhubaneswar opening (2–5 yrs). Node.js, Express.js, React/Angular, Redux, AWS, and serverless cloud development.", "TATWA Technologies Careers", "https://www.tatwa.com/careers", "it_software", "software_it", "engineering", { district_slug: "khordha", salary_info: "2–5 yrs · Bhubaneswar", is_featured: true, published_at: "2026-12-28T08:00:00Z" }),
  mkJob(-39, "https://apply.mindfiresolutions.com/#ai-ml-engineer", "Mindfire Solutions — AI/ML Engineer (Bhubaneswar / Remote)", "Mindfire Solutions", "2–4 yrs experience focusing on Generative AI, LLMs, and agentic AI workflows. Apply via Mindfire Solutions careers portal.", "Mindfire Solutions Careers", "https://apply.mindfiresolutions.com/", "it_software", "data_ai", "engineering", { district_slug: "khordha", salary_info: "2–4 yrs · GenAI / LLMs", is_featured: true, published_at: "2026-12-28T07:00:00Z" }),
  mkJob(-40, "https://apply.mindfiresolutions.com/#sr-java-fullstack", "Mindfire Solutions — Senior Java Full Stack Engineer (Bhubaneswar)", "Mindfire Solutions", "4–6 yrs experience in Java, Spring, full-stack web architecture, and modern cloud engineering in Bhubaneswar.", "Mindfire Solutions Careers", "https://apply.mindfiresolutions.com/", "it_software", "software_it", "engineering", { district_slug: "khordha", salary_info: "4–6 yrs · Java / Spring / Cloud", is_featured: true, published_at: "2026-12-27T12:00:00Z" }),
  mkJob(-41, "https://apply.mindfiresolutions.com/#bde-fresher-bbsr", "Mindfire Solutions — Business Development Executive (Freshers, BBSR)", "Mindfire Solutions", "0–1 yrs experience (freshers eligible) for technology sales and IT services outreach out of Bhubaneswar.", "Mindfire Solutions Careers", "https://apply.mindfiresolutions.com/", "it_software", "product_design", "graduate", { district_slug: "khordha", salary_info: "0–1 yrs (Freshers) · Bhubaneswar", published_at: "2026-12-26T11:00:00Z" }),
  mkJob(-42, "https://tatasteel.ripplehire.com/#odisha-kalinganagar", "Tata Steel (Kalinganagar & Meramandali) — Engineers, GET/JET & Safety", "Tata Steel Ltd.", "Ongoing hiring for Odisha plants across Electrical/Mechanical Maintenance, Operations, Safety, and GET/JET tracks.", "Tata Steel Official Careers", "https://tatasteel.ripplehire.com/", "private_sector", "engineering", "engineering", { advt_no: "Rolling Intake", district_slug: "jajpur", salary_info: "Private Steel Plant · Free Apply", employment_type: "private", is_featured: true, published_at: "2026-12-28T06:00:00Z" }),
  mkJob(-43, "https://vhr.darwinbox.in/#vedanta-jharsuguda-lanjigarh", "Vedanta Ltd. (Jharsuguda & Lanjigarh) — GET, Plant Ops & Technical Roles", "Vedanta Limited", "Continuous talent hiring for Odisha aluminium & power plants (GET, Management Trainees, V-Tech/V-Reach, plant engineers).", "Vedanta Official Careers", "https://www.vedantalimited.com/", "private_sector", "engineering", "engineering", { advt_no: "Rolling Intake", district_slug: "jharsuguda", salary_info: "Aluminium & Power · Odisha Plants", employment_type: "private", is_featured: true, published_at: "2026-12-27T06:00:00Z" }),
  mkJob(-44, "https://www.jindalsteel.in/#angul-careers", "Jindal Steel & Power (Angul) — Electrical, Mechanical, Safety & Projects", "Jindal Steel & Power", "Integrated steel plant hiring in Central Electrical (EHV/GIS), Mechanical Maintenance, Projects, Safety & internships.", "Jindal Steel Official Careers", "https://www.jindalsteel.in/", "private_sector", "engineering", "engineering", { advt_no: "Rolling Intake", district_slug: "anugul", salary_info: "Integrated Steel Plant · Angul", employment_type: "private", published_at: "2026-12-26T05:00:00Z" }),
  mkJob(-45, "https://www.amns.in/#paradip-careers", "AM/NS India (Paradip) — GET, DET, Operations & Maintenance", "ArcelorMittal Nippon Steel India", "Paradip pellet plant & port complex hiring for Graduate/Diploma Engineer Trainees, Operations & Maintenance.", "AM/NS India Careers", "https://www.amns.in/", "private_sector", "engineering", "iti_diploma", { advt_no: "Rolling Intake", district_slug: "jagatsinghpur", salary_info: "Pellet Plant & Port · Paradip", employment_type: "private", published_at: "2026-12-25T05:00:00Z" }),
  mkJob(-46, "https://www.apollohospitals.com/careers/#bhubaneswar", "Apollo Hospitals Bhubaneswar — RMO, Staff Nurses, Lab Tech & Admin", "Apollo Hospitals", "Private multi-specialty hospital hiring in Bhubaneswar across RMOs, Consultants, Staff Nurses, Lab Technicians & Patient Care.", "Apollo Hospitals Careers", "https://www.apollohospitals.com/careers/", "healthcare", "medical", "medical", { advt_no: "Rolling Intake", district_slug: "khordha", salary_info: "Private Hospital · Bhubaneswar", employment_type: "private", published_at: "2026-12-27T04:00:00Z" }),
  mkJob(-47, "https://kims.kiit.ac.in/career/#kims-bbsr", "KIMS Hospital Bhubaneswar — Doctors, Nursing Faculty & Research Staff", "Kalinga Institute of Medical Sciences (KIMS)", "Private teaching hospital openings across Professors, Tutors, Nursing Faculty & project research roles (hrcell@kims.ac.in).", "KIMS Official Careers", "https://kims.kiit.ac.in/career/", "healthcare", "medical", "medical", { advt_no: "Rolling Intake", district_slug: "khordha", salary_info: "Private Teaching Hospital · BBSR", employment_type: "private", published_at: "2026-12-26T04:00:00Z" }),
  mkJob(-48, "https://www.soahospitals.com/#sum-ultimate-careers", "SUM Ultimate Medicare (Bhubaneswar) — Nurses, Resident Doctors & Ops", "SOA / SUM Ultimate Medicare", "Super-specialty hospital hiring inpatient/critical-care Staff Nurses, Resident Doctors & operations staff in Kalinga Nagar, BBSR.", "SOA Hospitals Careers", "https://www.soahospitals.com/", "healthcare", "medical", "medical", { advt_no: "Rolling Intake", district_slug: "khordha", salary_info: "Private Super-Specialty · BBSR", employment_type: "private", published_at: "2026-12-25T04:00:00Z" }),
  mkJob(-49, "https://utkalhospital.com/#careers-bbsr", "Utkal Hospital Bhubaneswar — ICU/OT Nurses, RMO, Radiographer & Biomed", "Utkal Hospital", "Multi-specialty hospital in Chandrasekharpur hiring Senior Staff Nurses, Emergency RMO, MRI/CT Radiographers & Biomedical Engineers.", "Utkal Hospital Careers", "https://utkalhospital.com/", "healthcare", "medical", "medical", { advt_no: "Rolling Intake", district_slug: "khordha", salary_info: "Private Hospital · Chandrasekharpur", employment_type: "private", published_at: "2026-12-24T04:00:00Z" }),
  mkJob(-50, "https://www.hdfcbank.com/aboutus/reliable-banking/careers#odisha", "HDFC Bank (Bhubaneswar & Odisha) — Personal Banker, CCE & Branch Ops", "HDFC Bank", "Private retail banking roles across Odisha: Personal Banker, Customer Care Executive, RM & branch ops. Freshers & experienced.", "HDFC Bank Careers", "https://www.hdfcbank.com/aboutus/reliable-banking/careers", "banking_insurance", "banking_finance", "graduate", { advt_no: "Rolling Intake", salary_info: "Private Banking · Freshers & Exp.", employment_type: "private", is_featured: true, published_at: "2026-12-28T05:00:00Z" }),
  mkJob(-51, "https://www.icicibank.com/careers#odisha", "ICICI Bank (Odisha) — Phone Banking RM, E-RM & Transaction Banking", "ICICI Bank", "Private banking roles across Bhubaneswar & Odisha branches for Phone Banking Officers, E-RMs & Transaction Banking.", "ICICI Bank Careers", "https://www.icicibank.com/careers", "banking_insurance", "banking_finance", "graduate", { advt_no: "Rolling Intake", salary_info: "Private Banking · Odisha Branches", employment_type: "private", published_at: "2026-12-27T05:00:00Z" }),
  mkJob(-52, "https://www.axisbank.com/careers#odisha", "Axis Bank (Odisha) — Priority Banking RM, Bharat Banking & Sales", "Axis Bank", "Hiring across Odisha for Priority Banking RMs, Bharat Banking Area Managers & branch sales/bancassurance roles.", "Axis Bank Careers", "https://www.axisbank.com/careers", "banking_insurance", "banking_finance", "graduate", { advt_no: "Rolling Intake", salary_info: "Private Banking · Urban & Rural", employment_type: "private", published_at: "2026-12-26T05:00:00Z" }),
  mkJob(-53, "https://www.kotak.com/en/about-us/careers.html#odisha", "Kotak Mahindra Bank (Bhubaneswar) — Credit Mgr, Elite Banker & Kotak 811", "Kotak Mahindra Bank", "Bhubaneswar & Cuttack roles for Elite Bankers, Asst. Branch Managers, Working Capital Credit Mgrs & Kotak 811 Officers.", "Kotak Bank Careers", "https://www.kotak.com/en/about-us/careers.html", "banking_insurance", "banking_finance", "graduate", { advt_no: "Rolling Intake", district_slug: "khordha", salary_info: "Private Banking · BBSR & Cuttack", employment_type: "private", published_at: "2026-12-25T06:00:00Z" }),
  mkJob(-54, "https://bandhanbank.com/careers#odisha", "Bandhan Bank (Odisha) — Branch Manager, Credit Officer & Microfinance", "Bandhan Bank", "Private branch banking and microfinance openings across Odisha districts for Credit Officers, ROs & Branch Managers.", "Bandhan Bank Careers", "https://bandhanbank.com/careers", "banking_insurance", "banking_finance", "graduate", { advt_no: "Rolling Intake", salary_info: "Private Banking · All Odisha", employment_type: "private", published_at: "2026-12-24T06:00:00Z" }),
  mkJob(-55, "https://www.mayfairhotels.com/careers#odisha", "Mayfair Hotels & Resorts (Odisha) — Hospitality, Front Office & F&B", "Mayfair Hotels & Resorts", "Odisha's flagship hospitality group hiring in Bhubaneswar, Puri, Gopalpur & Rourkela across Front Office, F&B & Corporate.", "Mayfair Careers", "https://www.mayfairhotels.com/careers", "private_sector", "product_design", "any", { advt_no: "Rolling Intake", salary_info: "Hospitality · BBSR, Puri, RKL", employment_type: "private", published_at: "2026-12-25T03:00:00Z" }),
];

export interface SnapshotFilterOptions {
  q?: string;
  scope?: string;
  employment_type?: string;
  sector?: string;
  role?: string;
  qualification?: string;
  age?: number;
  age_relaxation?: number;
  apply_mode?: string;
  district?: string;
  closing_soon?: boolean;
  verified_only?: boolean;
  sort?: string;
}

export function filterSnapshotJobs(
  items: JobListingItem[],
  opts: SnapshotFilterOptions
): JobListResponse {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const soon = new Date(today);
  soon.setDate(soon.getDate() + 14);

  const parseIsoDate = (val: string | null) => {
    if (!val) return null;
    const d = new Date(`${val}T00:00:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const active = items.filter((job) => {
    if (job.scope !== "odisha") return false;
    const ld = parseIsoDate(job.last_date);
    return !ld || ld >= today;
  });

  const sector_counts: Record<string, number> = {};
  const role_counts: Record<string, number> = {};
  const qualification_counts: Record<string, number> = {};
  let govt_count = 0;
  let private_count = 0;
  let verified_count = 0;
  let total_vacancies = 0;
  let closing_soon_count = 0;

  for (const j of active) {
    if (j.employment_type === "private") private_count += 1;
    else govt_count += 1;
    sector_counts[j.sector] = (sector_counts[j.sector] ?? 0) + 1;
    role_counts[j.role_category] = (role_counts[j.role_category] ?? 0) + 1;
    qualification_counts[j.qualification] = (qualification_counts[j.qualification] ?? 0) + 1;
    if (j.is_verified) verified_count += 1;
    if (j.vacancies) total_vacancies += j.vacancies;
    const ld = parseIsoDate(j.last_date);
    if (ld && ld >= today && ld <= soon) closing_soon_count += 1;
  }

  const qLow = (opts.q ?? "").trim().toLowerCase();
  const relax = Math.max(0, Math.min(opts.age_relaxation ?? 0, 15));

  const filtered = active.filter((j) => {
    if (
      opts.employment_type &&
      opts.employment_type !== "all" &&
      (j.employment_type ?? "govt") !== opts.employment_type
    )
      return false;
    if (opts.sector && j.sector !== opts.sector) return false;
    if (opts.role && j.role_category !== opts.role) return false;
    if (opts.qualification && j.qualification !== opts.qualification) return false;
    if (opts.apply_mode && j.apply_mode !== opts.apply_mode) return false;
    if (opts.district && j.district_slug && j.district_slug !== opts.district) return false;
    if (opts.closing_soon) {
      const ld = parseIsoDate(j.last_date);
      if (!ld || ld > soon) return false;
    }
    if (opts.verified_only && !j.is_verified) return false;
    if (opts.age !== undefined && !Number.isNaN(opts.age)) {
      if (j.age_min !== null && j.age_min > opts.age) return false;
      if (j.age_max !== null && j.age_max + relax < opts.age) return false;
    }
    if (qLow) {
      const hay = `${j.title} ${j.organization} ${j.summary} ${j.advt_no ?? ""}`.toLowerCase();
      if (!hay.includes(qLow)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (opts.sort === "deadline") {
      if (!a.last_date && b.last_date) return 1;
      if (a.last_date && !b.last_date) return -1;
      if (a.last_date && b.last_date && a.last_date !== b.last_date) {
        return a.last_date.localeCompare(b.last_date);
      }
      return b.published_at.localeCompare(a.published_at);
    }
    if (opts.sort === "vacancies") {
      const diff = (b.vacancies ?? -1) - (a.vacancies ?? -1);
      if (diff !== 0) return diff;
      return b.published_at.localeCompare(a.published_at);
    }
    if (opts.sort === "latest") {
      return b.published_at.localeCompare(a.published_at);
    }
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    if (a.is_verified !== b.is_verified) return a.is_verified ? -1 : 1;
    return b.published_at.localeCompare(a.published_at);
  });

  return {
    total: sorted.length,
    page: 1,
    page_size: sorted.length || 24,
    stats: {
      total_active: active.length,
      odisha_count: active.length,
      govt_count,
      private_count,
      verified_count,
      total_vacancies,
      closing_soon_count,
    },
    sector_counts,
    role_counts,
    qualification_counts,
    jobs: sorted,
    portals: VERIFIED_PORTALS,
  };
}
