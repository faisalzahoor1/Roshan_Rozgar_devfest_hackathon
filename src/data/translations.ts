import type { Language, Profession, ApprovalStatus, JobStatus } from "../types";

export const PROFESSIONS: { id: Profession; en: string; ur: string }[] = [
  { id: "electrician", en: "Electrician", ur: "الیکٹریشن" },
  { id: "plumber", en: "Plumber", ur: "پلمبر" },
  { id: "carpenter", en: "Carpenter", ur: "بڑھئی" },
  { id: "painter", en: "Painter", ur: "پینٹر" },
  { id: "ac_technician", en: "AC Technician", ur: "اے سی ٹیکنیشن" },
  { id: "solar_technician", en: "Solar Technician", ur: "سولر ٹیکنیشن" },
  { id: "mason", en: "Mason", ur: "راج مستری" },
  { id: "handyman", en: "Handyman", ur: "جنرل کاریگر" },
];

export const CITIES: { id: string; en: string; ur: string }[] = [
  { id: "Lahore", en: "Lahore", ur: "لاہور" },
  { id: "Karachi", en: "Karachi", ur: "کراچی" },
  { id: "Islamabad", en: "Islamabad", ur: "اسلام آباد" },
  { id: "Rawalpindi", en: "Rawalpindi", ur: "راولپنڈی" },
  { id: "Faisalabad", en: "Faisalabad", ur: "فیصل آباد" },
  { id: "Multan", en: "Multan", ur: "ملتان" },
];

export function getProfessionLabel(prof: Profession, lang: Language): string {
  const found = PROFESSIONS.find((p) => p.id === prof);
  return found ? (lang === "ur" ? found.ur : found.en) : prof;
}

export function getCityLabel(city: string, lang: Language): string {
  const found = CITIES.find((c) => c.id.toLowerCase() === city.toLowerCase());
  return found ? (lang === "ur" ? found.ur : found.en) : city;
}

export function getApprovalLabel(status: ApprovalStatus, lang: Language): string {
  if (lang === "ur") {
    if (status === "approved") return "تصدیق شدہ";
    if (status === "pending") return "منظوری کا انتظار";
    return "مسترد شدہ";
  }
  if (status === "approved") return "Verified";
  if (status === "pending") return "Pending Review";
  return "Rejected";
}

export function getJobStatusLabel(status: JobStatus, lang: Language): string {
  if (lang === "ur") {
    if (status === "open") return "کھلا کام";
    if (status === "assigned") return "کاریگر منتخب";
    if (status === "in_progress") return "کام جاری ہے";
    return "مکمل";
  }
  if (status === "open") return "Open";
  if (status === "assigned") return "Assigned";
  if (status === "in_progress") return "In Progress";
  return "Completed";
}

export function formatPKR(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat("en-PK").format(amount);
  return lang === "ur" ? `${formatted} روپے` : `PKR ${formatted}`;
}

