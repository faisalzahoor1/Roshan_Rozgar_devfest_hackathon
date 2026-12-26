import { useMemo, useState } from "react";
import {
  X,
  MessageCircle,
  MessageSquareText,
  CheckCheck,
  Briefcase,
  RefreshCw,
  Mail,
  Trash2,
  ArrowRight,
  ArrowLeft,
  BellRing,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { AlertChannel, AlertEventType, AlertRecipient, SimulatedAlert } from "../types";

export function AlertSimulationPanel() {
  const {
    state,
    alertPanelOpen,
    setAlertPanelOpen,
    triggerSimulatedAlert,
    markSimulatedAlertRead,
    markAllSimulatedAlertsRead,
    clearSimulatedAlerts,
    navigate,
    showToast,
  } = useApp();

  const lang = state.language;
  const ArrowIcon = lang === "ur" ? ArrowLeft : ArrowRight;

  // Simulator controls
  const [simChannel, setSimChannel] = useState<AlertChannel>("whatsapp");
  const [simRecipient, setSimRecipient] = useState<AlertRecipient>("worker");

  // Feed filters
  const [channelFilter, setChannelFilter] = useState<"all" | AlertChannel>("all");
  const [recipientFilter, setRecipientFilter] = useState<"all" | AlertRecipient>("all");

  const unreadCount = state.simulatedAlerts.filter((a) => !a.read).length;

  const filteredAlerts = useMemo(() => {
    return state.simulatedAlerts.filter((a) => {
      if (channelFilter !== "all" && a.channel !== channelFilter) return false;
      if (recipientFilter !== "all" && a.recipient !== recipientFilter) return false;
      return true;
    });
  }, [state.simulatedAlerts, channelFilter, recipientFilter]);

  const handleSimulate = (eventType: AlertEventType) => {
    triggerSimulatedAlert({
      channel: simChannel,
      eventType,
      recipient: simRecipient,
    });
    const chLabel = simChannel === "whatsapp" ? "WhatsApp" : "SMS";
    const rcLabel =
      lang === "ur"
        ? simRecipient === "worker"
          ? "کاریگر"
          : "صارف"
        : simRecipient === "worker"
        ? "Worker"
        : "Customer";
    showToast(
      lang === "ur"
        ? `${rcLabel} کے لیے فرضی ${chLabel} الرٹ تیار ہو گیا۔`
        : `Simulated ${chLabel} alert queued for ${rcLabel}.`,
      "success"
    );
  };

  const getEventLabel = (type: AlertEventType) => {
    if (lang === "ur") {
      if (type === "job_match") return "نیا کام میچ";
      if (type === "status_update") return "حالت کی اپ ڈیٹ";
      return "نیا پیغام";
    }
    if (type === "job_match") return "Job Match";
    if (type === "status_update") return "Status Update";
    return "New Message";
  };

  const handleOpenRelated = (alert: SimulatedAlert) => {
    markSimulatedAlertRead(alert.id);
    if (alert.relatedRoute) {
      navigate(alert.relatedRoute, alert.relatedTab);
      setAlertPanelOpen(false);
    }
  };

  return (
    <>
      {/* Compact floating launcher button (respects 15% mobile sticky height cap) */}
      {!alertPanelOpen && (
        <button
          type="button"
          onClick={() => setAlertPanelOpen(true)}
          aria-label={
            lang === "ur"
              ? "واٹس ایپ اور ایس ایم ایس الرٹ سمیولیٹر کھولیں"
              : "Open WhatsApp and SMS alert simulator"
          }
          className="fixed bottom-5 start-5 z-40 min-h-[46px] px-4 py-2.5 rounded-full bg-[#0F2B5B] hover:bg-[#1D4ED8] text-white shadow-lg shadow-blue-950/25 flex items-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <BellRing className="w-4 h-4 shrink-0" />
          <span>{lang === "ur" ? "الرٹس سمیولیٹر" : "Alert Simulator"}</span>
          {unreadCount > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-[#0F2B5B] text-xs font-bold flex items-center justify-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Slide-over Simulation Drawer */}
      {alertPanelOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1D3B]/45 backdrop-blur-xs flex justify-end"
          onClick={() => setAlertPanelOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={
              lang === "ur"
                ? "واٹس ایپ اور ایس ایم ایس نوٹیفکیشن سمیولیشن پینل"
                : "WhatsApp and SMS notification simulation panel"
            }
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg h-full shadow-2xl border-s border-slate-200 flex flex-col animate-fade-up"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F2B5B]">
                  {lang === "ur"
                    ? "واٹس ایپ اور ایس ایم ایس الرٹس"
                    : "WhatsApp & SMS Alert Simulator"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  {lang === "ur"
                    ? "یہ صرف مظاہرے کا پینل ہے — کوئی حقیقی پیغام نہیں بھیجا جاتا۔"
                    : "Demonstration preview only — no real WhatsApp or SMS messages are sent."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAlertPanelOpen(false)}
                aria-label={lang === "ur" ? "بند کریں" : "Close panel"}
                className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Interactive Trigger Controls */}
            <div className="px-6 py-4 bg-[#F4F7FB] border-b border-slate-200 space-y-3">
              <div className="text-xs font-semibold text-[#0F2B5B]">
                {lang === "ur" ? "نیا الرٹ آزمائیں" : "Trigger a Sample Alert"}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center p-1 bg-white border border-slate-200 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSimChannel("whatsapp")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      simChannel === "whatsapp"
                        ? "bg-[#075E54] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimChannel("sms")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      simChannel === "sms"
                        ? "bg-[#1D4ED8] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    SMS
                  </button>
                </div>

                <div className="flex items-center p-1 bg-white border border-slate-200 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSimRecipient("worker")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      simRecipient === "worker"
                        ? "bg-[#0F2B5B] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {lang === "ur" ? "کاریگر" : "Worker"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimRecipient("customer")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      simRecipient === "customer"
                        ? "bg-[#0F2B5B] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {lang === "ur" ? "صارف" : "Customer"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleSimulate("job_match")}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] hover:text-[#1D4ED8] text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{lang === "ur" ? "کام میچ" : "Job Match"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulate("status_update")}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] hover:text-[#1D4ED8] text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{lang === "ur" ? "اپ ڈیٹ" : "Status"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulate("new_message")}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] hover:text-[#1D4ED8] text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{lang === "ur" ? "پیغام" : "Message"}</span>
                </button>
              </div>
            </div>

            {/* Filter & Utility Row */}
            <div className="px-6 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "whatsapp", "sms"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setChannelFilter(c)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      channelFilter === c
                        ? "bg-[#EFF6FF] text-[#1D4ED8]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {c === "all" ? (lang === "ur" ? "سب" : "All") : c === "whatsapp" ? "WhatsApp" : "SMS"}
                  </button>
                ))}
                <span aria-hidden="true" className="text-slate-300 px-0.5">|</span>
                {(["all", "worker", "customer"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRecipientFilter(r)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      recipientFilter === r
                        ? "bg-[#EFF6FF] text-[#1D4ED8]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {r === "all"
                      ? lang === "ur"
                        ? "دونوں"
                        : "Both"
                      : r === "worker"
                      ? lang === "ur"
                        ? "کاریگر"
                        : "Worker"
                      : lang === "ur"
                      ? "صارف"
                      : "Customer"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllSimulatedAlertsRead}
                    className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    {lang === "ur" ? "سب پڑھا" : "Mark read"}
                  </button>
                )}
                {state.simulatedAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={clearSimulatedAlerts}
                    aria-label={lang === "ur" ? "فہرست صاف کریں" : "Clear feed"}
                    className="text-slate-500 hover:text-red-700 cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Simulated Alert Feed */}
            <div className="flex-1 overflow-y-auto clean-scroll p-5 space-y-4 bg-[#F9FBFE]">
              {filteredAlerts.length === 0 ? (
                <div className="text-center py-12 text-sm text-slate-500">
                  {lang === "ur"
                    ? "کوئی الرٹ موجود نہیں۔ اوپر بٹن دبا کر نیا الرٹ تیار کریں۔"
                    : "No alerts match this filter. Use the buttons above to simulate one."}
                </div>
              ) : (
                filteredAlerts.map((alert) => {
                  const isWa = alert.channel === "whatsapp";
                  const recipientLabel =
                    lang === "ur"
                      ? `${alert.recipientNameUr} (${alert.recipient === "worker" ? "کاریگر" : "صارف"})`
                      : `${alert.recipientName} (${alert.recipient === "worker" ? "Worker" : "Customer"})`;

                  return (
                    <article
                      key={alert.id}
                      onClick={() => markSimulatedAlertRead(alert.id)}
                      className={`rounded-2xl overflow-hidden border transition-shadow cursor-pointer ${
                        alert.read
                          ? "border-slate-200 bg-white"
                          : "border-[#93C5FD] bg-white shadow-sm"
                      }`}
                    >
                      {/* Authentic channel strip */}
                      <div
                        className={`px-4 py-2 flex items-center justify-between text-xs text-white ${
                          isWa ? "bg-[#075E54]" : "bg-[#1E3A5F]"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          {isWa ? (
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <MessageSquareText className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{isWa ? "WhatsApp · Roshan Rozgar" : "SMS · ROSHAN"}</span>
                        </div>
                        <span className="tabular-nums opacity-90" dir="ltr">
                          {alert.phone}
                        </span>
                      </div>

                      {/* Device message body */}
                      <div className={`p-4 ${isWa ? "bg-[#EFEAE2]/75" : "bg-slate-50"}`}>
                        <div
                          className={`rounded-xl px-3.5 py-3 text-sm leading-relaxed ${
                            isWa
                              ? "bg-white text-slate-800 shadow-xs"
                              : "bg-white border border-slate-200 text-slate-800"
                          }`}
                        >
                          <div className="font-bold text-[#0F2B5B] text-xs mb-1">
                            {lang === "ur" ? alert.titleUr : alert.titleEn}
                          </div>
                          <p>{lang === "ur" ? alert.bodyUr : alert.bodyEn}</p>
                          <div className="mt-2 flex items-center justify-end gap-1 text-[11px] text-slate-500 tabular-nums">
                            <span>{alert.timestamp}</span>
                            {isWa && <CheckCheck className="w-3.5 h-3.5 text-[#0284C7]" />}
                          </div>
                        </div>
                      </div>

                      {/* Quiet unboxed metadata + related navigation */}
                      <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                        <div className="truncate">
                          <span className={!alert.read ? "font-semibold text-[#1D4ED8]" : ""}>
                            {getEventLabel(alert.eventType)}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{recipientLabel}</span>
                        </div>

                        {alert.relatedRoute && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenRelated(alert);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>{lang === "ur" ? "دیکھیں" : "Open"}</span>
                            <ArrowIcon className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
