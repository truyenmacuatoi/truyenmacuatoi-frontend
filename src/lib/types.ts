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

/** The reader who sent a story: only the name they chose to show (no profile, no account handle). */
export interface StoryAuthor {
  displayName: string;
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
  /** The site has a reading of this story on YouTube ("Có bản đọc"). */
  hasAudio?: boolean;
  publishedAt?: string;
}

export interface StoryDetail extends StorySummary {
  contentHtml: string;
  /** YouTube video id of the site's reading, when there is one. */
  youtubeVideoId?: string;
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
  /** False until a member who signed up with Google picks a pen name. */
  penNameSet: boolean;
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
