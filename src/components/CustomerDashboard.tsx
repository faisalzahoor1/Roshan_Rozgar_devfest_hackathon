import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BadgeCheck,
  Clock,
  XCircle,
  Star,
  MapPin,
  Phone,
  Plus,
  CheckCircle2,
  X,
  Briefcase,
  Calendar,
  MessageCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  CITIES,
  PROFESSIONS,
  UI_TEXT,
  formatPKR,
  getApprovalLabel,
  getCityLabel,
  getJobStatusLabel,
  getProfessionLabel,
} from "../data/translations";
import type { Profession, Worker } from "../types";
import { Avatar } from "./Avatar";

type CustomerTab = "browse" | "post" | "jobs" | "history";

export function CustomerDashboard() {
  const {
    state,
    pendingRouteTab,
    clearPendingRouteTab,
    postJob,
    selectApplicant,
    updateJobStatus,
    submitJobReview,
    setAlertPanelOpen,
    openLocationMap,
    showToast,
  } = useApp();
  const lang = state.language;

  const [tab, setTab] = useState<CustomerTab>("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [professionFilter, setProfessionFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [verifiedOnly, setVerifiedOnly] = useState(true);

  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  // Post job form state
  const [jobTitle, setJobTitle] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobCategory, setJobCategory] = useState<Profession>("electrician");
  const [jobCity, setJobCity] = useState("Lahore");
  const [jobArea, setJobArea] = useState("");
  const [jobBudget, setJobBudget] = useState("");
  const [jobDate, setJobDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [requestedWorkerId, setRequestedWorkerId] = useState<string | undefined>(undefined);

  // Review modal state
  const [reviewTarget, setReviewTarget] = useState<{ jobId: string; workerId: string; workerName: string } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (
      pendingRouteTab === "browse" ||
      pendingRouteTab === "post" ||
      pendingRouteTab === "jobs" ||
      pendingRouteTab === "history"
    ) {
      setTab(pendingRouteTab);
      clearPendingRouteTab();
    }
  }, [pendingRouteTab, clearPendingRouteTab]);

  const filteredWorkers = useMemo(() => {
    return state.workers.filter((w) => {
      if (verifiedOnly && w.approvalStatus !== "approved") return false;
      if (professionFilter !== "all" && w.profession !== professionFilter) return false;
      if (cityFilter !== "all" && w.city !== cityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${w.name} ${w.nameUr} ${w.area} ${w.city} ${w.profession} ${w.secondarySkills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.workers, verifiedOnly, professionFilter, cityFilter, searchQuery]);

  const activeJobs = state.jobs.filter((j) => j.status !== "completed");
  const completedJobs = state.jobs.filter((j) => j.status === "completed");

  const handleRequestWorker = (worker: Worker) => {
    setRequestedWorkerId(worker.id);
    setJobCategory(worker.profession);
    setJobCity(worker.city);
    setJobArea(worker.area);
    setJobTitle(
      lang === "ur"
        ? `${getProfessionLabel(worker.profession, "ur")} کا کام درکار ہے`
        : `${getProfessionLabel(worker.profession, "en")} service request`
    );
    setSelectedWorker(null);
    setTab("post");
  };

  const handlePublishJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobDesc.trim() || !jobArea.trim()) {
      showToast(
        lang === "ur"
          ? "براہ کرم عنوان، علاقہ اور کام کی تفصیل مکمل کریں۔"
          : "Please enter a title, area, and short description.",
        "error"
      );
      return;
    }

    postJob({
      title: jobTitle,
      description: jobDesc,
      category: jobCategory,
      city: jobCity,
      area: jobArea,
      budget: jobBudget ? Number(jobBudget) : undefined,
      preferredDate: jobDate,
      requestedWorkerId,
    });

    showToast(
      requestedWorkerId
        ? lang === "ur"
          ? "کام کی درخواست منتخب کاریگر کو بھیج دی گئی۔"
          : "Direct request sent to the selected worker."
        : lang === "ur"
        ? "نیا کام شائع ہو گیا! اب کاریگر درخواست دے سکتے ہیں۔"
        : "Job published! Workers can now browse and apply.",
      "success"
    );

    setJobTitle("");
    setJobDesc("");
    setJobArea("");
    setJobBudget("");
    setRequestedWorkerId(undefined);
    setTab("jobs");
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    submitJobReview(reviewTarget.jobId, reviewTarget.workerId, reviewRating, reviewComment);
    showToast(
      lang === "ur" ? "آپ کی ریٹنگ محفوظ کر لی گئی۔ شکریہ!" : "Thank you! Your rating has been saved.",
      "success"
    );
    setReviewTarget(null);
    setReviewRating(5);
    setReviewComment("");
  };

  const tabs: { id: CustomerTab; label: string }[] = [
    { id: "browse", label: UI_TEXT.customer.tabs.browse[lang] },
    { id: "post", label: UI_TEXT.customer.tabs.post[lang] },
    { id: "jobs", label: `${UI_TEXT.customer.tabs.jobs[lang]} (${activeJobs.length})` },
    { id: "history", label: `${UI_TEXT.customer.tabs.history[lang]} (${completedJobs.length})` },
  ];

  const requestedWorker = requestedWorkerId
    ? state.workers.find((w) => w.id === requestedWorkerId)
    : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#0F2B5B]">
            {UI_TEXT.customer.heading[lang]}
          </h1>
          <p className="mt-1.5 text-slate-600 max-w-2xl">{UI_TEXT.customer.sub[lang]}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setAlertPanelOpen(true)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-[#0F2B5B] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#075E54]" />
            <span>{lang === "ur" ? "واٹس ایپ / ایس ایم ایس الرٹس" : "WhatsApp & SMS Alerts"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRequestedWorkerId(undefined);
              setTab("post");
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{UI_TEXT.customer.tabs.post[lang]}</span>
          </button>
        </div>
      </div>

      {/* Segmented Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl mb-6 w-fit max-w-full overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id
                ? "bg-[#EFF6FF] text-[#1D4ED8]"
                : "text-slate-600 hover:text-[#0F2B5B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Find Workers */}
      {tab === "browse" && (
        <div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={UI_TEXT.common.searchPlaceholder[lang]}
                  className="w-full min-h-[44px] ps-10 pe-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter by profession"
                  value={professionFilter}
                  onChange={(e) => setProfessionFilter(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="all">{UI_TEXT.common.allProfessions[lang]}</option>
                  {PROFESSIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === "ur" ? p.ur : p.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Filter by city"
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="all">{UI_TEXT.common.allCities[lang]}</option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === "ur" ? c.ur : c.en}
                    </option>
                  ))}
                </select>
              </div>

              <label className="md:col-span-2 flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none justify-start md:justify-end">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#1D4ED8] rounded"
                />
                <span className="whitespace-nowrap">{UI_TEXT.customer.verifiedOnly[lang]}</span>
              </label>
            </div>
          </div>

          {filteredWorkers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <p className="text-slate-600 mb-4">{UI_TEXT.common.noResults[lang]}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setProfessionFilter("all");
                  setCityFilter("all");
                  setVerifiedOnly(false);
                }}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.common.resetFilters[lang]}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWorkers.map((worker) => (
                <article
                  key={worker.id}
                  className="bg-white border border-slate-200 hover:border-[#93C5FD] rounded-2xl p-6 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <Avatar
                        src={worker.photoUrl}
                        alt={worker.name}
                        initials={worker.initials}
                        tone={worker.avatarTone}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-bold text-[#0F2B5B] truncate">
                          {lang === "ur" ? worker.nameUr : worker.name}
                        </h2>
                        <p className="text-sm text-slate-600">
                          {getProfessionLabel(worker.profession, lang)}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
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
                            })
                          }
                          title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                          className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#1D4ED8] hover:underline transition-colors cursor-pointer max-w-full"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8]" />
                          <span className="truncate">
                            {worker.area}, {getCityLabel(worker.city, lang)}
                          </span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {lang === "ur" ? worker.bioUr : worker.bio}
                    </p>

                    {/* Clean unboxed metadata row */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        {worker.approvalStatus === "approved" ? (
                          <BadgeCheck className="w-3.5 h-3.5 text-emerald-700" />
                        ) : worker.approvalStatus === "pending" ? (
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-700" />
                        )}
                        <span
                          className={
                            worker.approvalStatus === "approved"
                              ? "text-emerald-700"
                              : worker.approvalStatus === "pending"
                              ? "text-amber-700"
                              : "text-red-700"
                          }
                        >
                          {getApprovalLabel(worker.approvalStatus, lang)}
                        </span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {worker.experienceYears} {UI_TEXT.common.yearsExp[lang]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {worker.reviewsCount > 0 ? worker.rating.toFixed(1) : "New"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <div className="text-base font-bold text-[#0F2B5B]">
                        {formatPKR(worker.dailyWage, lang)}
                      </div>
                      <div className="text-xs text-slate-500">{UI_TEXT.common.perDay[lang]}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedWorker(worker)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {UI_TEXT.common.viewProfile[lang]}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Post a Job */}
      {tab === "post" && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#0F2B5B]">
            {UI_TEXT.customer.tabs.post[lang]}
          </h2>
          <p className="text-sm text-slate-600 mt-1 mb-6">
            {lang === "ur"
              ? "تفصیل درج کریں تاکہ قریبی کاریگر درخواست بھیج سکیں۔"
              : "Share the details below so nearby skilled workers can apply with fair estimates."}
          </p>

          {requestedWorker && (
            <div className="mb-6 p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar
                  src={requestedWorker.photoUrl}
                  alt={requestedWorker.name}
                  initials={requestedWorker.initials}
                  size="sm"
                />
                <div className="text-sm">
                  <div className="font-semibold text-[#0F2B5B]">
                    {lang === "ur" ? "براہ راست منتخب کاریگر:" : "Requesting directly:"}{" "}
                    {lang === "ur" ? requestedWorker.nameUr : requestedWorker.name}
                  </div>
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>
                      {getProfessionLabel(requestedWorker.profession, lang)} ·{" "}
                      {formatPKR(requestedWorker.dailyWage, lang)} {UI_TEXT.common.perDay[lang]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        openLocationMap({
                          id: requestedWorker.id,
                          name: requestedWorker.name,
                          nameUr: requestedWorker.nameUr,
                          role: "worker",
                          subtitle: getProfessionLabel(requestedWorker.profession, lang),
                          area: requestedWorker.area,
                          city: requestedWorker.city,
                          phone: requestedWorker.phone,
                          photoUrl: requestedWorker.photoUrl,
                          initials: requestedWorker.initials,
                          avatarTone: requestedWorker.avatarTone,
                        })
                      }
                      className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>
                        {requestedWorker.area}, {getCityLabel(requestedWorker.city, lang)}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRequestedWorkerId(undefined)}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {lang === "ur" ? "ہٹائیں" : "Clear"}
              </button>
            </div>
          )}

          <form onSubmit={handlePublishJob} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {lang === "ur" ? "کام کا عنوان" : "Job Title"} *
              </label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder={
                  lang === "ur"
                    ? "مثلاً: باورچی خانے کا نل تبدیل کروانا ہے"
                    : "e.g., Fix leaking kitchen tap and replace valve"
                }
                className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "پیشہ / زمرہ" : "Category"} *
                </label>
                <select
                  value={jobCategory}
                  onChange={(e) => setJobCategory(e.target.value as Profession)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                >
                  {PROFESSIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === "ur" ? p.ur : p.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "شہر" : "City"} *
                </label>
                <select
                  value={jobCity}
                  onChange={(e) => setJobCity(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === "ur" ? c.ur : c.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "علاقہ / محلہ" : "Area / Sector"} *
                </label>
                <input
                  type="text"
                  required
                  value={jobArea}
                  onChange={(e) => setJobArea(e.target.value)}
                  placeholder={lang === "ur" ? "مثلاً: گلبرگ" : "e.g., Gulberg III"}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "بجٹ (روپے)" : "Budget (PKR)"}{" "}
                  <span className="font-normal text-slate-500">({UI_TEXT.common.optional[lang]})</span>
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={jobBudget}
                  onChange={(e) => setJobBudget(e.target.value)}
                  placeholder="5000"
                  className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm tabular-nums focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "مطلوبہ تاریخ" : "Preferred Date"}
                </label>
                <input
                  type="date"
                  value={jobDate}
                  onChange={(e) => setJobDate(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm tabular-nums focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {lang === "ur" ? "کام کی تفصیل" : "Description"} *
              </label>
              <textarea
                required
                rows={4}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder={
                  lang === "ur"
                    ? "مسئلہ، درکار سامان اور وقت کی سہولت تحریر کریں۔"
                    : "Describe the issue, any required parts, and convenient arrival hours."
                }
                className="w-full p-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTab("browse")}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {UI_TEXT.common.cancel[lang]}
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.customer.postJobBtn[lang]}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: My Jobs & Applicants */}
      {tab === "jobs" && (
        <div className="space-y-5">
          {activeJobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <p className="text-slate-600 mb-4">{UI_TEXT.common.noResults[lang]}</p>
              <button
                type="button"
                onClick={() => setTab("post")}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.customer.tabs.post[lang]}
              </button>
            </div>
          ) : (
            activeJobs.map((job) => {
              const jobApps = state.applications.filter((a) => a.jobId === job.id);
              const assignedWorker = job.assignedWorkerId
                ? state.workers.find((w) => w.id === job.assignedWorkerId)
                : undefined;

              return (
                <article
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mb-1.5">
                        <span
                          className={
                            job.status === "open"
                              ? "text-[#1D4ED8] font-semibold"
                              : job.status === "in_progress"
                              ? "text-amber-700 font-semibold"
                              : "text-emerald-700 font-semibold"
                          }
                        >
                          {getJobStatusLabel(job.status, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getProfessionLabel(job.category, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            openLocationMap({
                              id: job.id,
                              name: job.customerName,
                              role: "job",
                              subtitle: lang === "ur" && job.titleUr ? job.titleUr : job.title,
                              area: job.area,
                              city: job.city,
                            })
                          }
                          title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                          className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                        >
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>
                            {job.area}, {getCityLabel(job.city, lang)}
                          </span>
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3 h-3" />
                          {job.preferredDate}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-[#0F2B5B]">
                        {lang === "ur" && job.titleUr ? job.titleUr : job.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
                        {job.description}
                      </p>
                    </div>

                    {job.budget && (
                      <div className="text-start lg:text-end shrink-0 tabular-nums">
                        <div className="text-xs text-slate-500">
                          {lang === "ur" ? "تخمینی بجٹ" : "Budget"}
                        </div>
                        <div className="text-lg font-bold text-[#0F2B5B]">
                          {formatPKR(job.budget, lang)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Progress Tracker when a worker is assigned */}
                  {assignedWorker && (
                    <div className="mt-5 pt-5 border-t border-slate-100">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={assignedWorker.photoUrl}
                            alt={assignedWorker.name}
                            initials={assignedWorker.initials}
                            tone={assignedWorker.avatarTone}
                            size="md"
                          />
                          <div>
                            <div className="text-sm font-bold text-[#0F2B5B]">
                              {lang === "ur" ? assignedWorker.nameUr : assignedWorker.name}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span dir="ltr">{assignedWorker.phone}</span>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() =>
                                  openLocationMap({
                                    id: assignedWorker.id,
                                    name: assignedWorker.name,
                                    nameUr: assignedWorker.nameUr,
                                    role: "worker",
                                    subtitle: getProfessionLabel(assignedWorker.profession, lang),
                                    area: assignedWorker.area,
                                    city: assignedWorker.city,
                                    phone: assignedWorker.phone,
                                    photoUrl: assignedWorker.photoUrl,
                                    initials: assignedWorker.initials,
                                    avatarTone: assignedWorker.avatarTone,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                              >
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span>
                                  {assignedWorker.area}, {getCityLabel(assignedWorker.city, lang)}
                                </span>
                              </button>
                              <span aria-hidden="true">·</span>
                              <span>{job.progressPercent}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {job.status === "assigned" && (
                            <button
                              type="button"
                              onClick={() => {
                                updateJobStatus(job.id, "in_progress", 60);
                                showToast(
                                  lang === "ur"
                                    ? "کام کی حالت 'جاری ہے' کر دی گئی۔"
                                    : "Job moved to In Progress.",
                                  "success"
                                );
                              }}
                              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
                            >
                              {UI_TEXT.customer.advanceProgress[lang]}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              updateJobStatus(job.id, "completed", 100);
                              showToast(
                                lang === "ur"
                                  ? "کام مکمل نشان زد ہو گیا! اب آپ ریٹنگ دے سکتے ہیں۔"
                                  : "Job marked complete! You can rate the worker in Work History.",
                                "success"
                              );
                            }}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{UI_TEXT.customer.markCompleted[lang]}</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                          style={{ width: `${job.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Applications list */}
                  {!assignedWorker && (
                    <div className="mt-5 pt-5 border-t border-slate-100">
                      <h4 className="text-sm font-bold text-[#0F2B5B] mb-3">
                        {UI_TEXT.customer.applicants[lang]} ({jobApps.length})
                      </h4>

                      {jobApps.length === 0 ? (
                        <p className="text-sm text-slate-500">{UI_TEXT.customer.noApplicants[lang]}</p>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {jobApps.map((app) => {
                            const worker = state.workers.find((w) => w.id === app.workerId);
                            if (!worker) return null;
                            return (
                              <div
                                key={app.id}
                                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <Avatar
                                    src={worker.photoUrl}
                                    alt={worker.name}
                                    initials={worker.initials}
                                    tone={worker.avatarTone}
                                    size="md"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-bold text-sm text-[#0F2B5B]">
                                        {lang === "ur" ? worker.nameUr : worker.name}
                                      </span>
                                      <span className="text-xs text-slate-500 tabular-nums">
                                        · {worker.experienceYears} {UI_TEXT.common.yearsExp[lang]}
                                      </span>
                                      {worker.approvalStatus === "approved" && (
                                        <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-0.5">
                                          · <BadgeCheck className="w-3.5 h-3.5" />
                                          {getApprovalLabel("approved", lang)}
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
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
                                          })
                                        }
                                        className="text-xs text-[#1D4ED8] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        · <MapPin className="w-3 h-3 shrink-0" />
                                        <span>
                                          {worker.area}, {getCityLabel(worker.city, lang)}
                                        </span>
                                      </button>
                                    </div>
                                    <p className="text-sm text-slate-600 mt-1">{app.note}</p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 shrink-0">
                                  <div className="text-start sm:text-end tabular-nums">
                                    <div className="text-sm font-bold text-[#0F2B5B]">
                                      {formatPKR(app.proposedWage, lang)}
                                    </div>
                                    <div className="text-xs text-slate-500">{app.appliedAt}</div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      selectApplicant(job.id, app.id);
                                      showToast(
                                        lang === "ur"
                                          ? `${worker.nameUr} کو اس کام کے لیے منتخب کر لیا گیا۔`
                                          : `${worker.name} has been assigned to this job.`,
                                        "success"
                                      );
                                    }}
                                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    {UI_TEXT.customer.selectWorker[lang]}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: Completed Work History */}
      {tab === "history" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {completedJobs.length === 0 ? (
            <div className="p-12 text-center text-slate-500">{UI_TEXT.common.noResults[lang]}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start">
                <thead className="bg-[#F4F7FB] text-xs font-semibold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-5 text-start">{lang === "ur" ? "کام" : "Job"}</th>
                    <th className="py-3 px-4 text-start">{lang === "ur" ? "کاریگر" : "Worker"}</th>
                    <th className="py-3 px-4 text-start">{lang === "ur" ? "تاریخ" : "Completed"}</th>
                    <th className="py-3 px-4 text-end">{lang === "ur" ? "رقم" : "Budget"}</th>
                    <th className="py-3 px-5 text-end">{lang === "ur" ? "ریٹنگ" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedJobs.map((job) => {
                    const worker = state.workers.find((w) => w.id === job.assignedWorkerId);
                    return (
                      <tr key={job.id} className="hover:bg-[#F9FBFE]">
                        <td className="py-3.5 px-5 font-medium text-[#0F2B5B]">
                          {lang === "ur" && job.titleUr ? job.titleUr : job.title}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {worker ? (lang === "ur" ? worker.nameUr : worker.name) : "—"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                          {job.completedAt ?? job.createdAt}
                        </td>
                        <td className="py-3.5 px-4 text-end font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                          {job.budget ? formatPKR(job.budget, lang) : "—"}
                        </td>
                        <td className="py-3.5 px-5 text-end whitespace-nowrap">
                          {job.customerRated ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {lang === "ur" ? "ریٹنگ دی گئی" : "Rated"}
                            </span>
                          ) : worker ? (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewTarget({
                                  jobId: job.id,
                                  workerId: worker.id,
                                  workerName: lang === "ur" ? worker.nameUr : worker.name,
                                })
                              }
                              className="min-h-[34px] px-3 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {UI_TEXT.customer.rateWorker[lang]}
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Worker Profile Modal */}
      {selectedWorker && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1D3B]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedWorker(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedWorker.name}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto clean-scroll shadow-2xl border border-slate-200 p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar
                  src={selectedWorker.photoUrl}
                  alt={selectedWorker.name}
                  initials={selectedWorker.initials}
                  tone={selectedWorker.avatarTone}
                  size="xl"
                />
                <div>
                  <h2 className="text-2xl font-bold text-[#0F2B5B]">
                    {lang === "ur" ? selectedWorker.nameUr : selectedWorker.name}
                  </h2>
                  <div className="text-sm text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{getProfessionLabel(selectedWorker.profession, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        openLocationMap({
                          id: selectedWorker.id,
                          name: selectedWorker.name,
                          nameUr: selectedWorker.nameUr,
                          role: "worker",
                          subtitle: getProfessionLabel(selectedWorker.profession, lang),
                          area: selectedWorker.area,
                          city: selectedWorker.city,
                          phone: selectedWorker.phone,
                          photoUrl: selectedWorker.photoUrl,
                          initials: selectedWorker.initials,
                          avatarTone: selectedWorker.avatarTone,
                        })
                      }
                      title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                      className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {selectedWorker.area}, {getCityLabel(selectedWorker.city, lang)}
                      </span>
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-medium">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        selectedWorker.approvalStatus === "approved"
                          ? "text-emerald-700"
                          : selectedWorker.approvalStatus === "pending"
                          ? "text-amber-700"
                          : "text-red-700"
                      }`}
                    >
                      <BadgeCheck className="w-4 h-4" />
                      {getApprovalLabel(selectedWorker.approvalStatus, lang)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-700 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {selectedWorker.reviewsCount > 0
                        ? `${selectedWorker.rating.toFixed(1)} (${selectedWorker.reviewsCount} ${UI_TEXT.common.reviews[lang]})`
                        : lang === "ur"
                        ? "نیا کاریگر"
                        : "New profile"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedWorker(null)}
                aria-label={UI_TEXT.common.close[lang]}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6 py-4 border-y border-slate-200 text-center">
              <div className="tabular-nums">
                <div className="text-lg font-bold text-[#0F2B5B]">
                  {formatPKR(selectedWorker.dailyWage, lang)}
                </div>
                <div className="text-xs text-slate-500">{UI_TEXT.common.perDay[lang]}</div>
              </div>
              <div className="tabular-nums">
                <div className="text-lg font-bold text-[#0F2B5B]">
                  {selectedWorker.experienceYears} yrs
                </div>
                <div className="text-xs text-slate-500">{UI_TEXT.common.yearsExp[lang]}</div>
              </div>
              <div className="tabular-nums">
                <div className="text-lg font-bold text-[#0F2B5B]">
                  {selectedWorker.completedJobs}
                </div>
                <div className="text-xs text-slate-500">{UI_TEXT.common.jobsDone[lang]}</div>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                {lang === "ur" ? selectedWorker.bioUr : selectedWorker.bio}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <Briefcase className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  {selectedWorker.secondarySkills.join(" · ")}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-700 tabular-nums">
                <Phone className="w-4 h-4 text-[#1D4ED8]" />
                <span dir="ltr">{selectedWorker.phone}</span>
              </div>
            </div>

            {selectedWorker.reviews.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <h3 className="text-sm font-bold text-[#0F2B5B] mb-3">
                  {lang === "ur" ? "صارفین کے تبصرے" : "Customer Reviews"}
                </h3>
                <div className="space-y-3">
                  {selectedWorker.reviews.map((r) => (
                    <div key={r.id} className="pb-3 border-b border-slate-100 last:border-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-800">{r.customerName}</span>
                        <span className="text-slate-500 tabular-nums inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {r.rating}.0 · {r.date}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedWorker(null)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {UI_TEXT.common.close[lang]}
              </button>
              <button
                type="button"
                onClick={() => handleRequestWorker(selectedWorker)}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.customer.hireWorker[lang]}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rating & Review Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1D3B]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setReviewTarget(null)}
        >
          <form
            onSubmit={handleSubmitReview}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-[#0F2B5B]">
              {UI_TEXT.customer.rateWorker[lang]} — {reviewTarget.workerName}
            </h2>
            <div className="mt-4 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      star <= reviewRating
                        ? "fill-amber-500 text-amber-500"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder={
                lang === "ur" ? "اپنا تجربہ تحریر کریں..." : "Share how the work went..."
              }
              className="mt-4 w-full p-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {UI_TEXT.common.cancel[lang]}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.common.submit[lang]}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
