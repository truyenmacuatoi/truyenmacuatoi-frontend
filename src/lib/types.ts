// Shapes returned by the backend (see backend/src/main/java/.../dto).

export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data?: T;
  errors?: Record<string, string>;
  requestId?: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
}

export interface StoryAuthor {
  username: string;
  displayName: string;
  trustedTeller: boolean;
}

export interface AuthorProfile {
  username: string;
  displayName: string;
  joinedAt: string;
  publishedCount: number;
  trustedTeller: boolean;
}

export interface StorySummary {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  category: Category;
  author?: StoryAuthor;
  /** Older backends send only this. */
  authorName?: string;
  coverUrl?: string;
  readingMinutes: number;
  namesChanged: boolean;
  publishedAt?: string;
}

export interface StoryDetail extends StorySummary {
  contentHtml: string;
}

export type StoryStatus = "PENDING" | "PUBLISHED" | "REJECTED" | "HIDDEN";

export interface MyStory {
  id: string;
  slug: string;
  title: string;
  category: Category;
  status: StoryStatus;
  rejectReason?: string;
  imageCount: number;
  createdAt: string;
  publishedAt?: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  username: string;
  role: "USER" | "EDITOR" | "ADMIN";
  emailVerified: boolean;
  hasPassword: boolean;
}

export interface Quota {
  pending: number;
  limit: number;
  remaining: number;
}

export interface AuthConfig {
  googleEnabled: boolean;
  googleClientId?: string;
  otpLength: number;
  otpResendCooldownSeconds: number;
}

export interface OtpIssue {
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface SubmissionRules {
  maxImages: number;
  maxFileSizeBytes: number;
  allowedContentTypes: string[];
  minContentLength: number;
  maxContentLength: number;
  maxPendingPerUser: number;
}
