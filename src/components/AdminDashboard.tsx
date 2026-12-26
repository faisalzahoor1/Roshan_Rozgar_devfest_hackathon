import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  XCircle,
  Clock,
  RotateCcw,
  Phone,
  MapPin,
  Search,
  Star,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  PROFESSIONS,
  UI_TEXT,
  formatPKR,
  getApprovalLabel,
  getCityLabel,
  getJobStatusLabel,
  getProfessionLabel,
} from "../data/translations";
import type { JobStatus } from "../types";
import { Avatar } from "./Avatar";

type AdminTab = "approvals" | "analytics" | "directory" | "jobs";

export function AdminDashboard() {
  const {
    state,
    pendingRouteTab,
    clearPendingRouteTab,
    approveWorker,
    rejectWorker,
    resetDemoData,
    openLocationMap,
    showToast,
  } = useApp();
  const lang = state.language;

  const [tab, setTab] = useState<AdminTab>("approvals");
  const [directorySearch, setDirectorySearch] = useState("");
  const [jobStatusFilter, setJobStatusFilter] = useState<"all" | JobStatus>("all");
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (
      pendingRouteTab === "approvals" ||
      pendingRouteTab === "analytics" ||
      pendingRouteTab === "directory" ||
      pendingRouteTab === "jobs"
    ) {
      setTab(pendingRouteTab);
      clearPendingRouteTab();
    }
  }, [pendingRouteTab, clearPendingRouteTab]);

  const pendingWorkers = state.workers.filter((w) => w.approvalStatus === "pending");
  const approvedWorkers = state.workers.filter((w) => w.approvalStatus === "approved");
  const rejectedWorkers = state.workers.filter((w) => w.approvalStatus === "rejected");

  const totalJobValue = state.jobs.reduce((sum, j) => sum + (j.budget ?? 0), 0);

  const tradeBreakdown = useMemo(() => {
    return PROFESSIONS.map((p) => {
      const workersCount = state.workers.filter((w) => w.profession === p.id).length;
      const jobsCount = state.jobs.filter((j) => j.category === p.id).length;
      return {
        ...p,
        workersCount,
        jobsCount,
        total: workersCount + jobsCount,
      };
    }).filter((x) => x.total > 0);
  }, [state.workers, state.jobs]);

  const maxTradeCount = Math.max(1, ...tradeBreakdown.map((t) => Math.max(t.workersCount, t.jobsCount)));

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return state.workers;
    return state.workers.filter((w) =>
      `${w.name} ${w.nameUr} ${w.city} ${w.area} ${w.profession}`.toLowerCase().includes(q)
    );
  }, [state.workers, directorySearch]);

  const filteredJobs = useMemo(() => {
    if (jobStatusFilter === "all") return state.jobs;
    return state.jobs.filter((j) => j.status === jobStatusFilter);
  }, [state.jobs, jobStatusFilter]);

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTargetId) return;
    rejectWorker(rejectTargetId, rejectReason);
    showToast(
      lang === "ur"
        ? "درخواست مسترد کر دی گئی اور کاریگر کو اطلاع بھیج دی گئی۔"
        : "Registration rejected and worker notified.",
      "info"
    );
    setRejectTargetId(null);
    setRejectReason("");
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "approvals", label: `${UI_TEXT.admin.tabs.approvals[lang]} (${pendingWorkers.length})` },
    { id: "analytics", label: UI_TEXT.admin.tabs.analytics[lang] },
    { id: "directory", label: `${UI_TEXT.admin.tabs.directory[lang]} (${state.workers.length})` },
    { id: "jobs", label: `${UI_TEXT.admin.tabs.jobs[lang]} (${state.jobs.length})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#0F2B5B]">
            {UI_TEXT.admin.heading[lang]}
          </h1>
          <p className="mt-1.5 text-slate-600 max-w-2xl">{UI_TEXT.admin.sub[lang]}</p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{UI_TEXT.admin.resetDemo[lang]}</span>
        </button>
      </div>

      {/* Live Operations KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ur" ? "زیر التواء درخواستیں" : "Pending Approvals"}
          </div>
          <div className="text-3xl font-bold text-amber-700 mt-1 tabular-nums">
            {pendingWorkers.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {approvedWorkers.length} {lang === "ur" ? "تصدیق شدہ" : "verified"} ·{" "}
            {rejectedWorkers.length} {lang === "ur" ? "مسترد" : "rejected"}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ur" ? "کل رجسٹرڈ کاریگر" : "Total Workers"}
          </div>
          <div className="text-3xl font-bold text-[#0F2B5B] mt-1 tabular-nums">
            {state.workers.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {state.workers.filter((w) => w.available).length}{" "}
            {lang === "ur" ? "دستیاب" : "available now"}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ur" ? "فعال صارفین" : "Active Customers"}
          </div>
          <div className="text-3xl font-bold text-[#0F2B5B] mt-1 tabular-nums">
            {state.customers.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {state.applications.length} {lang === "ur" ? "کل درخواستیں" : "job applications"}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">
            {lang === "ur" ? "کاموں کی مجموعی مالیت" : "Tracked Job Value"}
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#1D4ED8] mt-1 tabular-nums">
            {formatPKR(totalJobValue, lang)}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {state.jobs.filter((j) => j.status === "completed").length}/{state.jobs.length}{" "}
            {lang === "ur" ? "مکمل" : "completed"}
          </div>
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

      {/* TAB 1: Pending Worker Approvals */}
      {tab === "approvals" && (
        <div className="space-y-4">
          {pendingWorkers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <BadgeCheck className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
              <p className="font-semibold text-[#0F2B5B]">
                {lang === "ur"
                  ? "تمام زیر التواء درخواستوں کا فیصلہ ہو چکا ہے۔"
                  : "All pending worker registrations have been reviewed."}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                {lang === "ur"
                  ? "نیا کاریگر شامل کرنے کے لیے کاریگر ڈیش بورڈ میں رجسٹریشن آزمائیں۔"
                  : "Submit a new worker inside the Worker Dashboard to test the review queue."}
              </p>
            </div>
          ) : (
            pendingWorkers.map((worker) => (
              <article
                key={worker.id}
                className="bg-white border border-slate-200 rounded-2xl p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="flex items-start gap-4 min-w-0">
                    <Avatar
                      src={worker.photoUrl}
                      alt={worker.name}
                      initials={worker.initials}
                      tone={worker.avatarTone}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-[#0F2B5B]">
                          {lang === "ur" ? worker.nameUr : worker.name}
                        </h2>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          · <Clock className="w-3.5 h-3.5" />
                          {getApprovalLabel("pending", lang)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="font-medium text-slate-800">
                          {getProfessionLabel(worker.profession, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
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
                          className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {worker.area}, {getCityLabel(worker.city, lang)}
                          </span>
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
                          <Phone className="w-3.5 h-3.5" />
                          {worker.phone}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-2xl">
                        {lang === "ur" ? worker.bioUr : worker.bio}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                        <span>
                          {lang === "ur" ? "تجربہ:" : "Experience:"}{" "}
                          <strong className="text-slate-800">{worker.experienceYears} yrs</strong>
                        </span>
                        <span>
                          {lang === "ur" ? "روزانہ اجرت:" : "Daily Wage:"}{" "}
                          <strong className="text-slate-800">
                            {formatPKR(worker.dailyWage, lang)}
                          </strong>
                        </span>
                        <span>
                          {lang === "ur" ? "شناختی حوالہ:" : "CNIC Ref:"}{" "}
                          <strong className="font-mono text-slate-800">{worker.cnicMasked}</strong>
                        </span>
                        <span>
                          {lang === "ur" ? "تاریخ:" : "Submitted:"}{" "}
                          <strong className="text-slate-800">{worker.joinedDate}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRejectTargetId(worker.id);
                        setRejectReason("");
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{UI_TEXT.admin.reject[lang]}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        approveWorker(worker.id);
                        showToast(
                          lang === "ur"
                            ? `${worker.nameUr} کا اکاؤنٹ تصدیق اور منظور کر دیا گیا۔`
                            : `${worker.name} has been verified and approved!`,
                          "success"
                        );
                      }}
                      className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BadgeCheck className="w-4 h-4" />
                      <span>{UI_TEXT.admin.approve[lang]}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 2: Analytics */}
      {tab === "analytics" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#0F2B5B] mb-1">
              {lang === "ur" ? "پیشوں کے لحاظ سے طلب اور دستیابی" : "Supply & Demand by Trade"}
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              {lang === "ur"
                ? "نیلا: رجسٹرڈ کاریگر · ہلکا نیلا: پوسٹ شدہ کام"
                : "Royal blue: Registered workers · Sky blue: Tracked jobs"}
            </p>

            <div className="space-y-4">
              {tradeBreakdown.map((item) => (
                <div key={item.id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-800">
                      {lang === "ur" ? item.ur : item.en}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {item.workersCount} {lang === "ur" ? "کاریگر" : "workers"} · {item.jobsCount}{" "}
                      {lang === "ur" ? "کام" : "jobs"}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{ width: `${(item.workersCount / maxTradeCount) * 100}%` }}
                      />
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#60A5FA] rounded-full"
                        style={{ width: `${(item.jobsCount / maxTradeCount) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0F2B5B] mb-1">
                {lang === "ur" ? "رجسٹریشن کی حالت" : "Verification Breakdown"}
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                {lang === "ur"
                  ? "موجودہ ڈیمو ڈیٹا بیس کی لائیو تقسیم"
                  : "Live split of registered worker accounts"}
              </p>

              <div className="space-y-4">
                {[
                  {
                    label: getApprovalLabel("approved", lang),
                    count: approvedWorkers.length,
                    color: "bg-emerald-700",
                    textColor: "text-emerald-700",
                  },
                  {
                    label: getApprovalLabel("pending", lang),
                    count: pendingWorkers.length,
                    color: "bg-amber-600",
                    textColor: "text-amber-700",
                  },
                  {
                    label: getApprovalLabel("rejected", lang),
                    count: rejectedWorkers.length,
                    color: "bg-red-700",
                    textColor: "text-red-700",
                  },
                ].map((row) => {
                  const pct =
                    state.workers.length > 0
                      ? Math.round((row.count / state.workers.length) * 100)
                      : 0;
                  return (
                    <div key={row.label}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className={`font-semibold ${row.textColor}`}>{row.label}</span>
                        <span className="font-semibold text-slate-800 tabular-nums">
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
              {UI_TEXT.common.demoNotice[lang]}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Worker & Customer Directory */}
      {tab === "directory" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder={UI_TEXT.common.searchPlaceholder[lang]}
                className="w-full min-h-[40px] ps-9 pe-3 rounded-lg border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F7FB] text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 text-start">{lang === "ur" ? "نام" : "Worker"}</th>
                  <th className="py-3 px-4 text-start">{lang === "ur" ? "پیشہ" : "Trade"}</th>
                  <th className="py-3 px-4 text-start">{lang === "ur" ? "شہر" : "City"}</th>
                  <th className="py-3 px-4 text-end">{lang === "ur" ? "روزانہ اجرت" : "Daily Wage"}</th>
                  <th className="py-3 px-4 text-end">{lang === "ur" ? "ریٹنگ" : "Rating"}</th>
                  <th className="py-3 px-5 text-start">{lang === "ur" ? "حالت" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDirectory.map((w) => (
                  <tr key={w.id} className="hover:bg-[#F9FBFE]">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={w.photoUrl}
                          alt={w.name}
                          initials={w.initials}
                          tone={w.avatarTone}
                          size="sm"
                        />
                        <span className="font-semibold text-[#0F2B5B] whitespace-nowrap">
                          {lang === "ur" ? w.nameUr : w.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {getProfessionLabel(w.profession, lang)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          openLocationMap({
                            id: w.id,
                            name: w.name,
                            nameUr: w.nameUr,
                            role: "worker",
                            subtitle: getProfessionLabel(w.profession, lang),
                            area: w.area,
                            city: w.city,
                            phone: w.phone,
                            photoUrl: w.photoUrl,
                            initials: w.initials,
                            avatarTone: w.avatarTone,
                          })
                        }
                        title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                        className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{getCityLabel(w.city, lang)}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-end font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                      {formatPKR(w.dailyWage, lang)}
                    </td>
                    <td className="py-3 px-4 text-end tabular-nums whitespace-nowrap">
                      {w.reviewsCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {w.rating.toFixed(1)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          w.approvalStatus === "approved"
                            ? "text-emerald-700"
                            : w.approvalStatus === "pending"
                            ? "text-amber-700"
                            : "text-red-700"
                        }`}
                      >
                        {getApprovalLabel(w.approvalStatus, lang)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Job Activity Monitor */}
      {tab === "jobs" && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-1.5">
            {(["all", "open", "assigned", "in_progress", "completed"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setJobStatusFilter(status)}
                className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  jobStatusFilter === status
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-[#F4F7FB] text-slate-600 hover:text-[#0F2B5B]"
                }`}
              >
                {status === "all"
                  ? lang === "ur"
                    ? "تمام"
                    : "All"
                  : getJobStatusLabel(status, lang)}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F7FB] text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 text-start">{lang === "ur" ? "کام" : "Job Title"}</th>
                  <th className="py-3 px-4 text-start">{lang === "ur" ? "صارف" : "Customer"}</th>
                  <th className="py-3 px-4 text-start">{lang === "ur" ? "شہر" : "City"}</th>
                  <th className="py-3 px-4 text-end">{lang === "ur" ? "بجٹ" : "Budget"}</th>
                  <th className="py-3 px-4 text-end">{lang === "ur" ? "درخواستیں" : "Applicants"}</th>
                  <th className="py-3 px-5 text-start">{lang === "ur" ? "حالت" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map((j) => {
                  const appsCount = state.applications.filter((a) => a.jobId === j.id).length;
                  return (
                    <tr key={j.id} className="hover:bg-[#F9FBFE]">
                      <td className="py-3.5 px-5 font-medium text-[#0F2B5B]">
                        {lang === "ur" && j.titleUr ? j.titleUr : j.title}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {j.customerName}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            openLocationMap({
                              id: j.id,
                              name: j.customerName,
                              role: "job",
                              subtitle: lang === "ur" && j.titleUr ? j.titleUr : j.title,
                              area: j.area,
                              city: j.city,
                            })
                          }
                          title={lang === "ur" ? "نقشے پر مقام دیکھیں" : "View location on map"}
                          className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{getCityLabel(j.city, lang)}</span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-end font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                        {j.budget ? formatPKR(j.budget, lang) : "—"}
                      </td>
                      <td className="py-3.5 px-4 text-end text-slate-700 tabular-nums">
                        {appsCount}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            j.status === "completed"
                              ? "text-emerald-700"
                              : j.status === "in_progress"
                              ? "text-amber-700"
                              : "text-[#1D4ED8]"
                          }`}
                        >
                          {getJobStatusLabel(j.status, lang)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTargetId && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1D3B]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setRejectTargetId(null)}
        >
          <form
            onSubmit={handleConfirmReject}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-[#0F2B5B]">
              {lang === "ur" ? "درخواست مسترد کرنے کی وجہ" : "Reason for Rejection"}
            </h2>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={
                lang === "ur"
                  ? "مثلاً: شناختی معلومات نامکمل ہیں، دوبارہ اپ لوڈ کریں۔"
                  : "e.g., Please upload a clearer photo and verify your phone number."
              }
              className="mt-4 w-full p-3.5 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRejectTargetId(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {UI_TEXT.common.cancel[lang]}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-semibold cursor-pointer"
              >
                {UI_TEXT.admin.reject[lang]}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Reset Demo Data Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1D3B]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmReset(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-[#0F2B5B]">
              {UI_TEXT.admin.resetDemo[lang]}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {lang === "ur"
                ? "کیا آپ تمام نمونہ کاریگر، کام اور پیغامات کو اصل ڈیمو حالت میں واپس لانا چاہتے ہیں؟"
                : "Restore all sample workers, jobs, applications, and messages to the original demonstration state?"}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {UI_TEXT.common.cancel[lang]}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                  showToast(
                    lang === "ur" ? "ڈیمو ڈیٹا ری سیٹ کر دیا گیا۔" : "Demo data restored.",
                    "success"
                  );
                }}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === "ur" ? "جی ہاں، ری سیٹ کریں" : "Confirm Reset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
