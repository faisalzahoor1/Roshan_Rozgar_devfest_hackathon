import {
  ArrowRight,
  ArrowLeft,
  BadgeCheck,
  MapPin,
  Mic,
  Search,
  ShieldCheck,
  Star,
  UserPlus,
  Wrench,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  UI_TEXT,
  formatPKR,
  getCityLabel,
  getProfessionLabel,
} from "../data/translations";
import { Avatar } from "./Avatar";

export function OverviewPage() {
  const { state, navigate, openLocationMap } = useApp();
  const lang = state.language;
  const ArrowIcon = lang === "ur" ? ArrowLeft : ArrowRight;

  const approvedWorkers = state.workers.filter((w) => w.approvalStatus === "approved");
  const pendingCount = state.workers.filter((w) => w.approvalStatus === "pending").length;
  const avgRating =
    approvedWorkers.length > 0
      ? (
          approvedWorkers.reduce((sum, w) => sum + w.rating, 0) / approvedWorkers.length
        ).toFixed(2)
      : "4.8";

  const gateways = [
    {
      route: "customer" as const,
      icon: Search,
      title: lang === "ur" ? "صارف ڈیش بورڈ" : "Customer Dashboard",
      desc:
        lang === "ur"
          ? "قریبی تصدیق شدہ کاریگر تلاش کریں، کام پوسٹ کریں اور پیش رفت دیکھیں۔"
          : "Search verified pros by trade and city, post jobs, and compare applicants.",
      cta: lang === "ur" ? "کاریگر تلاش کریں" : "Explore Customers",
      meta: `${approvedWorkers.length} ${lang === "ur" ? "تصدیق شدہ کاریگر" : "verified pros"}`,
    },
    {
      route: "worker" as const,
      icon: Wrench,
      title: lang === "ur" ? "کاریگر ڈیش بورڈ" : "Worker Dashboard",
      desc:
        lang === "ur"
          ? "4 آسان مراحل میں رجسٹر ہوں، کام پر درخواست دیں اور صارف سے بات کریں۔"
          : "Register step by step, apply to local jobs, and share photos or voice notes.",
      cta: lang === "ur" ? "ورکر پینل کھولیں" : "Open Worker Hub",
      meta: `${state.jobs.filter((j) => j.status === "open").length} ${
        lang === "ur" ? "کھلے کام" : "open jobs"
      }`,
    },
    {
      route: "madadgar" as const,
      icon: Mic,
      title: lang === "ur" ? "روشن مددگار" : "Roshan Madadgar",
      desc:
        lang === "ur"
          ? "اردو اور انگریزی میں بول کر سوال پوچھیں اور آواز میں رہنمائی سنیں۔"
          : "Bilingual voice assistant that answers worker questions and reads replies aloud.",
      cta: lang === "ur" ? "آواز سے بات کریں" : "Launch Assistant",
      meta: lang === "ur" ? "اردو اور انگریزی" : "EN · UR voice",
    },
    {
      route: "admin" as const,
      icon: ShieldCheck,
      title: lang === "ur" ? "ایڈمن کنسول" : "Admin Console",
      desc:
        lang === "ur"
          ? "زیر التواء درخواستوں کی منظوری دیں اور پورے نیٹ ورک کی نگرانی کریں۔"
          : "Approve or reject worker profiles and monitor live marketplace activity.",
      cta: lang === "ur" ? "ایڈمن پینل دیکھیں" : "Manage Platform",
      meta: `${pendingCount} ${lang === "ur" ? "زیر التواء" : "pending review"}`,
    },
  ];

  const steps = [
    {
      num: "01",
      icon: Search,
      title: lang === "ur" ? "تلاش کریں یا کام پوسٹ کریں" : "Search or post a job",
      desc:
        lang === "ur"
          ? "پیشہ اور علاقہ منتخب کریں، بجٹ بتائیں اور قابل اعتماد کاریگروں کی درخواستیں دیکھیں۔"
          : "Filter by trade and neighborhood, describe the repair, and compare transparent PKR quotes.",
    },
    {
      num: "02",
      icon: UserPlus,
      title: lang === "ur" ? "تصدیق شدہ کاریگر منتخب کریں" : "Verify & select with confidence",
      desc:
        lang === "ur"
          ? "ہر کاریگر کی تجربہ، ریٹنگ اور ایڈمن تصدیق کی حالت واضح طور پر نظر آتی ہے۔"
          : "Review experience, ratings, completed jobs, and admin approval status before hiring.",
    },
    {
      num: "03",
      icon: Mic,
      title: lang === "ur" ? "مددگار کے ساتھ آسان رابطہ" : "Guided in Urdu & English",
      desc:
        lang === "ur"
          ? "کاریگر روشن مددگار کی مدد سے آواز میں رہنمائی اور صارفین سے صوتی پیغام میں بات کر سکتے ہیں۔"
          : "Voice-first onboarding and messaging keep households and tradespeople aligned effortlessly.",
    },
  ];

  return (
    <div>
      {/* Balanced 2-Column Hero Split */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#1D4ED8] mb-3">
                {UI_TEXT.home.kicker[lang]}
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F2B5B] leading-[1.15]">
                {UI_TEXT.home.heroTitle[lang]}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {UI_TEXT.home.heroSub[lang]}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate("customer")}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <span>{UI_TEXT.home.ctaCustomer[lang]}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("madadgar")}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0F2B5B] font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-[#1D4ED8]" />
                  <span>{UI_TEXT.home.ctaMadadgar[lang]}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-lg shadow-blue-950/8 min-h-[300px]">
                <img
                  src="/src/assets/images/hero_skilled_craftsman_1798300675536.jpg"
                  alt={
                    lang === "ur"
                      ? "روشن روزگار کا تصدیق شدہ الیکٹریشن جدید گھر میں کام کرتے ہوئے"
                      : "Verified Roshan Rozgar electrician inspecting a modern household panel"
                  }
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0A1D3B]/85 via-[#0A1D3B]/40 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold">
                      {lang === "ur" ? "طارق محمود · الیکٹریشن" : "Tariq Mahmood · Electrician"}
                    </div>
                    <div className="text-xs text-blue-100 mt-0.5 tabular-nums">
                      {lang === "ur"
                        ? "لاہور · 9 سال تجربہ · 4.9 ریٹنگ"
                        : "Lahore · 9 yrs experience · 4.9 rating"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <BadgeCheck className="w-4 h-4 text-sky-300" />
                    <span>{lang === "ur" ? "تصدیق شدہ" : "Verified Pro"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column KPI strip below hero split */}
          <div className="mt-12 pt-8 border-t border-slate-200">
            <div className="text-xs font-medium text-slate-500 mb-4">
              {UI_TEXT.home.statsLabel[lang]}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <div className="text-3xl font-bold text-[#0F2B5B] tabular-nums">
                  {state.workers.length}
                </div>
                <div className="text-sm text-slate-600 mt-1">{UI_TEXT.home.statWorkers[lang]}</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#1D4ED8] tabular-nums">
                  {approvedWorkers.length}
                </div>
                <div className="text-sm text-slate-600 mt-1">{UI_TEXT.home.statVerified[lang]}</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#0F2B5B] tabular-nums">
                  {state.jobs.length}
                </div>
                <div className="text-sm text-slate-600 mt-1">{UI_TEXT.home.statJobs[lang]}</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-[#0F2B5B] tabular-nums flex items-center gap-1.5">
                  <span>{avgRating}</span>
                  <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  {UI_TEXT.home.statSatisfaction[lang]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Interactive Experiences */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2B5B]">
            {UI_TEXT.home.experienceTitle[lang]}
          </h2>
          <p className="mt-2.5 text-slate-600 leading-relaxed">
            {UI_TEXT.home.experienceSub[lang]}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {gateways.map((item) => {
            const Icon = item.icon;
            const isHighlighted = item.route === "madadgar";
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className={`text-start rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 cursor-pointer border ${
                  isHighlighted
                    ? "roshan-hero-gradient text-white border-transparent shadow-lg shadow-blue-950/15 hover:shadow-xl"
                    : "bg-white text-slate-900 border-slate-200 hover:border-[#93C5FD] hover:shadow-md hover:shadow-blue-950/5"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        isHighlighted ? "bg-white/15 text-white" : "bg-[#EFF6FF] text-[#1D4ED8]"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        isHighlighted ? "text-blue-100" : "text-slate-500"
                      }`}
                    >
                      {item.meta}
                    </span>
                  </div>
                  <h3
                    className={`text-lg font-bold ${
                      isHighlighted ? "text-white" : "text-[#0F2B5B]"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isHighlighted ? "text-blue-100" : "text-slate-600"
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>

                <div
                  className={`mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${
                    isHighlighted ? "text-white" : "text-[#1D4ED8]"
                  }`}
                >
                  <span>{item.cta}</span>
                  <ArrowIcon className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Verified Professionals */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2B5B]">
              {UI_TEXT.home.featuredTitle[lang]}
            </h2>
            <button
              type="button"
              onClick={() => navigate("customer", "browse")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0F2B5B] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{UI_TEXT.home.featuredViewAll[lang]}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {approvedWorkers.slice(0, 4).map((worker) => (
              <div
                key={worker.id}
                onClick={() => navigate("customer", "browse")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate("customer", "browse");
                  }
                }}
                className="rounded-2xl border border-slate-200 bg-[#F9FBFE] hover:bg-white hover:border-[#93C5FD] p-5 transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <Avatar
                      src={worker.photoUrl}
                      alt={worker.name}
                      initials={worker.initials}
                      tone={worker.avatarTone}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-[#0F2B5B] truncate">
                        {lang === "ur" ? worker.nameUr : worker.name}
                      </h3>
                      <div className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span className="truncate">{getProfessionLabel(worker.profession, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openLocationMap({
                              id: worker.id,
                              name: worker.name,
                              nameUr: worker.nameUr,
                              role: "worker",
                              subtitle: getProfessionLabel(worker.profession, lang),
                              area: worker.area,
                              city: worker.city,
                              phone: worker.phone,
                              photoUrl: worker.photoUrl,
                              initials: worker.initials,
                              avatarTone: worker.avatarTone,
                            });
                          }}
                          title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                          className="inline-flex items-center gap-0.5 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                        >
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{getCityLabel(worker.city, lang)}</span>
                        </button>
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span>{lang === "ur" ? "تصدیق شدہ" : "Verified"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <div className="font-semibold text-[#0F2B5B] tabular-nums">
                    {formatPKR(worker.dailyWage, lang)}{" "}
                    <span className="font-normal text-slate-500">
                      {UI_TEXT.common.perDay[lang]}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1 font-semibold text-slate-700 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{worker.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2B5B] mb-8">
          {UI_TEXT.home.howTitle[lang]}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="pt-5 border-t border-slate-300/80">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
                    {step.num}.
                  </span>
                  <Icon className="w-5 h-5 text-slate-500" />
                </div>
                <h3 className="text-lg font-bold text-[#0F2B5B]">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