export const UI_TEXT = {
  brand: {
    en: "Roshan Rozgar",
    ur: "روشن روزگار",
  },
  nav: {
    home: { en: "Overview", ur: "تعارف" },
    customer: { en: "Customers", ur: "صارفین" },
    worker: { en: "Workers", ur: "کاریگر" },
    madadgar: { en: "Madadgar", ur: "مددگار" },
    admin: { en: "Admin", ur: "ایڈمن" },
  },
  langToggle: {
    en: "اردو",
    ur: "English",
  },
  common: {
    demoNotice: {
      en: "Interactive demo using sample data stored locally in your browser",
      ur: "یہ ایک انٹرایکٹو ڈیمو ہے جس کا ڈیٹا آپ کے براؤزر میں محفوظ ہوتا ہے",
    },
    perDay: { en: "/ day", ur: "/ دن" },
    yearsExp: { en: "yrs exp", ur: "سال تجربہ" },
    jobsDone: { en: "jobs completed", ur: "مکمل کام" },
    reviews: { en: "reviews", ur: "تبصرے" },
    searchPlaceholder: {
      en: "Search by name, skill, or area...",
      ur: "نام، ہنر یا علاقے سے تلاش کریں...",
    },
    allProfessions: { en: "All Trades", ur: "تمام پیشے" },
    allCities: { en: "All Cities", ur: "تمام شہر" },
    cancel: { en: "Cancel", ur: "منسوخ کریں" },
    save: { en: "Save", ur: "محفوظ کریں" },
    close: { en: "Close", ur: "بند کریں" },
    submit: { en: "Submit", ur: "جمع کرائیں" },
    back: { en: "Back", ur: "واپس" },
    next: { en: "Next Step", ur: "اگلا مرحلہ" },
    optional: { en: "Optional", ur: "اختیاری" },
    noResults: { en: "No matching records found.", ur: "کوئی نتیجہ نہیں ملا۔" },
    resetFilters: { en: "Reset Filters", ur: "فلٹر صاف کریں" },
    viewProfile: { en: "View Profile", ur: "پروفائل دیکھیں" },
    availableNow: { en: "Available", ur: "دستیاب" },
    busy: { en: "On Job", ur: "مصروف" },
  },
  home: {
    kicker: {
      en: "Trusted Home Services & Skilled Workforce Network",
      ur: "گھریلو خدمات اور ہنر مند کاریگروں کا بااعتماد نیٹ ورک",
    },
    heroTitle: {
      en: "Verified skilled workers for every home, guided in Urdu and English.",
      ur: "ہر گھر کے لیے تصدیق شدہ کاریگر، اردو اور انگریزی رہنمائی کے ساتھ۔",
    },
    heroSub: {
      en: "Connect directly with trusted electricians, plumbers, carpenters, and painters nearby. Workers register effortlessly and get step-by-step voice help from Roshan Madadgar.",
      ur: "اپنے قریب قابل اعتماد الیکٹریشن، پلمبر، بڑھئی اور پینٹرز سے براہ راست رابطہ کریں۔ کاریگر آسانی سے رجسٹر ہوں اور روشن مددگار سے آواز میں رہنمائی حاصل کریں۔",
    },
    ctaCustomer: { en: "Find a Worker", ur: "کاریگر تلاش کریں" },
    ctaMadadgar: { en: "Try Roshan Madadgar", ur: "روشن مددگار آزمائیں" },
    statsLabel: {
      en: "Sample Showcase Metrics",
      ur: "نمونہ پلیٹ فارم اعداد و شمار",
    },
    statWorkers: { en: "Registered Workers", ur: "رجسٹرڈ کاریگر" },
    statVerified: { en: "Verified Profiles", ur: "تصدیق شدہ پروفائلز" },
    statJobs: { en: "Jobs Tracked", ur: "ٹریک شدہ کام" },
    statSatisfaction: { en: "Average Rating", ur: "اوسط ریٹنگ" },
    experienceTitle: { en: "One platform, four complete experiences", ur: "ایک پلیٹ فارم، چار مکمل تجربات" },
    experienceSub: {
      en: "Explore each role live using synchronized demonstration data. Post a job as a customer, apply as a worker, ask questions by voice, or approve registrations as an admin.",
      ur: "تمام کرداروں کو براہ راست آزمائیں۔ صارف کی حیثیت سے کام پوسٹ کریں، کاریگر کے طور پر درخواست دیں، آواز سے سوال پوچھیں، یا ایڈمن پینل سے منظور کریں۔",
    },
    featuredTitle: { en: "Featured Verified Professionals", ur: "نمایاں تصدیق شدہ کاریگر" },
    featuredViewAll: { en: "Browse All Workers", ur: "تمام کاریگر دیکھیں" },
    howTitle: { en: "How Roshan Rozgar Works", ur: "روشن روزگار کیسے کام کرتا ہے" },
  },
  customer: {
    heading: { en: "Customer Workspace", ur: "صارف ڈیش بورڈ" },
    sub: {
      en: "Search verified professionals, post home repair jobs, compare applicants, and track work progress.",
      ur: "تصدیق شدہ کاریگر تلاش کریں، کام پوسٹ کریں، درخواستوں کا موازنہ کریں اور پیش رفت دیکھیں۔",
    },
    tabs: {
      browse: { en: "Find Workers", ur: "کاریگر تلاش کریں" },
      post: { en: "Post a Job", ur: "کام پوسٹ کریں" },
      jobs: { en: "My Jobs & Applicants", ur: "میرے کام اور درخواستیں" },
      history: { en: "Work History", ur: "مکمل کام کی تاریخ" },
    },
    verifiedOnly: { en: "Verified only", ur: "صرف تصدیق شدہ" },
    hireWorker: { en: "Request This Worker", ur: "اس کاریگر کو منتخب کریں" },
    postJobBtn: { en: "Publish Job", ur: "کام شائع کریں" },
    selectWorker: { en: "Select & Assign", ur: "منتخب کریں" },
    advanceProgress: { en: "Mark In Progress", ur: "کام شروع کریں" },
    markCompleted: { en: "Mark Completed", ur: "مکمل نشان زد کریں" },
    rateWorker: { en: "Rate & Review", ur: "ریٹنگ اور تبصرہ" },
    applicants: { en: "Applicants", ur: "درخواست دہندگان" },
    noApplicants: {
      en: "No applications yet. Switch to the Worker dashboard to apply to this job.",
      ur: "ابھی تک کوئی درخواست نہیں آئی۔ کاریگر ڈیش بورڈ میں جا کر درخواست دے کر آزمائیں۔",
    },
  },
  worker: {
    heading: { en: "Worker Workspace", ur: "کاریگر ڈیش بورڈ" },
    sub: {
      en: "Manage your profile, check approval status, apply for local jobs, and message customers with text, photos, or voice notes.",
      ur: "اپنی پروفائل سنبھالیں، منظوری کا اسٹیٹس دیکھیں، کام کے لیے درخواست دیں اور تحریر، تصویر یا آواز کے ذریعے رابطہ کریں۔",
    },
    tabs: {
      overview: { en: "Overview", ur: "خلاصہ" },
      register: { en: "Register / Edit", ur: "رجسٹریشن / ترمیم" },
      jobs: { en: "Browse Jobs", ur: "دستیاب کام" },
      messages: { en: "Messages", ur: "پیغامات" },
      history: { en: "Alerts & History", ur: "اطلاعات و تاریخ" },
    },
    switchPersona: { en: "Demo Account:", ur: "ڈیمو اکاؤنٹ:" },
    applyBtn: { en: "Apply for Job", ur: "درخواست بھیجیں" },
    applied: { en: "Applied", ur: "درخواست دی گئی" },
    wizardTitle: { en: "Worker Registration", ur: "کاریگر رجسٹریشن" },
    wizardSub: {
      en: "Complete these 4 simple steps. Your profile will be queued in the Admin Dashboard for review.",
      ur: "یہ 4 آسان مراحل مکمل کریں۔ آپ کی پروفائل جانچ کے لیے ایڈمن ڈیش بورڈ میں بھیجی جائے گی۔",
    },
  },
  madadgar: {
    title: { en: "Roshan Madadgar", ur: "روشن مددگار" },
    subtitle: {
      en: "Your bilingual voice guide for finding work, building your profile, and using Roshan Rozgar.",
      ur: "کام تلاش کرنے، پروفائل بنانے اور روشن روزگار استعمال کرنے کے لیے آپ کا اردو و انگریزی صوتی مددگار۔",
    },
    idleLabel: { en: "Tap microphone to speak", ur: "بولنے کے لیے مائیک دبائیں" },
    listeningLabel: { en: "Listening... speak now", ur: "سن رہا ہوں... اب بولیے" },
    processingLabel: { en: "Preparing your answer...", ur: "جواب تیار کیا جا رہا ہے..." },
    speakingLabel: { en: "Reading response aloud...", ur: "جواب پڑھ کر سنایا جا رہا ہے..." },
    stopListening: { en: "Stop Listening", ur: "سننا بند کریں" },
    stopAudio: { en: "Stop Audio", ur: "آواز بند کریں" },
    readAloud: { en: "Listen", ur: "سنیں" },
    simulateVoice: { en: "Try Sample Voice Input", ur: "نمونہ آواز آزمائیں" },
    examplesTitle: { en: "Example Questions", ur: "نمونہ سوالات" },
    inputPlaceholder: {
      en: "Type a question in English or Urdu...",
      ur: "اردو یا انگریزی میں سوال لکھیں...",
    },
    send: { en: "Send", ur: "بھیجیں" },
    clearChat: { en: "New Chat", ur: "نئی گفتگو" },
  },
  admin: {
    heading: { en: "Admin Operations", ur: "ایڈمن کنسول" },
    sub: {
      en: "Review pending worker applications, monitor marketplace metrics, and oversee job progress across cities.",
      ur: "زیر التواء کاریگر درخواستوں کی جانچ کریں، اعداد و شمار دیکھیں اور تمام کاموں کی نگرانی کریں۔",
    },
    tabs: {
      approvals: { en: "Approvals", ur: "منظوریاں" },
      analytics: { en: "Analytics", ur: "تجزیات" },
      directory: { en: "Directory", ur: "فہرست" },
      jobs: { en: "Job Activity", ur: "کاموں کی نگرانی" },
    },
    approve: { en: "Approve", ur: "منظور کریں" },
    reject: { en: "Reject", ur: "مسترد کریں" },
    resetDemo: { en: "Reset Demo Data", ur: "ڈیمو ڈیٹا ری سیٹ کریں" },
  },
} as const;
