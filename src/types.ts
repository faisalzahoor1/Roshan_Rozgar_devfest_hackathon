export type Language = "en" | "ur";

export type PageRoute = "home" | "customer" | "worker" | "madadgar" | "admin";

export type Profession =
  | "electrician"
  | "plumber"
  | "carpenter"
  | "painter"
  | "ac_technician"
  | "mason"
  | "solar_technician"
  | "handyman";

export type ApprovalStatus = "approved" | "pending" | "rejected";

export type JobStatus = "open" | "assigned" | "in_progress" | "completed";

export interface Review {
  id: string;
  jobId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Worker {
  id: string;
  name: string;
  nameUr: string;
  profession: Profession;
  secondarySkills: string[];
  experienceYears: number;
  dailyWage: number; // PKR
  city: string;
  area: string;
  phone: string;
  photoUrl?: string;
  initials: string;
  avatarTone: string;
  cnicMasked: string;
  bio: string;
  bioUr: string;
  languages: string[];
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  rating: number;
  reviewsCount: number;
  completedJobs: number;
  available: boolean;
  joinedDate: string;
  reviews: Review[];
}

export interface CustomerProfile {
  id: string;
  name: string;
  nameUr: string;
  city: string;
  area: string;
  phone: string;
  jobsPosted: number;
  joinedDate: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  workerId: string;
  proposedWage: number;
  note: string;
  appliedAt: string;
  status: "submitted" | "selected" | "declined";
}

export interface JobPost {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  titleUr?: string;
  description: string;
  category: Profession;
  city: string;
  area: string;
  budget?: number; // Optional PKR
  preferredDate: string;
  status: JobStatus;
  assignedWorkerId?: string;
  progressPercent: number;
  createdAt: string;
  completedAt?: string;
  customerRated?: boolean;
}

export type MessageKind = "text" | "image" | "voice";

export interface ChatMessage {
  id: string;
  threadId: string;
  senderRole: "customer" | "worker";
  senderName: string;
  kind: MessageKind;
  text: string;
  mediaUrl?: string;
  voiceDurationSec?: number;
  timestamp: string;
}

export interface MessageThread {
  id: string;
  jobId: string;
  jobTitle: string;
  workerId: string;
  customerId: string;
  customerName: string;
  unreadCount: number;
}

export interface AppNotification {
  id: string;
  recipient: "worker" | "customer" | "admin";
  workerId?: string;
  title: string;
  titleUr: string;
  body: string;
  bodyUr: string;
  timestamp: string;
  read: boolean;
  category: "job" | "approval" | "message" | "rating";
}

export interface MadadgarAction {
  labelEn: string;
  labelUr: string;
  route: PageRoute;
  tab?: string;
}

export interface MadadgarMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  lang: Language;
  timestamp: string;
  engine?: "gemini" | "demo";
  action?: MadadgarAction;
  isError?: boolean;
}

export type AlertChannel = "whatsapp" | "sms";

export type AlertEventType = "job_match" | "status_update" | "new_message";

export type AlertRecipient = "worker" | "customer";

export interface SimulatedAlert {
  id: string;
  channel: AlertChannel;
  eventType: AlertEventType;
  recipient: AlertRecipient;
  recipientName: string;
  recipientNameUr: string;
  phone: string;
  titleEn: string;
  titleUr: string;
  bodyEn: string;
  bodyUr: string;
  timestamp: string;
  read: boolean;
  relatedRoute?: PageRoute;
  relatedTab?: string;
}

export interface MapTarget {
  id: string;
  name: string;
  nameUr?: string;
  role: "worker" | "customer" | "job";
  subtitle?: string;
  area: string;
  city: string;
  phone?: string;
  photoUrl?: string;
  initials?: string;
  avatarTone?: string;
}

export interface AppState {
  language: Language;
  activeRoute: PageRoute;
  activeWorkerId: string;
  workers: Worker[];
  customers: CustomerProfile[];
  jobs: JobPost[];
  applications: JobApplication[];
  threads: MessageThread[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  simulatedAlerts: SimulatedAlert[];
}
