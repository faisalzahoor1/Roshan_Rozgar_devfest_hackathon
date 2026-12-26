import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { AppProvider, useApp } from "./context/AppContext";
import { Header } from "./components/Header";
import { OverviewPage } from "./components/OverviewPage";
import { CustomerDashboard } from "./components/CustomerDashboard";
import { WorkerDashboard } from "./components/WorkerDashboard";
import { RoshanMadadgar } from "./components/RoshanMadadgar";
import { AdminDashboard } from "./components/AdminDashboard";
import { AlertSimulationPanel } from "./components/AlertSimulationPanel";
import { LocationMapModal } from "./components/LocationMapModal";
import { UI_TEXT } from "./data/translations";

function AppShell() {
  const { state, navigate, toast, dismissToast } = useApp();
  const lang = state.language;
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#0F172A]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header />

      <main className="flex-1">
        {state.activeRoute === "home" && <OverviewPage />}
        {state.activeRoute === "customer" && <CustomerDashboard />}
        {state.activeRoute === "worker" && <WorkerDashboard />}
        {state.activeRoute === "madadgar" && <RoshanMadadgar />}
        {state.activeRoute === "admin" && <AdminDashboard />}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <div className="font-bold text-sm text-[#0F2B5B]">{UI_TEXT.brand[lang]}</div>
            <p className="mt-1">{UI_TEXT.common.demoNotice[lang]}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <button
              type="button"
              onClick={() => navigate("customer")}
              className="hover:text-[#1D4ED8] cursor-pointer"
            >
              {UI_TEXT.nav.customer[lang]}
            </button>
            <button
              type="button"
              onClick={() => navigate("worker")}
              className="hover:text-[#1D4ED8] cursor-pointer"
            >
              {UI_TEXT.nav.worker[lang]}
            </button>
            <button
              type="button"
              onClick={() => navigate("madadgar")}
              className="hover:text-[#1D4ED8] cursor-pointer"
            >
              {UI_TEXT.nav.madadgar[lang]}
            </button>
            <button
              type="button"
              onClick={() => navigate("admin")}
              className="hover:text-[#1D4ED8] cursor-pointer"
            >
              {UI_TEXT.nav.admin[lang]}
            </button>
          </div>
        </div>
      </footer>

      <AlertSimulationPanel />
      <LocationMapModal />

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-5 end-5 z-50 max-w-sm bg-white border border-slate-200 shadow-xl rounded-xl px-4 py-3 flex items-center gap-3 animate-fade-up"
        >
          {toast.tone === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          ) : toast.tone === "error" ? (
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-[#1D4ED8] shrink-0" />
          )}
          <span className="text-sm font-medium text-slate-800">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
