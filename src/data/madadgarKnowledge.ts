import type { Language, MadadgarAction } from "../types";

export interface DemoReply {
  text: string;
  lang: Language;
  action?: MadadgarAction;
}

export function detectUrduScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

const ROMAN_URDU_HINTS = [
  "mujhe",
  "kaise",
  "kaam",
  "milega",
  "apni",
  "profile",
  "banaun",
  "banao",
  "register",
  "kya",
  "hai",
  "karna",
  "ujrat",
  "paisa",
  "mazdoori",
  "shukriya",
  "salam",
];

export function detectQuestionLanguage(text: string, preference: "auto" | Language): Language {
  if (preference !== "auto") {
    if (detectUrduScript(text)) return "ur";
    return preference;
  }
  if (detectUrduScript(text)) return "ur";
  const lower = text.toLowerCase();
  const romanHits = ROMAN_URDU_HINTS.filter((w) => lower.includes(w)).length;
  return romanHits >= 2 ? "ur" : "en";
}

export const EXAMPLE_PROMPTS: { text: string; lang: Language }[] = [
  { text: "How can I find new jobs?", lang: "en" },
  { text: "How do I register as a worker?", lang: "en" },
  { text: "مجھے کام کیسے ملے گا؟", lang: "ur" },
  { text: "میں اپنی پروفائل کیسے بناؤں؟", lang: "ur" },
  { text: "What should I set as my daily wage?", lang: "en" },
  { text: "تصدیق کا عمل کتنی دیر میں مکمل ہوتا ہے؟", lang: "ur" },
];

