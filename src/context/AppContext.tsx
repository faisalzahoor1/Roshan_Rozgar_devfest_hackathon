import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type {
  AlertChannel,
  AlertEventType,
  AlertRecipient,
  AppState,
  ChatMessage,
  JobPost,
  Language,
  MapTarget,
  MessageKind,
  PageRoute,
  Profession,
  SimulatedAlert,
  Worker,
} from "../types";
import { INITIAL_APP_STATE } from "../data/seedData";

const STORAGE_KEY = "roshan_rozgar_demo_v1";

interface ToastMessage {
  id: string;
  text: string;
  tone: "info" | "success" | "error";
}

interface RegisterWorkerInput {
  name: string;
  nameUr?: string;
  phone: string;
  city: string;
  area: string;
  profession: Profession;
  secondarySkills: string[];
  experienceYears: number;
  dailyWage: number;
  bio: string;
  bioUr?: string;
  cnicMasked: string;
  photoUrl?: string;
  languages: string[];
}

interface PostJobInput {
  title: string;
  description: string;
  category: Profession;
  city: string;
  area: string;
  budget?: number;
  preferredDate: string;
  requestedWorkerId?: string;
}

interface AppContextValue {
  state: AppState;
  pendingRouteTab: string | null;
  clearPendingRouteTab: () => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  setLanguage: (lang: Language) => void;
  navigate: (route: PageRoute, tab?: string) => void;
  setActiveWorkerId: (workerId: string) => void;
  postJob: (input: PostJobInput) => JobPost;
  applyToJob: (jobId: string, workerId: string, proposedWage: number, note: string) => void;
  selectApplicant: (jobId: string, applicationId: string) => void;
  updateJobStatus: (jobId: string, status: JobPost["status"], progressPercent: number) => void;
  submitJobReview: (jobId: string, workerId: string, rating: number, comment: string) => void;
  registerWorker: (input: RegisterWorkerInput) => Worker;
  updateWorkerProfile: (workerId: string, patch: Partial<RegisterWorkerInput> & { available?: boolean }) => void;
  approveWorker: (workerId: string) => void;
  rejectWorker: (workerId: string, reason: string) => void;
  sendMessage: (
    threadId: string,
    senderRole: "customer" | "worker",
    senderName: string,
    kind: MessageKind,
    text: string,
    options?: { mediaUrl?: string; voiceDurationSec?: number }
  ) => void;
  markThreadRead: (threadId: string) => void;
  markAllNotificationsRead: (recipient: "worker" | "admin", workerId?: string) => void;
  alertPanelOpen: boolean;
  setAlertPanelOpen: (open: boolean) => void;
  triggerSimulatedAlert: (params: {
    channel: AlertChannel;
    eventType: AlertEventType;
    recipient: AlertRecipient;
  }) => void;
  markSimulatedAlertRead: (alertId: string) => void;
  markAllSimulatedAlertsRead: () => void;
  clearSimulatedAlerts: () => void;
  mapTarget: MapTarget | null;
  openLocationMap: (target: MapTarget) => void;
  closeLocationMap: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.workers) || !Array.isArray(parsed.jobs)) {
      return INITIAL_APP_STATE;
    }
    return {
      ...INITIAL_APP_STATE,
      ...parsed,
      simulatedAlerts: Array.isArray(parsed.simulatedAlerts)
        ? parsed.simulatedAlerts
        : INITIAL_APP_STATE.simulatedAlerts,
      activeRoute: parsed.activeRoute ?? "home",
      language: parsed.language === "ur" ? "ur" : "en",
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "RR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [pendingRouteTab, setPendingRouteTab] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [alertPanelOpen, setAlertPanelOpen] = useState(false);
  const [mapTarget, setMapTarget] = useState<MapTarget | null>(null);

  // Sync HTML dir/lang for full RTL Urdu rendering
  useEffect(() => {
    const html = document.documentElement;
    html.lang = state.language;
    html.dir = state.language === "ur" ? "rtl" : "ltr";
  }, [state.language]);

  // Persist demo state locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues when large images are uploaded in demo
    }
  }, [state]);

  // Auto-dismiss toasts
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((text: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: `t-${Date.now()}`, text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);
  const clearPendingRouteTab = useCallback(() => setPendingRouteTab(null), []);

  const setLanguage = useCallback((lang: Language) => {
    setState((prev) => ({ ...prev, language: lang }));
  }, []);

  const navigate = useCallback((route: PageRoute, tab?: string) => {
    if (tab) setPendingRouteTab(tab);
    setState((prev) => ({ ...prev, activeRoute: route }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const setActiveWorkerId = useCallback((workerId: string) => {
    setState((prev) => ({ ...prev, activeWorkerId: workerId }));
  }, []);

  const postJob = useCallback((input: PostJobInput): JobPost => {
    const today = new Date().toISOString().slice(0, 10);
    const newJob: JobPost = {
      id: `job-${Date.now()}`,
      customerId: "c-ayesha",
      customerName: "Ayesha Siddiqui",
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      city: input.city,
      area: input.area.trim(),
      budget: input.budget && input.budget > 0 ? input.budget : undefined,
      preferredDate: input.preferredDate || today,
      status: input.requestedWorkerId ? "assigned" : "open",
      assignedWorkerId: input.requestedWorkerId,
      progressPercent: input.requestedWorkerId ? 25 : 0,
      createdAt: today,
    };

    setState((prev) => {
      const nextThreads = [...prev.threads];
      const nextMessages = [...prev.messages];
      const nextNotifications = [...prev.notifications];

      if (input.requestedWorkerId) {
        const worker = prev.workers.find((w) => w.id === input.requestedWorkerId);
        const threadId = `thr-${Date.now()}`;
        nextThreads.unshift({
          id: threadId,
          jobId: newJob.id,
          jobTitle: newJob.title,
          workerId: input.requestedWorkerId,
          customerId: "c-ayesha",
          customerName: "Ayesha Siddiqui",
          unreadCount: 1,
        });
        nextMessages.push({
          id: `msg-${Date.now()}`,
          threadId,
          senderRole: "customer",
          senderName: "Ayesha Siddiqui",
          kind: "text",
          text: `Assalam-o-Alaikum ${worker?.name ?? ""}! I requested your help for "${newJob.title}" in ${newJob.area}, ${newJob.city}. Please share your availability.`,
          timestamp: "Just now",
        });
        nextNotifications.unshift({
          id: `not-${Date.now()}`,
          recipient: "worker",
          workerId: input.requestedWorkerId,
          title: "Direct job request received",
          titleUr: "براہ راست کام کی درخواست ملی",
          body: `Ayesha Siddiqui requested you for "${newJob.title}".`,
          bodyUr: `عائشہ صدیقی نے آپ کو "${newJob.title}" کے لیے منتخب کیا ہے۔`,
          timestamp: "Just now",
          read: false,
          category: "job",
        });
      }

      const nextSimulated = [...prev.simulatedAlerts];
      const matchedWorker = input.requestedWorkerId
        ? prev.workers.find((w) => w.id === input.requestedWorkerId)
        : prev.workers.find((w) => w.profession === input.category && w.approvalStatus === "approved") ??
          prev.workers[0];
      if (matchedWorker) {
        nextSimulated.unshift({
          id: `sim-job-${Date.now()}`,
          channel: "whatsapp",
          eventType: "job_match",
          recipient: "worker",
          recipientName: matchedWorker.name,
          recipientNameUr: matchedWorker.nameUr,
          phone: matchedWorker.phone,
          titleEn: input.requestedWorkerId ? "Direct booking request" : "New matching job posted",
          titleUr: input.requestedWorkerId ? "براہ راست کام کی درخواست" : "آپ کے پیشے کا نیا کام",
          bodyEn: `Roshan Rozgar: ${newJob.title} in ${newJob.area}, ${newJob.city}${
            newJob.budget ? ` (Budget: PKR ${newJob.budget.toLocaleString()})` : ""
          }. Open the app or reply YES to review.`,
          bodyUr: `روشن روزگار: ${newJob.area}، ${newJob.city} میں نیا کام "${newJob.title}"${
            newJob.budget ? ` (بجٹ: ${newJob.budget.toLocaleString()} روپے)` : ""
          }۔ تفصیلات دیکھنے کے لیے ایپ کھولیں۔`,
          timestamp: nowTimeLabel(),
          read: false,
          relatedRoute: "worker",
          relatedTab: "jobs",
        });
      }

      return {
        ...prev,
        jobs: [newJob, ...prev.jobs],
        threads: nextThreads,
        messages: nextMessages,
        notifications: nextNotifications,
        simulatedAlerts: nextSimulated.slice(0, 30),
      };
    });

    return newJob;
  }, []);

  const applyToJob = useCallback((jobId: string, workerId: string, proposedWage: number, note: string) => {
    setState((prev) => {
      const exists = prev.applications.some((a) => a.jobId === jobId && a.workerId === workerId);
      if (exists) return prev;
      const job = prev.jobs.find((j) => j.id === jobId);
      const worker = prev.workers.find((w) => w.id === workerId);
      const newApp = {
        id: `app-${Date.now()}`,
        jobId,
        workerId,
        proposedWage,
        note: note.trim(),
        appliedAt: "Just now",
        status: "submitted" as const,
      };

      const threadExists = prev.threads.some((t) => t.jobId === jobId && t.workerId === workerId);
      const nextThreads = [...prev.threads];
      const nextMessages = [...prev.messages];

      if (!threadExists && job && worker) {
        const threadId = `thr-${Date.now()}`;
        nextThreads.unshift({
          id: threadId,
          jobId,
          jobTitle: job.title,
          workerId,
          customerId: job.customerId,
          customerName: job.customerName,
          unreadCount: 0,
        });
        nextMessages.push({
          id: `msg-${Date.now()}`,
          threadId,
          senderRole: "worker",
          senderName: worker.name,
          kind: "text",
          text: `Applied with estimate PKR ${proposedWage.toLocaleString()}: ${note.trim() || "Available to discuss details."}`,
          timestamp: "Just now",
        });
      }

      const nextSimulated: SimulatedAlert[] = job && worker
        ? [
            {
              id: `sim-app-${Date.now()}`,
              channel: "sms" as const,
              eventType: "job_match" as const,
              recipient: "customer" as const,
              recipientName: job.customerName,
              recipientNameUr: job.customerName,
              phone: "+92 300 9123401",
              titleEn: "New worker quote received",
              titleUr: "کاریگر کی نئی درخواست موصول",
              bodyEn: `ROSHAN: ${worker.name} applied to '${job.title}' with a quote of PKR ${proposedWage.toLocaleString()}. Review in My Jobs.`,
              bodyUr: `روشن روزگار: ${worker.nameUr} نے '${job.title}' کے لیے ${proposedWage.toLocaleString()} روپے کی تجویز بھیجی ہے۔`,
              timestamp: nowTimeLabel(),
              read: false,
              relatedRoute: "customer" as const,
              relatedTab: "jobs",
            },
            ...prev.simulatedAlerts,
          ].slice(0, 30)
        : prev.simulatedAlerts;

      return {
        ...prev,
        applications: [newApp, ...prev.applications],
        threads: nextThreads,
        messages: nextMessages,
        simulatedAlerts: nextSimulated,
      };
    });
  }, []);

  const selectApplicant = useCallback((jobId: string, applicationId: string) => {
    setState((prev) => {
      const app = prev.applications.find((a) => a.id === applicationId);
      if (!app) return prev;
      const job = prev.jobs.find((j) => j.id === jobId);

      const nextApps = prev.applications.map((a) => {
        if (a.jobId !== jobId) return a;
        return {
          ...a,
          status: a.id === applicationId ? ("selected" as const) : ("declined" as const),
        };
      });

      const nextJobs = prev.jobs.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: "assigned" as const,
              assignedWorkerId: app.workerId,
              progressPercent: 25,
            }
          : j
      );

      const nextNotifs = [
        {
          id: `not-${Date.now()}`,
          recipient: "worker" as const,
          workerId: app.workerId,
          title: "You were hired!",
          titleUr: "آپ کو کام کے لیے منتخب کر لیا گیا!",
          body: `You were selected for "${job?.title ?? "a home job"}". Check Messages to coordinate arrival.`,
          bodyUr: `آپ کو "${job?.title ?? "نئے کام"}" کے لیے منتخب کر لیا گیا ہے۔ وقت طے کرنے کے لیے پیغامات دیکھیں۔`,
          timestamp: "Just now",
          read: false,
          category: "job" as const,
        },
        ...prev.notifications,
      ];

      const selectedWorker = prev.workers.find((w) => w.id === app.workerId);
      const nextSimulated: SimulatedAlert[] = selectedWorker
        ? [
            {
              id: `sim-hire-${Date.now()}`,
              channel: "whatsapp" as const,
              eventType: "status_update" as const,
              recipient: "worker" as const,
              recipientName: selectedWorker.name,
              recipientNameUr: selectedWorker.nameUr,
              phone: selectedWorker.phone,
              titleEn: "You were selected for a job",
              titleUr: "آپ کو کام کے لیے منتخب کر لیا گیا",
              bodyEn: `Roshan Rozgar: ${job?.customerName ?? "A customer"} hired you for '${job?.title ?? "home job"}' at PKR ${app.proposedWage.toLocaleString()}. Open Messages to confirm arrival.`,
              bodyUr: `روشن روزگار: آپ کو '${job?.title ?? "نئے کام"}' کے لیے ${app.proposedWage.toLocaleString()} روپے میں منتخب کر لیا گیا ہے۔`,
              timestamp: nowTimeLabel(),
              read: false,
              relatedRoute: "worker" as const,
              relatedTab: "messages",
            },
            ...prev.simulatedAlerts,
          ].slice(0, 30)
        : prev.simulatedAlerts;

      return {
        ...prev,
        applications: nextApps,
        jobs: nextJobs,
        notifications: nextNotifs,
        simulatedAlerts: nextSimulated,
      };
    });
  }, []);

  const updateJobStatus = useCallback((jobId: string, status: JobPost["status"], progressPercent: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const target = prev.jobs.find((j) => j.id === jobId);
      const wasCompleted = target?.status === "completed";
      const nextJobs = prev.jobs.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status,
              progressPercent,
              completedAt: status === "completed" ? today : j.completedAt,
            }
          : j
      );

      const nextWorkers =
        status === "completed" && !wasCompleted && target?.assignedWorkerId
          ? prev.workers.map((w) =>
              w.id === target.assignedWorkerId ? { ...w, completedJobs: w.completedJobs + 1 } : w
            )
          : prev.workers;

      const assigned = target?.assignedWorkerId
        ? prev.workers.find((w) => w.id === target.assignedWorkerId)
        : undefined;
      const nextSimulated: SimulatedAlert[] = target
        ? [
            {
              id: `sim-stat-${Date.now()}`,
              channel: "sms" as const,
              eventType: "status_update" as const,
              recipient: "customer" as const,
              recipientName: target.customerName,
              recipientNameUr: target.customerName,
              phone: "+92 300 9123401",
              titleEn: status === "completed" ? "Job marked completed" : "Job status updated",
              titleUr: status === "completed" ? "کام مکمل ہو گیا" : "کام کی حالت اپ ڈیٹ ہو گئی",
              bodyEn: `ROSHAN: '${target.title}'${assigned ? ` with ${assigned.name}` : ""} is now ${status.replace("_", " ")} (${progressPercent}%).${status === "completed" ? " Rate your worker in Work History." : ""}`,
              bodyUr: `روشن روزگار: '${target.title}' اب ${status === "completed" ? "مکمل" : "جاری"} ہے (${progressPercent}%)۔`,
              timestamp: nowTimeLabel(),
              read: false,
              relatedRoute: "customer" as const,
              relatedTab: status === "completed" ? "history" : "jobs",
            },
            ...prev.simulatedAlerts,
          ].slice(0, 30)
        : prev.simulatedAlerts;

      return {
        ...prev,
        jobs: nextJobs,
        workers: nextWorkers,
        simulatedAlerts: nextSimulated,
      };
    });
  }, []);

  const submitJobReview = useCallback((jobId: string, workerId: string, rating: number, comment: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const nextWorkers = prev.workers.map((w) => {
        if (w.id !== workerId) return w;
        const newReview = {
          id: `rev-${Date.now()}`,
          jobId,
          customerName: "Ayesha Siddiqui",
          rating,
          comment: comment.trim() || "Great workmanship and timely service.",
          date: today,
        };
        const totalReviews = w.reviewsCount + 1;
        const nextAvg =
          w.reviewsCount === 0
            ? rating
            : Math.round(((w.rating * w.reviewsCount + rating) / totalReviews) * 100) / 100;
        return {
          ...w,
          rating: nextAvg,
          reviewsCount: totalReviews,
          reviews: [newReview, ...w.reviews],
        };
      });

      const nextJobs = prev.jobs.map((j) => (j.id === jobId ? { ...j, customerRated: true } : j));
      const nextNotifs = [
        {
          id: `not-${Date.now()}`,
          recipient: "worker" as const,
          workerId,
          title: `New ${rating}-star review`,
          titleUr: `نئی ${rating} اسٹار ریٹنگ`,
          body: comment.trim() || "A customer left you a rating for your completed job.",
          bodyUr: comment.trim() || "ایک صارف نے آپ کے مکمل کام پر ریٹنگ دی ہے۔",
          timestamp: "Just now",
          read: false,
          category: "rating" as const,
        },
        ...prev.notifications,
      ];

      return { ...prev, workers: nextWorkers, jobs: nextJobs, notifications: nextNotifs };
    });
  }, []);

  const registerWorker = useCallback((input: RegisterWorkerInput): Worker => {
    const today = new Date().toISOString().slice(0, 10);
    const id = `w-${Date.now()}`;
    const newWorker: Worker = {
      id,
      name: input.name.trim(),
      nameUr: input.nameUr?.trim() || input.name.trim(),
      profession: input.profession,
      secondarySkills: input.secondarySkills,
      experienceYears: input.experienceYears,
      dailyWage: input.dailyWage,
      city: input.city,
      area: input.area.trim(),
      phone: input.phone.trim(),
      photoUrl: input.photoUrl,
      initials: getInitials(input.name),
      avatarTone: "from-blue-700 to-indigo-900",
      cnicMasked: input.cnicMasked.trim() || "35202-XXXX000-0",
      bio: input.bio.trim() || "Skilled local technician ready for household repair projects.",
      bioUr: input.bioUr?.trim() || input.bio.trim() || "گھریلو مرمت کے کاموں کے لیے تجربہ کار کاریگر۔",
      languages: input.languages.length > 0 ? input.languages : ["Urdu"],
      approvalStatus: "pending",
      rating: 0,
      reviewsCount: 0,
      completedJobs: 0,
      available: true,
      joinedDate: today,
      reviews: [],
    };

    setState((prev) => ({
      ...prev,
      activeWorkerId: id,
      workers: [newWorker, ...prev.workers],
      notifications: [
        {
          id: `not-admin-${Date.now()}`,
          recipient: "admin",
          title: "New worker awaiting approval",
          titleUr: "نیا کاریگر منظوری کا منتظر ہے",
          body: `${newWorker.name} (${newWorker.city}) submitted a new registration.`,
          bodyUr: `${newWorker.nameUr} (${newWorker.city}) نے نئی رجسٹریشن جمع کرائی ہے۔`,
          timestamp: "Just now",
          read: false,
          category: "approval",
        },
        {
          id: `not-worker-${Date.now()}`,
          recipient: "worker",
          workerId: id,
          title: "Profile submitted for review",
          titleUr: "پروفائل جانچ کے لیے جمع ہو گئی",
          body: "Your application is now visible in the Admin Console for approval.",
          bodyUr: "آپ کی درخواست اب منظوری کے لیے ایڈمن کنسول میں موجود ہے۔",
          timestamp: "Just now",
          read: false,
          category: "approval",
        },
        ...prev.notifications,
      ],
    }));

    return newWorker;
  }, []);

  const updateWorkerProfile = useCallback(
    (workerId: string, patch: Partial<RegisterWorkerInput> & { available?: boolean }) => {
      setState((prev) => ({
        ...prev,
        workers: prev.workers.map((w) =>
          w.id === workerId
            ? {
                ...w,
                ...patch,
                initials: patch.name ? getInitials(patch.name) : w.initials,
              }
            : w
        ),
      }));
    },
    []
  );

  const approveWorker = useCallback((workerId: string) => {
    setState((prev) => {
      const worker = prev.workers.find((w) => w.id === workerId);
      return {
        ...prev,
        workers: prev.workers.map((w) =>
          w.id === workerId ? { ...w, approvalStatus: "approved", rejectionReason: undefined } : w
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            recipient: "worker",
            workerId,
            title: "Account verified & approved!",
            titleUr: "آپ کا اکاؤنٹ تصدیق اور منظور ہو گیا!",
            body: `${worker?.name ?? "Your profile"} is now live and visible to nearby households.`,
            bodyUr: `${worker?.nameUr ?? "آپ کی پروفائل"} اب قریبی صارفین کے لیے لائیو ہے۔`,
            timestamp: "Just now",
            read: false,
            category: "approval",
          },
          ...prev.notifications,
        ],
        simulatedAlerts: [
          {
            id: `sim-appr-${Date.now()}`,
            channel: "whatsapp" as const,
            eventType: "status_update" as const,
            recipient: "worker" as const,
            recipientName: worker?.name ?? "Worker",
            recipientNameUr: worker?.nameUr ?? "کاریگر",
            phone: worker?.phone ?? "+92 300 0000000",
            titleEn: "Account verified & approved",
            titleUr: "اکاؤنٹ تصدیق اور منظور ہو گیا",
            bodyEn: `Roshan Rozgar: Congratulations ${worker?.name ?? ""}! Your profile is now verified and visible to nearby households. Browse open jobs to start receiving work.`,
            bodyUr: `روشن روزگار: مبارک ہو ${worker?.nameUr ?? ""}! آپ کی پروفائل اب تصدیق شدہ ہے اور قریبی صارفین کو نظر آ رہی ہے۔`,
            timestamp: nowTimeLabel(),
            read: false,
            relatedRoute: "worker" as const,
            relatedTab: "jobs",
          },
          ...prev.simulatedAlerts,
        ].slice(0, 30),
      };
    });
  }, []);

  const rejectWorker = useCallback((workerId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((w) =>
        w.id === workerId
          ? {
              ...w,
              approvalStatus: "rejected",
              rejectionReason: reason.trim() || "Incomplete verification details submitted.",
            }
          : w
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          recipient: "worker",
          workerId,
          title: "Registration needs updates",
          titleUr: "رجسٹریشن میں تصحیح درکار ہے",
          body: reason.trim() || "Please update your profile details and re-submit.",
          bodyUr: reason.trim() || "براہ کرم اپنی پروفائل کی معلومات مکمل کر کے دوبارہ جمع کروائیں۔",
          timestamp: "Just now",
          read: false,
          category: "approval",
        },
        ...prev.notifications,
      ],
      simulatedAlerts: [
        {
          id: `sim-rej-${Date.now()}`,
          channel: "sms" as const,
          eventType: "status_update" as const,
          recipient: "worker" as const,
          recipientName: prev.workers.find((w) => w.id === workerId)?.name ?? "Worker",
          recipientNameUr: prev.workers.find((w) => w.id === workerId)?.nameUr ?? "کاریگر",
          phone: prev.workers.find((w) => w.id === workerId)?.phone ?? "+92 300 0000000",
          titleEn: "Verification update needed",
          titleUr: "رجسٹریشن میں تصحیح درکار ہے",
          bodyEn: `ROSHAN: Your worker registration needs updates: ${reason.trim() || "Incomplete details."}`,
          bodyUr: `روشن روزگار: آپ کی رجسٹریشن میں تصحیح درکار ہے: ${reason.trim() || "معلومات نامکمل ہیں"}۔`,
          timestamp: nowTimeLabel(),
          read: false,
          relatedRoute: "worker" as const,
          relatedTab: "register",
        },
        ...prev.simulatedAlerts,
      ].slice(0, 30),
    }));
  }, []);

  const sendMessage = useCallback(
    (
      threadId: string,
      senderRole: "customer" | "worker",
      senderName: string,
      kind: MessageKind,
      text: string,
      options?: { mediaUrl?: string; voiceDurationSec?: number }
    ) => {
      const timeLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        threadId,
        senderRole,
        senderName,
        kind,
        text,
        mediaUrl: options?.mediaUrl,
        voiceDurationSec: options?.voiceDurationSec,
        timestamp: timeLabel,
      };
      setState((prev) => {
        const thread = prev.threads.find((t) => t.id === threadId);
        const recipientRole: AlertRecipient = senderRole === "worker" ? "customer" : "worker";
        const recipientWorker = thread ? prev.workers.find((w) => w.id === thread.workerId) : undefined;
        const previewSnippet =
          kind === "voice"
            ? `voice note (${options?.voiceDurationSec ?? 8}s)`
            : kind === "image"
            ? "a site photo"
            : `"${text.slice(0, 80)}${text.length > 80 ? "..." : ""}"`;

        const newAlert: SimulatedAlert | null = thread
          ? {
              id: `sim-msg-${Date.now()}`,
              channel: "whatsapp",
              eventType: "new_message",
              recipient: recipientRole,
              recipientName:
                recipientRole === "customer"
                  ? thread.customerName
                  : recipientWorker?.name ?? "Worker",
              recipientNameUr:
                recipientRole === "customer"
                  ? thread.customerName
                  : recipientWorker?.nameUr ?? "کاریگر",
              phone:
                recipientRole === "customer"
                  ? "+92 300 9123401"
                  : recipientWorker?.phone ?? "+92 300 4128931",
              titleEn: `New message from ${senderName}`,
              titleUr: `${senderName} کی طرف سے نیا پیغام`,
              bodyEn: `Roshan Rozgar: ${senderName} sent ${previewSnippet} regarding '${thread.jobTitle}'.`,
              bodyUr: `روشن روزگار: ${senderName} نے '${thread.jobTitle}' پر نیا پیغام بھیجا: ${previewSnippet}`,
              timestamp: timeLabel,
              read: false,
              relatedRoute: "worker",
              relatedTab: "messages",
            }
          : null;

        return {
          ...prev,
          messages: [...prev.messages, newMsg],
          simulatedAlerts: newAlert
            ? [newAlert, ...prev.simulatedAlerts].slice(0, 30)
            : prev.simulatedAlerts,
        };
      });
    },
    []
  );

  const markThreadRead = useCallback((threadId: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((recipient: "worker" | "admin", workerId?: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => {
        if (n.recipient !== recipient) return n;
        if (recipient === "worker" && workerId && n.workerId !== workerId) return n;
        return { ...n, read: true };
      }),
    }));
  }, []);

  const triggerSimulatedAlert = useCallback(
    (params: { channel: AlertChannel; eventType: AlertEventType; recipient: AlertRecipient }) => {
      setState((prev) => {
        const activeWorker =
          prev.workers.find((w) => w.id === prev.activeWorkerId) ?? prev.workers[0];
        const sampleJob = prev.jobs.find((j) => j.status === "open") ?? prev.jobs[0];
        const customerName = "Ayesha Siddiqui";
        const customerNameUr = "عائشہ صدیقی";
        const recipientName = params.recipient === "worker" ? activeWorker.name : customerName;
        const recipientNameUr =
          params.recipient === "worker" ? activeWorker.nameUr : customerNameUr;
        const phone = params.recipient === "worker" ? activeWorker.phone : "+92 300 9123401";
        const prefix = params.channel === "sms" ? "ROSHAN:" : "Roshan Rozgar:";
        const prefixUr = "روشن روزگار:";

        let titleEn = "";
        let titleUr = "";
        let bodyEn = "";
        let bodyUr = "";
        let relatedRoute: PageRoute = params.recipient === "worker" ? "worker" : "customer";
        let relatedTab = "jobs";

        if (params.eventType === "job_match") {
          if (params.recipient === "worker") {
            titleEn = "New nearby job match";
            titleUr = "آپ کے قریب نیا کام دستیاب ہے";
            bodyEn = `${prefix} ${sampleJob.title} in ${sampleJob.area}, ${sampleJob.city}${
              sampleJob.budget ? ` (Budget: PKR ${sampleJob.budget.toLocaleString()})` : ""
            }. Reply YES or open the app to submit your rate.`;
            bodyUr = `${prefixUr} ${sampleJob.area}، ${sampleJob.city} میں نیا کام "${
              sampleJob.titleUr ?? sampleJob.title
            }" دستیاب ہے۔ ریٹ بھیجنے کے لیے ایپ کھولیں۔`;
          } else {
            titleEn = "Verified pros matched to your job";
            titleUr = "آپ کے کام کے لیے تصدیق شدہ کاریگر تیار";
            bodyEn = `${prefix} 3 verified professionals near ${sampleJob.area}, ${sampleJob.city} matched '${sampleJob.title}'. Compare quotes now.`;
            bodyUr = `${prefixUr} ${sampleJob.area} کے قریب 3 تصدیق شدہ کاریگر آپ کے کام کے لیے دستیاب ہیں۔ ریٹس کا موازنہ کریں۔`;
          }
        } else if (params.eventType === "status_update") {
          if (params.recipient === "worker") {
            titleEn = "Customer confirmed booking";
            titleUr = "صارف نے بکنگ کنفرم کر دی";
            bodyEn = `${prefix} Booking confirmed for '${sampleJob.title}'. Arrival scheduled for ${sampleJob.preferredDate}.`;
            bodyUr = `${prefixUr} '${sampleJob.titleUr ?? sampleJob.title}' کی بکنگ کنفرم ہو گئی۔ تاریخ: ${sampleJob.preferredDate}۔`;
            relatedTab = "overview";
          } else {
            titleEn = "Technician is on the way";
            titleUr = "کاریگر آپ کے گھر کی طرف روانہ";
            bodyEn = `${prefix} ${activeWorker.name} (Verified) is on the way for '${sampleJob.title}'. Expected arrival: 20 minutes.`;
            bodyUr = `${prefixUr} ${activeWorker.nameUr} (تصدیق شدہ) آپ کے کام کے لیے روانہ ہو گئے ہیں۔ متوقع آمد: 20 منٹ۔`;
            relatedTab = "jobs";
          }
        } else {
          relatedRoute = "worker";
          relatedTab = "messages";
          if (params.recipient === "worker") {
            titleEn = "New message from customer";
            titleUr = "صارف کا نیا پیغام";
            bodyEn = `${prefix} ${customerName}: "Gate pass is ready — please bring the spare breaker if available."`;
            bodyUr = `${prefixUr} ${customerNameUr}: "گیٹ پاس تیار ہے، برائے مہربانی اضافی بریکر ساتھ لیتے آئیں۔"`;
          } else {
            titleEn = "New voice note from worker";
            titleUr = "کاریگر کا نیا صوتی پیغام";
            bodyEn = `${prefix} ${activeWorker.name} sent a 10s voice note on '${sampleJob.title}'. Tap to listen inside Messages.`;
            bodyUr = `${prefixUr} ${activeWorker.nameUr} نے '${sampleJob.titleUr ?? sampleJob.title}' پر 10 سیکنڈ کا صوتی پیغام بھیجا ہے۔`;
          }
        }

        const alert: SimulatedAlert = {
          id: `sim-man-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          channel: params.channel,
          eventType: params.eventType,
          recipient: params.recipient,
          recipientName,
          recipientNameUr,
          phone,
          titleEn,
          titleUr,
          bodyEn,
          bodyUr,
          timestamp: nowTimeLabel(),
          read: false,
          relatedRoute,
          relatedTab,
        };

        return {
          ...prev,
          simulatedAlerts: [alert, ...prev.simulatedAlerts].slice(0, 30),
        };
      });
    },
    []
  );

  const markSimulatedAlertRead = useCallback((alertId: string) => {
    setState((prev) => ({
      ...prev,
      simulatedAlerts: prev.simulatedAlerts.map((a) =>
        a.id === alertId ? { ...a, read: true } : a
      ),
    }));
  }, []);

  const markAllSimulatedAlertsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      simulatedAlerts: prev.simulatedAlerts.map((a) => ({ ...a, read: true })),
    }));
  }, []);

  const clearSimulatedAlerts = useCallback(() => {
    setState((prev) => ({ ...prev, simulatedAlerts: [] }));
  }, []);

  const openLocationMap = useCallback((target: MapTarget) => {
    setMapTarget(target);
  }, []);

  const closeLocationMap = useCallback(() => {
    setMapTarget(null);
  }, []);

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState((prev) => ({
      ...INITIAL_APP_STATE,
      language: prev.language,
      activeRoute: prev.activeRoute,
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        pendingRouteTab,
        clearPendingRouteTab,
        toast,
        dismissToast,
        showToast,
        setLanguage,
        navigate,
        setActiveWorkerId,
        postJob,
        applyToJob,
        selectApplicant,
        updateJobStatus,
        submitJobReview,
        registerWorker,
        updateWorkerProfile,
        approveWorker,
        rejectWorker,
        sendMessage,
        markThreadRead,
        markAllNotificationsRead,
        alertPanelOpen,
        setAlertPanelOpen,
        triggerSimulatedAlert,
        markSimulatedAlertRead,
        markAllSimulatedAlertsRead,
        clearSimulatedAlerts,
        mapTarget,
        openLocationMap,
        closeLocationMap,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
