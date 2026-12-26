import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Clock,
  XCircle,
  Star,
  MapPin,
  Mic,
  Square,
  Send,
  Image as ImageIcon,
  Play,
  Pause,
  CheckCircle2,
  Bell,
  Upload,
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
  getProfessionLabel,
} from "../data/translations";
import type { Profession } from "../types";
import { Avatar } from "./Avatar";

type WorkerTab = "overview" | "register" | "jobs" | "messages" | "history";

export function WorkerDashboard() {
  const {
    state,
    pendingRouteTab,
    clearPendingRouteTab,
    setActiveWorkerId,
    registerWorker,
    updateWorkerProfile,
    applyToJob,
    sendMessage,
    markThreadRead,
    markAllNotificationsRead,
    setAlertPanelOpen,
    openLocationMap,
    navigate,
    showToast,
  } = useApp();
  const lang = state.language;

  const [tab, setTab] = useState<WorkerTab>("overview");
  const currentWorker =
    state.workers.find((w) => w.id === state.activeWorkerId) ?? state.workers[0];

  // Registration 4-step wizard state
  const [wizStep, setWizStep] = useState(1);
  const [wizName, setWizName] = useState("");
  const [wizPhone, setWizPhone] = useState("");
  const [wizCity, setWizCity] = useState("Lahore");
  const [wizArea, setWizArea] = useState("");
  const [wizPhoto, setWizPhoto] = useState<string | undefined>(undefined);
  const [wizProf, setWizProf] = useState<Profession>("electrician");
  const [wizSkills, setWizSkills] = useState("");
  const [wizExp, setWizExp] = useState("5");
  const [wizWage, setWizWage] = useState("2500");
  const [wizCnic, setWizCnic] = useState("35202-XXXX");
  const [wizBio, setWizBio] = useState("");

  // Browse jobs state
  const [jobProfFilter, setJobProfFilter] = useState("all");
  const [applyModalJobId, setApplyModalJobId] = useState<string | null>(null);
  const [applyWage, setApplyWage] = useState("");
  const [applyNote, setApplyNote] = useState("");

  // Messages state
  const workerThreads = state.threads.filter((t) => t.workerId === currentWorker.id);
  const [selectedThreadId, setSelectedThreadId] = useState<string>("");
  const [chatInput, setChatInput] = useState("");
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const wizPhotoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (
      pendingRouteTab === "overview" ||
      pendingRouteTab === "register" ||
      pendingRouteTab === "jobs" ||
      pendingRouteTab === "messages" ||
      pendingRouteTab === "history"
    ) {
      setTab(pendingRouteTab);
      clearPendingRouteTab();
    }
  }, [pendingRouteTab, clearPendingRouteTab]);

  useEffect(() => {
    if (!selectedThreadId && workerThreads.length > 0) {
      setSelectedThreadId(workerThreads[0].id);
    } else if (
      selectedThreadId &&
      !workerThreads.some((t) => t.id === selectedThreadId)
    ) {
      setSelectedThreadId(workerThreads[0]?.id ?? "");
    }
  }, [workerThreads, selectedThreadId]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current !== null) window.clearInterval(recordTimerRef.current);
    };
  }, []);

  const openJobs = useMemo(() => {
    return state.jobs.filter((j) => {
      if (j.status !== "open") return false;
      if (jobProfFilter !== "all" && j.category !== jobProfFilter) return false;
      return true;
    });
  }, [state.jobs, jobProfFilter]);

  const workerNotifs = state.notifications.filter(
    (n) => n.recipient === "worker" && (!n.workerId || n.workerId === currentWorker.id)
  );
  const unreadNotifs = workerNotifs.filter((n) => !n.read).length;

  const assignedJobs = state.jobs.filter(
    (j) => j.assignedWorkerId === currentWorker.id && j.status !== "completed"
  );
  const doneJobs = state.jobs.filter(
    (j) => j.assignedWorkerId === currentWorker.id && j.status === "completed"
  );

  const handlePhotoUpload = (file: File | undefined, cb: (dataUrl: string) => void) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast(lang === "ur" ? "براہ کرم صرف تصویر منتخب کریں۔" : "Please choose an image file.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleWizardSubmit = () => {
    if (!wizName.trim() || !wizPhone.trim() || !wizArea.trim()) {
      showToast(
        lang === "ur"
          ? "براہ کرم نام، فون نمبر اور علاقہ درج کریں۔"
          : "Please enter your name, phone number, and area.",
        "error"
      );
      setWizStep(1);
      return;
    }
    const created = registerWorker({
      name: wizName,
      phone: wizPhone,
      city: wizCity,
      area: wizArea,
      photoUrl: wizPhoto,
      profession: wizProf,
      secondarySkills: wizSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: Math.max(0, Number(wizExp) || 1),
      dailyWage: Math.max(500, Number(wizWage) || 2000),
      cnicMasked: wizCnic,
      bio: wizBio,
      languages: ["Urdu"],
    });

    showToast(
      lang === "ur"
        ? `${created.name} کی رجسٹریشن ایڈمن منظوری کے لیے جمع ہو گئی۔`
        : `${created.name}'s profile submitted! Review it in Admin Approvals.`,
      "success"
    );
    setWizStep(1);
    setWizName("");
    setWizPhone("");
    setWizArea("");
    setWizSkills("");
    setWizBio("");
    setWizPhoto(undefined);
    setTab("overview");
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyModalJobId) return;
    applyToJob(
      applyModalJobId,
      currentWorker.id,
      Number(applyWage) || currentWorker.dailyWage,
      applyNote
    );
    showToast(
      lang === "ur"
        ? "آپ کی درخواست صارف کو بھیج دی گئی۔"
        : "Application sent to the customer!",
      "success"
    );
    setApplyModalJobId(null);
    setApplyNote("");
  };

  const handleSendTextMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThreadId || !chatInput.trim()) return;
    sendMessage(selectedThreadId, "worker", currentWorker.name, "text", chatInput.trim());
    setChatInput("");
  };

  const toggleVoiceRecord = () => {
    if (!selectedThreadId) return;
    if (isRecordingVoice) {
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      const duration = Math.max(2, recordSeconds);
      sendMessage(
        selectedThreadId,
        "worker",
        currentWorker.name,
        "voice",
        lang === "ur"
          ? `صوتی پیغام (${duration} سیکنڈ) — کام کے وقت کی تصدیق`
          : `Voice note (${duration}s) — Demo recorded voice message`,
        { voiceDurationSec: duration }
      );
      setIsRecordingVoice(false);
      setRecordSeconds(0);
      showToast(lang === "ur" ? "صوتی پیغام بھیج دیا گیا۔" : "Voice message sent.", "success");
    } else {
      setIsRecordingVoice(true);
      setRecordSeconds(1);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    }
  };

  const activeThread = workerThreads.find((t) => t.id === selectedThreadId);
  const activeThreadJob = activeThread
    ? state.jobs.find((j) => j.id === activeThread.jobId)
    : undefined;
  const threadMessages = state.messages.filter((m) => m.threadId === selectedThreadId);

  const tabs: { id: WorkerTab; label: string }[] = [
    { id: "overview", label: UI_TEXT.worker.tabs.overview[lang] },
    { id: "register", label: UI_TEXT.worker.tabs.register[lang] },
    { id: "jobs", label: `${UI_TEXT.worker.tabs.jobs[lang]} (${openJobs.length})` },
    { id: "messages", label: `${UI_TEXT.worker.tabs.messages[lang]} (${workerThreads.length})` },
    {
      id: "history",
      label: `${UI_TEXT.worker.tabs.history[lang]}${unreadNotifs > 0 ? ` (${unreadNotifs})` : ""}`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header + Demo Worker Persona Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#0F2B5B]">
            {UI_TEXT.worker.heading[lang]}
          </h1>
          <p className="mt-1.5 text-slate-600 max-w-2xl">{UI_TEXT.worker.sub[lang]}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label className="text-xs font-semibold text-slate-600">
            {UI_TEXT.worker.switchPersona[lang]}
          </label>
          <select
            aria-label="Switch demo worker account"
            value={currentWorker.id}
            onChange={(e) => setActiveWorkerId(e.target.value)}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-[#0F2B5B] focus:border-[#2563EB] focus:outline-none"
          >
            {state.workers.map((w) => (
              <option key={w.id} value={w.id}>
                {lang === "ur" ? w.nameUr : w.name} ({getApprovalLabel(w.approvalStatus, lang)})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setAlertPanelOpen(true)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-[#0F2B5B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#075E54]" />
            <span>{lang === "ur" ? "واٹس ایپ / ایس ایم ایس" : "WhatsApp & SMS"}</span>
          </button>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl mb-6 w-fit max-w-full overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id ? "bg-[#EFF6FF] text-[#1D4ED8]" : "text-slate-600 hover:text-[#0F2B5B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview & Approval Status */}
      {tab === "overview" && (
        <div className="space-y-6">
          {/* Account Approval Status Surface */}
          <div
            className={`rounded-2xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              currentWorker.approvalStatus === "approved"
                ? "bg-emerald-50/70 border-emerald-200"
                : currentWorker.approvalStatus === "pending"
                ? "bg-amber-50/80 border-amber-200"
                : "bg-red-50/80 border-red-200"
            }`}
          >
            <div className="flex items-start gap-3.5">
              {currentWorker.approvalStatus === "approved" ? (
                <BadgeCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              ) : currentWorker.approvalStatus === "pending" ? (
                <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
              )}
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === "ur" ? "اکاؤنٹ کی حالت:" : "Account Status:"}{" "}
                  {getApprovalLabel(currentWorker.approvalStatus, lang)}
                </h2>
                <p className="text-sm text-slate-700 mt-1">
                  {currentWorker.approvalStatus === "approved"
                    ? lang === "ur"
                      ? "آپ کی پروفائل صارفین کو نظر آ رہی ہے اور آپ فوری طور پر کام کے لیے درخواست دے سکتے ہیں۔"
                      : "Your profile is verified and visible to nearby households searching for your trade."
                    : currentWorker.approvalStatus === "pending"
                    ? lang === "ur"
                      ? "آپ کی درخواست ایڈمن جانچ کی قطار میں ہے۔ آپ خود ایڈمن کنسول کھول کر منظوری کا تجربہ کر سکتے ہیں۔"
                      : "Your profile is awaiting verification in the Admin Console. Switch to Admin to approve it live."
                    : currentWorker.rejectionReason ||
                      (lang === "ur"
                        ? "براہ کرم معلومات درست کر کے دوبارہ جمع کروائیں۔"
                        : "Please update your profile details and re-submit.")}
                </p>
              </div>
            </div>

            {currentWorker.approvalStatus === "pending" && (
              <button
                type="button"
                onClick={() => navigate("admin", "approvals")}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-amber-100/50"
              >
                {lang === "ur" ? "ایڈمن منظوریاں دیکھیں" : "Open Admin Approvals"}
              </button>
            )}
          </div>

          {/* Profile summary + KPI strip */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <Avatar
                  src={currentWorker.photoUrl}
                  alt={currentWorker.name}
                  initials={currentWorker.initials}
                  tone={currentWorker.avatarTone}
                  size="xl"
                />
                <div>
                  <h3 className="text-2xl font-bold text-[#0F2B5B]">
                    {lang === "ur" ? currentWorker.nameUr : currentWorker.name}
                  </h3>
                  <div className="text-sm text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{getProfessionLabel(currentWorker.profession, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        openLocationMap({
                          id: currentWorker.id,
                          name: currentWorker.name,
                          nameUr: currentWorker.nameUr,
                          role: "worker",
                          subtitle: getProfessionLabel(currentWorker.profession, lang),
                          area: currentWorker.area,
                          city: currentWorker.city,
                          phone: currentWorker.phone,
                          photoUrl: currentWorker.photoUrl,
                          initials: currentWorker.initials,
                          avatarTone: currentWorker.avatarTone,
                        })
                      }
                      title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                      className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {currentWorker.area}, {getCityLabel(currentWorker.city, lang)}
                      </span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums" dir="ltr">
                    {currentWorker.phone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentWorker.available}
                    onChange={(e) => {
                      updateWorkerProfile(currentWorker.id, { available: e.target.checked });
                      showToast(
                        e.target.checked
                          ? lang === "ur"
                            ? "آپ اب نئے کام کے لیے دستیاب ہیں۔"
                            : "Marked available for new jobs."
                          : lang === "ur"
                          ? "حالت مصروف کر دی گئی۔"
                          : "Availability paused.",
                        "info"
                      );
                    }}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>{UI_TEXT.common.availableNow[lang]}</span>
                </label>

                <button
                  type="button"
                  onClick={() => navigate("madadgar")}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>{lang === "ur" ? "مددگار سے پوچھیں" : "Ask Madadgar"}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-6 pt-6 border-t border-slate-200">
              <div className="tabular-nums">
                <div className="text-2xl font-bold text-[#0F2B5B]">
                  {formatPKR(currentWorker.dailyWage, lang)}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "ur" ? "روزانہ اجرت" : "Daily Wage"}
                </div>
              </div>
              <div className="tabular-nums">
                <div className="text-2xl font-bold text-[#0F2B5B]">{currentWorker.completedJobs}</div>
                <div className="text-xs text-slate-500 mt-0.5">{UI_TEXT.common.jobsDone[lang]}</div>
              </div>
              <div className="tabular-nums">
                <div className="text-2xl font-bold text-[#0F2B5B] flex items-center gap-1">
                  <span>{currentWorker.reviewsCount > 0 ? currentWorker.rating.toFixed(1) : "—"}</span>
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {currentWorker.reviewsCount} {UI_TEXT.common.reviews[lang]}
                </div>
              </div>
              <div className="tabular-nums">
                <div className="text-2xl font-bold text-[#1D4ED8]">{assignedJobs.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "ur" ? "جاری کام" : "Active Assignments"}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned jobs preview */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#0F2B5B]">
                {lang === "ur" ? "آپ کے تفویض شدہ کام" : "Your Active Assignments"}
              </h3>
              <button
                type="button"
                onClick={() => setTab("jobs")}
                className="text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {UI_TEXT.worker.tabs.jobs[lang]}
              </button>
            </div>
            {assignedJobs.length === 0 ? (
              <p className="text-sm text-slate-500">
                {lang === "ur"
                  ? "ابھی آپ کو کوئی کام تفویض نہیں ہوا۔ دستیاب کام میں جا کر درخواست دیں۔"
                  : "No active assignments right now. Browse open jobs to submit an estimate."}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {assignedJobs.map((j) => (
                  <div key={j.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#0F2B5B]">
                        {lang === "ur" && j.titleUr ? j.titleUr : j.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>{j.customerName}</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            openLocationMap({
                              id: j.id,
                              name: j.customerName,
                              role: "customer",
                              subtitle: lang === "ur" && j.titleUr ? j.titleUr : j.title,
                              area: j.area,
                              city: j.city,
                            })
                          }
                          title={lang === "ur" ? "صارف کا مقام نقشے پر دیکھیں" : "View customer location on map"}
                          className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                        >
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>
                            {j.area}, {getCityLabel(j.city, lang)}
                          </span>
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{j.preferredDate}</span>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[#1D4ED8] tabular-nums">
                      {j.progressPercent}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: 4-Step Worker Registration Wizard */}
      {tab === "register" && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#0F2B5B]">{UI_TEXT.worker.wizardTitle[lang]}</h2>
          <p className="text-sm text-slate-600 mt-1">{UI_TEXT.worker.wizardSub[lang]}</p>

          {/* Clean step indicator */}
          <div className="grid grid-cols-4 gap-2 my-6">
            {[1, 2, 3, 4].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setWizStep(step)}
                className={`text-start pt-2.5 border-t-2 transition-colors cursor-pointer ${
                  step <= wizStep
                    ? "border-[#1D4ED8] text-[#0F2B5B]"
                    : "border-slate-200 text-slate-400"
                }`}
              >
                <div className="text-xs font-semibold tabular-nums">0{step}</div>
                <div className="text-xs truncate mt-0.5">
                  {step === 1
                    ? lang === "ur"
                      ? "ذاتی معلومات"
                      : "Details"
                    : step === 2
                    ? lang === "ur"
                      ? "ہنر و اجرت"
                      : "Skill & Wage"
                    : step === 3
                    ? lang === "ur"
                      ? "تعارف"
                      : "Verification"
                    : lang === "ur"
                    ? "جائزہ"
                    : "Review"}
                </div>
              </button>
            ))}
          </div>

          {wizStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar
                  src={wizPhoto}
                  alt={wizName || "Preview"}
                  initials={wizName ? wizName.slice(0, 2).toUpperCase() : "RR"}
                  size="lg"
                />
                <div>
                  <input
                    ref={wizPhotoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhotoUpload(e.target.files?.[0], setWizPhoto)}
                  />
                  <button
                    type="button"
                    onClick={() => wizPhotoInputRef.current?.click()}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 bg-[#F4F7FB] hover:bg-slate-100 text-sm font-semibold text-slate-800 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[#1D4ED8]" />
                    <span>{lang === "ur" ? "تصویر اپلوڈ کریں" : "Upload Profile Photo"}</span>
                  </button>
                  <div className="text-xs text-slate-500 mt-1">
                    {lang === "ur" ? "اختیاری (مقامی ڈیمو پیش نظارہ)" : "Optional (stored locally in demo)"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {lang === "ur" ? "پورا نام" : "Full Name"} *
                  </label>
                  <input
                    type="text"
                    value={wizName}
                    onChange={(e) => setWizName(e.target.value)}
                    placeholder={lang === "ur" ? "مثلاً: محمد وسیم" : "e.g., Muhammad Waseem"}
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {lang === "ur" ? "فون نمبر" : "Phone Number"} *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={wizPhone}
                    onChange={(e) => setWizPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {lang === "ur" ? "شہر" : "City"} *
                  </label>
                  <select
                    value={wizCity}
                    onChange={(e) => setWizCity(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "ur" ? c.ur : c.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {lang === "ur" ? "علاقہ" : "Area / Sector"} *
                  </label>
                  <input
                    type="text"
                    value={wizArea}
                    onChange={(e) => setWizArea(e.target.value)}
                    placeholder={lang === "ur" ? "مثلاً: جوہر ٹاؤن" : "e.g., Johar Town"}
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {wizStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {lang === "ur" ? "بنیادی ہنر" : "Primary Skill"} *
                  </label>
                  <select
                    value={wizProf}
                    onChange={(e) => setWizProf(e.target.value as Profession)}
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
                    {lang === "ur" ? "تجربہ (سال)" : "Experience (years)"} *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={wizExp}
                    onChange={(e) => setWizExp(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm tabular-nums focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {lang === "ur" ? "روزانہ اجرت (روپے)" : "Daily Wage (PKR)"} *
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={100}
                    value={wizWage}
                    onChange={(e) => setWizWage(e.target.value)}
                    className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm tabular-nums focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur"
                    ? "اضافی مہارتیں (کاما سے الگ کریں)"
                    : "Additional Skills (comma separated)"}
                </label>
                <input
                  type="text"
                  value={wizSkills}
                  onChange={(e) => setWizSkills(e.target.value)}
                  placeholder="UPS Wiring, Generator Service, Lighting"
                  className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>
          )}

          {wizStep === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "نمونہ شناختی کارڈ نمبر (صرف ڈیمو)" : "Sample CNIC Reference (Demo only)"}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={wizCnic}
                  onChange={(e) => setWizCnic(e.target.value)}
                  placeholder="35202-XXXX123-4"
                  className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm font-mono focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {lang === "ur" ? "مختصر تعارف" : "Short Bio"}
                </label>
                <textarea
                  rows={4}
                  value={wizBio}
                  onChange={(e) => setWizBio(e.target.value)}
                  placeholder={
                    lang === "ur"
                      ? "اپنے کام کا تجربہ اور خصوصیت مختصر بیان کریں..."
                      : "Tell homeowners what types of jobs you specialize in..."
                  }
                  className="w-full p-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>
          )}

          {wizStep === 4 && (
            <div className="rounded-xl bg-[#F4F7FB] border border-slate-200 p-5 space-y-3 text-sm">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                <Avatar
                  src={wizPhoto}
                  alt={wizName || "New worker"}
                  initials={wizName ? wizName.slice(0, 2).toUpperCase() : "RR"}
                  size="md"
                />
                <div>
                  <div className="font-bold text-[#0F2B5B]">{wizName || "—"}</div>
                  <div className="text-xs text-slate-600">{wizPhone || "—"}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">{lang === "ur" ? "پیشہ" : "Trade"}: </span>
                  <span className="font-semibold text-slate-800">
                    {getProfessionLabel(wizProf, lang)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">{lang === "ur" ? "مقام" : "Location"}: </span>
                  <span className="font-semibold text-slate-800">
                    {wizArea || "—"}, {getCityLabel(wizCity, lang)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">{lang === "ur" ? "تجربہ" : "Experience"}: </span>
                  <span className="font-semibold text-slate-800 tabular-nums">{wizExp} yrs</span>
                </div>
                <div>
                  <span className="text-slate-500">{lang === "ur" ? "اجرت" : "Daily Wage"}: </span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {formatPKR(Number(wizWage) || 0, lang)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-7 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setWizStep((s) => Math.max(1, s - 1))}
              disabled={wizStep === 1}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              {UI_TEXT.common.back[lang]}
            </button>

            {wizStep < 4 ? (
              <button
                type="button"
                onClick={() => setWizStep((s) => Math.min(4, s + 1))}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.common.next[lang]}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleWizardSubmit}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.common.submit[lang]}
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Browse Available Jobs & Apply */}
      {tab === "jobs" && (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <select
              aria-label="Filter jobs by profession"
              value={jobProfFilter}
              onChange={(e) => setJobProfFilter(e.target.value)}
              className="min-h-[42px] px-4 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">{UI_TEXT.common.allProfessions[lang]}</option>
              {PROFESSIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {lang === "ur" ? p.ur : p.en}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {openJobs.map((job) => {
              const alreadyApplied = state.applications.some(
                (a) => a.jobId === job.id && a.workerId === currentWorker.id
              );
              return (
                <article
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                      <span className="font-semibold text-[#1D4ED8]">
                        {getProfessionLabel(job.category, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          openLocationMap({
                            id: job.id,
                            name: job.customerName,
                            role: "customer",
                            subtitle: lang === "ur" && job.titleUr ? job.titleUr : job.title,
                            area: job.area,
                            city: job.city,
                          })
                        }
                        title={lang === "ur" ? "صارف کا مقام نقشے پر دیکھیں" : "View customer location on map"}
                        className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {job.area}, {getCityLabel(job.city, lang)}
                        </span>
                      </button>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{job.preferredDate}</span>
                    </div>

                    <h3 className="text-lg font-bold text-[#0F2B5B]">
                      {lang === "ur" && job.titleUr ? job.titleUr : job.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{job.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <div className="text-xs text-slate-500">{job.customerName}</div>
                      <div className="text-sm font-bold text-[#0F2B5B]">
                        {job.budget
                          ? formatPKR(job.budget, lang)
                          : lang === "ur"
                          ? "ریٹ طے طلب"
                          : "Open budget"}
                      </div>
                    </div>

                    {alreadyApplied ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{UI_TEXT.worker.applied[lang]}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setApplyModalJobId(job.id);
                          setApplyWage(String(job.budget ?? currentWorker.dailyWage));
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {UI_TEXT.worker.applyBtn[lang]}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Messages (Text, Image, Voice Notes) */}
      {tab === "messages" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
          <aside className="md:col-span-4 border-b md:border-b-0 md:border-e border-slate-200 bg-[#F9FBFE]">
            <div className="px-4 py-3.5 border-b border-slate-200 text-sm font-bold text-[#0F2B5B]">
              {lang === "ur" ? "گفتگو کی فہرست" : "Conversations"}
            </div>
            {workerThreads.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                {lang === "ur"
                  ? "کسی کام پر درخواست دینے کے بعد یہاں صارف سے رابطہ کھلے گا۔"
                  : "Apply to a job to start messaging customers with text, photos, or voice."}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {workerThreads.map((thr) => {
                  const selected = thr.id === selectedThreadId;
                  return (
                    <button
                      key={thr.id}
                      type="button"
                      onClick={() => {
                        setSelectedThreadId(thr.id);
                        markThreadRead(thr.id);
                      }}
                      className={`w-full text-start px-4 py-3.5 transition-colors cursor-pointer ${
                        selected ? "bg-[#EFF6FF]" : "hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#0F2B5B] truncate">
                          {thr.customerName}
                        </span>
                        {thr.unreadCount > 0 && (
                          <span className="text-xs font-bold text-[#1D4ED8] tabular-nums">
                            {thr.unreadCount} new
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">{thr.jobTitle}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          <section className="md:col-span-8 flex flex-col">
            {!activeThread ? (
              <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-500">
                {lang === "ur" ? "گفتگو منتخب کریں۔" : "Select a conversation to view messages."}
              </div>
            ) : (
              <>
                <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0F2B5B] truncate">
                      {activeThread.customerName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{activeThread.jobTitle}</div>
                  </div>
                  {activeThreadJob && (
                    <button
                      type="button"
                      onClick={() =>
                        openLocationMap({
                          id: activeThreadJob.id,
                          name: activeThreadJob.customerName,
                          role: "customer",
                          subtitle:
                            lang === "ur" && activeThreadJob.titleUr
                              ? activeThreadJob.titleUr
                              : activeThreadJob.title,
                          area: activeThreadJob.area,
                          city: activeThreadJob.city,
                        })
                      }
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F9FBFE] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {activeThreadJob.area}, {getCityLabel(activeThreadJob.city, lang)}
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto clean-scroll p-5 space-y-4 bg-[#F9FBFE] max-h-[400px]">
                  {threadMessages.map((msg) => {
                    const isWorker = msg.senderRole === "worker";
                    const isPlaying = playingVoiceId === msg.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isWorker ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm ${
                            isWorker
                              ? "bg-[#1D4ED8] text-white"
                              : "bg-white border border-slate-200 text-slate-800"
                          }`}
                        >
                          {msg.kind === "image" && msg.mediaUrl && (
                            <img
                              src={msg.mediaUrl}
                              alt={msg.text}
                              referrerPolicy="no-referrer"
                              className="rounded-xl mb-2 max-h-52 w-full object-cover"
                            />
                          )}

                          {msg.kind === "voice" ? (
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isPlaying) {
                                    setPlayingVoiceId(null);
                                  } else {
                                    setPlayingVoiceId(msg.id);
                                    window.setTimeout(() => {
                                      setPlayingVoiceId((cur) => (cur === msg.id ? null : cur));
                                    }, 2500);
                                  }
                                }}
                                aria-label={isPlaying ? "Pause voice note" : "Play voice note"}
                                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                                  isWorker ? "bg-white text-[#1D4ED8]" : "bg-[#EFF6FF] text-[#1D4ED8]"
                                }`}
                              >
                                {isPlaying ? (
                                  <Pause className="w-4 h-4" />
                                ) : (
                                  <Play className="w-4 h-4 ms-0.5" />
                                )}
                              </button>
                              <div className="flex-1">
                                <div className="flex items-center gap-1 h-5" aria-hidden="true">
                                  {[0.4, 0.85, 0.6, 1, 0.5, 0.9, 0.7, 0.45, 0.8, 0.55].map(
                                    (b, i) => (
                                      <span
                                        key={i}
                                        className={`w-1 rounded-full ${
                                          isWorker ? "bg-white/85" : "bg-[#1D4ED8]"
                                        } ${isPlaying ? "animate-voice-bar" : ""}`}
                                        style={{
                                          height: `${Math.round(b * 18)}px`,
                                          animationDelay: `${i * 0.06}s`,
                                        }}
                                      />
                                    )
                                  )}
                                </div>
                                <div
                                  className={`text-[11px] mt-1 tabular-nums ${
                                    isWorker ? "text-blue-100" : "text-slate-500"
                                  }`}
                                >
                                  0:{String(msg.voiceDurationSec ?? 8).padStart(2, "0")}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="leading-relaxed">{msg.text}</p>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 mt-1 px-1 tabular-nums">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Composer with text, image attach, and voice message recorder */}
                <form
                  onSubmit={handleSendTextMessage}
                  className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
                >
                  <input
                    ref={imgInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handlePhotoUpload(e.target.files?.[0], (url) => {
                        sendMessage(
                          selectedThreadId,
                          "worker",
                          currentWorker.name,
                          "image",
                          lang === "ur" ? "کام کی تصویر" : "Site photo attachment",
                          { mediaUrl: url }
                        );
                        showToast(lang === "ur" ? "تصویر بھیج دی گئی۔" : "Photo sent.", "success");
                      });
                      e.target.value = "";
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => imgInputRef.current?.click()}
                    aria-label="Attach image"
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={toggleVoiceRecord}
                    aria-label={isRecordingVoice ? "Stop and send voice note" : "Record voice note"}
                    className={`min-h-[44px] px-3 rounded-xl border flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                      isRecordingVoice
                        ? "bg-red-600 border-red-600 text-white"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    {isRecordingVoice ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span className="tabular-nums">0:{String(recordSeconds).padStart(2, "0")}</span>
                      </>
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </button>

                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={lang === "ur" ? "پیغام لکھیں..." : "Type a message..."}
                    className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
                  />

                  <button
                    type="submit"
                    disabled={!chatInput.trim()}
                    aria-label="Send message"
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] disabled:opacity-45 text-white flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: Notifications, Reviews & Work History */}
      {tab === "history" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#0F2B5B] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#1D4ED8]" />
                <span>{lang === "ur" ? "اطلاعات" : "Notifications"}</span>
              </h3>
              {unreadNotifs > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead("worker", currentWorker.id)}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  {lang === "ur" ? "سب پڑھا ہوا نشان زد کریں" : "Mark all read"}
                </button>
              )}
            </div>

            {workerNotifs.length === 0 ? (
              <p className="text-sm text-slate-500">
                {lang === "ur" ? "کوئی نئی اطلاع نہیں ہے۔" : "No notifications yet."}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {workerNotifs.map((n) => (
                  <div key={n.id} className="py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm ${n.read ? "font-medium text-slate-700" : "font-bold text-[#0F2B5B]"}`}>
                        {lang === "ur" ? n.titleUr : n.title}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums shrink-0">{n.timestamp}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{lang === "ur" ? n.bodyUr : n.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-[#0F2B5B] mb-4">
              {lang === "ur" ? "تبصرے اور مکمل کام" : "Ratings & Completed Work"}
            </h3>

            {currentWorker.reviews.length === 0 && doneJobs.length === 0 ? (
              <p className="text-sm text-slate-500">
                {lang === "ur"
                  ? "کام مکمل ہونے پر آپ کی ریٹنگ اور تبصرے یہاں نظر آئیں گے۔"
                  : "Completed jobs and customer reviews will appear here."}
              </p>
            ) : (
              <div className="space-y-4">
                {currentWorker.reviews.map((r) => (
                  <div key={r.id} className="pb-4 border-b border-slate-100 last:border-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#0F2B5B]">{r.customerName}</span>
                      <span className="text-slate-500 inline-flex items-center gap-1 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {r.rating}.0 · {r.date}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{r.comment}</p>
                  </div>
                ))}

                {doneJobs.map((j) => (
                  <div key={j.id} className="pt-2 flex items-center justify-between text-sm">
                    <span className="text-slate-700">
                      {lang === "ur" && j.titleUr ? j.titleUr : j.title}
                    </span>
                    <span className="font-semibold text-[#0F2B5B] tabular-nums">
                      {j.budget ? formatPKR(j.budget, lang) : "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Apply to Job Modal */}
      {applyModalJobId && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1D3B]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setApplyModalJobId(null)}
        >
          <form
            onSubmit={handleApplySubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-[#0F2B5B]">{UI_TEXT.worker.applyBtn[lang]}</h2>
            <div className="mt-4">
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {lang === "ur" ? "آپ کی مجوزہ اجرت (روپے)" : "Your Proposed Rate (PKR)"}
              </label>
              <input
                type="number"
                required
                min={500}
                step={100}
                value={applyWage}
                onChange={(e) => setApplyWage(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm tabular-nums focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div className="mt-4">
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {lang === "ur" ? "صارف کے لیے مختصر پیغام" : "Short Message to Customer"}
              </label>
              <textarea
                rows={3}
                value={applyNote}
                onChange={(e) => setApplyNote(e.target.value)}
                placeholder={
                  lang === "ur"
                    ? "اپنی دستیابی اور تجربے کے بارے میں لکھیں..."
                    : "Mention when you can arrive and any tools/parts you bring."
                }
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setApplyModalJobId(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {UI_TEXT.common.cancel[lang]}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.worker.applyBtn[lang]}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