export function getDemoAssistantReply(
  question: string,
  preference: "auto" | Language
): DemoReply {
  const lower = question.toLowerCase();
  const lang = detectQuestionLanguage(question, preference);

  const isFindJob =
    lower.includes("find") ||
    lower.includes("new job") ||
    lower.includes("browse") ||
    lower.includes("apply") ||
    lower.includes("काम") ||
    lower.includes("کام") ||
    lower.includes("نوکری") ||
    lower.includes("kaam") ||
    lower.includes("milega");

  const isRegister =
    lower.includes("register") ||
    lower.includes("profile") ||
    lower.includes("sign up") ||
    lower.includes("account") ||
    lower.includes("پروفائل") ||
    lower.includes("رجسٹر") ||
    lower.includes("بناؤں") ||
    lower.includes("banaun") ||
    lower.includes("banao");

  const isWage =
    lower.includes("wage") ||
    lower.includes("rate") ||
    lower.includes("price") ||
    lower.includes("pay") ||
    lower.includes("budget") ||
    lower.includes("اجرت") ||
    lower.includes("ریٹ") ||
    lower.includes("روپے") ||
    lower.includes("دیہاڑی") ||
    lower.includes("ujrat");

  const isVerify =
    lower.includes("verif") ||
    lower.includes("approve") ||
    lower.includes("admin") ||
    lower.includes("pending") ||
    lower.includes("تصدیق") ||
    lower.includes("منظوری") ||
    lower.includes("انتظار");

  const isMessage =
    lower.includes("message") ||
    lower.includes("voice") ||
    lower.includes("photo") ||
    lower.includes("chat") ||
    lower.includes("پیغام") ||
    lower.includes("آواز") ||
    lower.includes("تصویر") ||
    lower.includes("رابطہ");

  const isCustomerPost =
    lower.includes("post a job") ||
    lower.includes("hire") ||
    lower.includes("customer") ||
    lower.includes("صارف") ||
    lower.includes("پوسٹ");

  if (isRegister) {
    return lang === "ur"
      ? {
          lang: "ur",
          text:
            "پروفائل بنانا بہت آسان ہے۔ کاریگر ڈیش بورڈ میں جا کر رجسٹریشن ٹیب کھولیں: 1) اپنا نام، فون نمبر، شہر اور تصویر شامل کریں۔ 2) اپنا پیشہ، تجربہ اور روزانہ کی اجرت درج کریں۔ 3) مختصر تعارف اور نمونہ شناختی معلومات شامل کریں۔ 4) تفصیلات دیکھ کر جمع کروائیں۔ آپ کی پروفائل ایڈمن کی منظوری کے لیے فوراً قطار میں شامل ہو جائے گی۔",
          action: {
            labelEn: "Open Worker Registration",
            labelUr: "کاریگر رجسٹریشن کھولیں",
            route: "worker",
            tab: "register",
          },
        }
      : {
          lang: "en",
          text:
            "Creating your worker profile takes four quick steps. Open the Worker Dashboard and tap Register / Edit: add your name, phone number, city, and photo; choose your trade, years of experience, and daily wage in PKR; enter a short bio and sample verification info; then review and submit. Your profile immediately enters the Admin approval queue.",
          action: {
            labelEn: "Open Worker Registration",
            labelUr: "کاریگر رجسٹریشن کھولیں",
            route: "worker",
            tab: "register",
          },
        };
  }

  if (isFindJob) {
    return lang === "ur"
      ? {
          lang: "ur",
          text:
            "نیا کام تلاش کرنے کے لیے کاریگر ڈیش بورڈ کے دستیاب کام سیکشن میں جائیں۔ اپنے شہر اور پیشے کے مطابق فلٹر کریں، کام کی تفصیل اور بجٹ پڑھیں، اور درخواست بھیجیں بٹن دبا کر اپنی مجوزہ اجرت اور مختصر پیغام ارسال کریں۔ جب صارف آپ کو منتخب کرے گا تو آپ کو فوراً اطلاع مل جائے گی۔",
          action: {
            labelEn: "Browse Available Jobs",
            labelUr: "دستیاب کام دیکھیں",
            route: "worker",
            tab: "jobs",
          },
        }
      : {
          lang: "en",
          text:
            "To find new jobs, head to Browse Jobs inside the Worker Dashboard. Filter open requests by your trade and city, read the homeowner's description and optional budget, then tap Apply for Job to share your proposed PKR rate and a brief note. You will get an alert as soon as the customer selects you.",
          action: {
            labelEn: "Browse Available Jobs",
            labelUr: "دستیاب کام دیکھیں",
            route: "worker",
            tab: "jobs",
          },
        };
  }

  if (isWage) {
    return lang === "ur"
      ? {
          lang: "ur",
          text:
            "اس ڈیمو پلیٹ فارم میں زیادہ تر تصدیق شدہ کاریگر روزانہ کی اجرت 2,000 سے 3,200 روپے کے درمیان مقرر کرتے ہیں۔ اپنا ریٹ تجربے اور شہر کے مطابق رکھیں، اور یاد رکھیں کہ ہر کام پر درخواست دیتے وقت آپ کام کی نوعیت دیکھ کر علیحدہ ریٹ بھی تجویز کر سکتے ہیں۔",
          action: {
            labelEn: "Compare Worker Rates",
            labelUr: "کاریگروں کے ریٹ دیکھیں",
            route: "customer",
            tab: "browse",
          },
        }
      : {
          lang: "en",
          text:
            "Across this demonstration marketplace, verified professionals typically set daily rates between PKR 2,000 and PKR 3,200 depending on trade, city, and years of experience. When applying to a specific job, you can always propose a tailored estimate that matches the scope of work.",
          action: {
            labelEn: "Compare Worker Rates",
            labelUr: "کاریگروں کے ریٹ دیکھیں",
            route: "customer",
            tab: "browse",
          },
        };
  }

  if (isVerify) {
    return lang === "ur"
      ? {
          lang: "ur",
          text:
            "رجسٹریشن جمع کروانے کے بعد آپ کا اکاؤنٹ ایڈمن ڈیش بورڈ میں منظوری کا انتظار دکھاتا ہے۔ اس ڈیمو میں آپ خود ایڈمن کنسول کھول کر کسی بھی زیر التواء درخواست کو منظور یا مسترد کر سکتے ہیں، اور اس کا اثر فوراً پوری ایپ میں نظر آئے گا۔",
          action: {
            labelEn: "Open Admin Approvals",
            labelUr: "ایڈمن منظوریاں کھولیں",
            route: "admin",
            tab: "approvals",
          },
        }
      : {
          lang: "en",
          text:
            "After you submit registration, your account status shows Pending Review until an administrator checks your details. In this interactive demo, you can switch directly to the Admin Console to approve or reject pending workers and watch their status update across the platform right away.",
          action: {
            labelEn: "Open Admin Approvals",
            labelUr: "ایڈمن منظوریاں کھولیں",
            route: "admin",
            tab: "approvals",
          },
        };
  }

  if (isMessage) {
    return lang === "ur"
      ? {
          lang: "ur",
          text:
            "روشن روزگار کے پیغامات سیکشن میں آپ صارفین کے ساتھ تحریری پیغامات، کام کی تصاویر اور صوتی پیغامات باآسانی بھیج سکتے ہیں۔ اس سے وقت، سامان اور کام کی نوعیت پر صاف بات چیت ہوتی ہے۔",
          action: {
            labelEn: "Open Messages",
            labelUr: "پیغامات کھولیں",
            route: "worker",
            tab: "messages",
          },
        }
      : {
          lang: "en",
          text:
            "Inside Worker Messages, you can communicate with customers using text, uploaded site photos, and voice notes. Sharing quick pictures or voice updates helps confirm arrival times and required parts before you travel.",
          action: {
            labelEn: "Open Messages",
            labelUr: "پیغامات کھولیں",
            route: "worker",
            tab: "messages",
          },
        };
  }

  if (isCustomerPost) {
    return lang === "ur"
      ? {
          lang: "ur",
          text:
            "صارف کے طور پر نیا کام پوسٹ کرنے کے لیے صارف ڈیش بورڈ میں کام پوسٹ کریں ٹیب کھولیں۔ عنوان، پیشہ، علاقہ، تفصیل اور اختیاری بجٹ درج کریں۔ آپ کی پوسٹ فوری طور پر کاریگروں کے دستیاب کام سیکشن میں ظاہر ہو جائے گی۔",
          action: {
            labelEn: "Post a Job",
            labelUr: "کام پوسٹ کریں",
            route: "customer",
            tab: "post",
          },
        }
      : {
          lang: "en",
          text:
            "To hire a professional, open the Customer Workspace and select Post a Job. Enter the job title, trade category, city, area, short description, and an optional budget in PKR. The request appears live in the Worker Dashboard for nearby tradespeople to apply.",
          action: {
            labelEn: "Post a Job",
            labelUr: "کام پوسٹ کریں",
            route: "customer",
            tab: "post",
          },
        };
  }

  return lang === "ur"
    ? {
        lang: "ur",
        text:
          "وعلیکم السلام! میں روشن مددگار ہوں۔ آپ مجھ سے کام تلاش کرنے، پروفائل بنانے، روزانہ اجرت طے کرنے، ایڈمن تصدیق یا پیغامات بھیجنے کے بارے میں اردو یا انگریزی میں پوچھ سکتے ہیں۔ یہ جواب بلٹ ان ڈیمو گائیڈ کے ذریعے فراہم کیا گیا ہے۔",
        action: {
          labelEn: "Go to Worker Dashboard",
          labelUr: "کاریگر ڈیش بورڈ کھولیں",
          route: "worker",
          tab: "overview",
        },
      }
    : {
        lang: "en",
        text:
          "Hello! I am Roshan Madadgar. Ask me how to find new jobs, register step by step as a worker, set a fair daily wage in PKR, check account approval, or message customers with photos and voice notes. This reply is provided by the built-in bilingual demo guide.",
        action: {
          labelEn: "Go to Worker Dashboard",
          labelUr: "کاریگر ڈیش بورڈ کھولیں",
          route: "worker",
          tab: "overview",
        },
      };
}
