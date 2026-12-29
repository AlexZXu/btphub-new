import mongoose, { Schema, model, models, Types } from "mongoose";
import { POST_TYPES, REPORT_TARGETS, type PostType } from "@/lib/constants";

/* ---------- User ---------- */
export interface IUser {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: "customer" | "provider" | "admin";
  emailConfirmed: boolean;
  /** Goes up when the password changes, which ends every older session. */
  tokenVersion: number;
  /** Sample account. Blocked from logging in on a production server. */
  demo: boolean;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ["customer", "provider", "admin"], required: true },
  emailConfirmed: { type: Boolean, default: false },
  tokenVersion: { type: Number, default: 0 },
  demo: { type: Boolean, default: false },
});

/* ---------- State ---------- */
export interface IState {
  _id: Types.ObjectId;
  code: string;
  name: string;
  minHourlyWage: number;
}

const StateSchema = new Schema<IState>({
  code: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  minHourlyWage: { type: Number, required: true },
});

/* ---------- Neighborhood ---------- */
export interface INeighborhood {
  _id: Types.ObjectId;
  name: string;
  city: string;
  stateCode: string;
  zip: string;
  fee: number;
  county?: string;
  totalHomes?: number;
  oldestHome?: number; // year built
}

const NeighborhoodSchema = new Schema<INeighborhood>({
  name: { type: String, required: true },
  city: { type: String, required: true },
  stateCode: { type: String, required: true, uppercase: true },
  zip: { type: String, required: true },
  fee: { type: Number, default: 0 },
  county: String,
  totalHomes: Number,
  oldestHome: Number,
});

/* ---------- Customer ---------- */
export interface ICustomer {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  neighborhood: Types.ObjectId;
  streetAddress: string;
  city: string;
  zip: string;
  status: "pending" | "active" | "declined";
  decidedBy?: Types.ObjectId; // user who approved or declined them
  decidedAt?: Date;
  kidsAges: number[];
  pets: string;
  houseNotes: string; // only shown to a sitter with a confirmed booking
}

const CustomerSchema = new Schema<ICustomer>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  neighborhood: { type: Schema.Types.ObjectId, ref: "Neighborhood", required: true, index: true },
  streetAddress: { type: String, required: true },
  city: { type: String, required: true },
  zip: { type: String, required: true },
  status: { type: String, enum: ["pending", "active", "declined"], default: "pending", index: true },
  decidedBy: { type: Schema.Types.ObjectId, ref: "User" },
  decidedAt: Date,
  kidsAges: { type: [Number], default: [] },
  pets: { type: String, default: "" },
  houseNotes: { type: String, default: "" },
});

/* ---------- Provider ---------- */
export { SERVICE_TYPES, type ServiceType } from "@/lib/constants";

export interface IRate {
  serviceType: string;
  rate: number;
}

export interface IProvider {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  neighborhood: Types.ObjectId;
  streetAddress: string;
  city: string;
  zip: string;
  birthday: string; // YYYY-MM-DD
  bio: string;
  phone: string;
  startDate: string; // YYYY-MM-DD
  status: "pending" | "active" | "declined";
  decidedBy?: Types.ObjectId; // user who approved or declined them
  decidedAt?: Date;
  rates: IRate[];
  headline: string;
  skills: string[];
  certifications: string[]; // as entered by the sitter, not checked by anyone
  schoolYear: string;
  minKidAge: number;
}

const ProviderSchema = new Schema<IProvider>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  neighborhood: { type: Schema.Types.ObjectId, ref: "Neighborhood", required: true, index: true },
  streetAddress: { type: String, required: true },
  city: { type: String, required: true },
  zip: { type: String, required: true },
  birthday: { type: String, required: true },
  bio: { type: String, default: "" },
  phone: { type: String, default: "" },
  startDate: { type: String, required: true },
  status: { type: String, enum: ["pending", "active", "declined"], default: "pending", index: true },
  decidedBy: { type: Schema.Types.ObjectId, ref: "User" },
  decidedAt: Date,
  rates: [{ serviceType: String, rate: Number }],
  headline: { type: String, default: "" },
  skills: { type: [String], default: [] },
  certifications: { type: [String], default: [] },
  schoolYear: { type: String, default: "" },
  minKidAge: { type: Number, default: 0 },
});

/* ---------- Availability (provider schedule) ---------- */
export interface IAvailability {
  _id: Types.ObjectId;
  provider: Types.ObjectId;
  kind: "recurring" | "oneTime" | "exclusion";
  weekday?: number; // 0 (Sun) – 6 (Sat), recurring only
  repeats?: "weekly" | "biweekly";
  startDate?: string; // recurring range, YYYY-MM-DD
  endDate?: string;
  date?: string; // oneTime / exclusion, YYYY-MM-DD
  startTime: string; // HH:mm (24h)
  endTime: string;
}

const AvailabilitySchema = new Schema<IAvailability>({
  provider: { type: Schema.Types.ObjectId, ref: "Provider", required: true, index: true },
  kind: { type: String, enum: ["recurring", "oneTime", "exclusion"], required: true },
  weekday: Number,
  repeats: { type: String, enum: ["weekly", "biweekly"] },
  startDate: String,
  endDate: String,
  date: String,
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
});

/* ---------- Booking (service request) ---------- */
export interface IBooking {
  _id: Types.ObjectId;
  customer: Types.ObjectId;
  provider: Types.ObjectId;
  neighborhood: Types.ObjectId;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;
  status: "pending" | "accepted" | "denied" | "cancelled";
  serviceCategory: string; // e.g. "1 Kid"
  note: string;
  rate?: number; // hourly rate when the request was sent
  history: { status: string; by: string; at: Date }[];
}

const BookingSchema = new Schema<IBooking>(
  {
    customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    provider: { type: Schema.Types.ObjectId, ref: "Provider", required: true, index: true },
    neighborhood: { type: Schema.Types.ObjectId, ref: "Neighborhood", required: true },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    status: { type: String, enum: ["pending", "accepted", "denied", "cancelled"], default: "pending" },
    serviceCategory: { type: String, default: "1 Kid" },
    note: { type: String, default: "" },
    rate: Number,
    history: [{ _id: false, status: String, by: String, at: Date }],
  },
  { timestamps: true },
);

/* ---------- Info request (neighborhood request) ---------- */
export interface IInfoRequest {
  _id: Types.ObjectId;
  email: string;
  neighborhoodName: string;
  city: string;
  zip: string;
  stateCode: string;
  comments: string;
  status: "pending" | "processed";
}

const InfoRequestSchema = new Schema<IInfoRequest>(
  {
    email: { type: String, required: true },
    neighborhoodName: { type: String, required: true },
    city: { type: String, required: true },
    zip: { type: String, required: true },
    stateCode: { type: String, required: true, uppercase: true },
    comments: { type: String, default: "" },
    status: { type: String, enum: ["pending", "processed"], default: "pending" },
  },
  { timestamps: true },
);

/* ---------- Contact message ---------- */
export interface IContactMessage {
  _id: Types.ObjectId;
  name: string;
  email: string;
  subject: string;
  message: string;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: String,
    email: String,
    subject: String,
    message: String,
  },
  { timestamps: true },
);

/* ---------- Review ---------- */
export interface IReview {
  _id: Types.ObjectId;
  booking: Types.ObjectId;
  customer: Types.ObjectId;
  provider: Types.ObjectId;
  rating: number;
  text: string;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
    provider: { type: Schema.Types.ObjectId, ref: "Provider", required: true, index: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    text: { type: String, default: "" },
  },
  { timestamps: true },
);

/* ---------- Message (between the two sides of a booking) ---------- */
export interface IMessage {
  _id: Types.ObjectId;
  booking: Types.ObjectId;
  sender: Types.ObjectId;
  text: string;
  readAt?: Date;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    readAt: Date,
  },
  { timestamps: true },
);

/* ---------- Post (neighborhood feed) ---------- */
export interface IPost {
  _id: Types.ObjectId;
  neighborhood: Types.ObjectId;
  author: Types.ObjectId;
  type: PostType;
  text: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  replies: { _id: Types.ObjectId; author: Types.ObjectId; text: string; createdAt: Date }[];
  createdAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    neighborhood: { type: Schema.Types.ObjectId, ref: "Neighborhood", required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: POST_TYPES, required: true },
    text: { type: String, required: true },
    date: String,
    startTime: String,
    endTime: String,
    replies: [
      {
        author: { type: Schema.Types.ObjectId, ref: "User", required: true },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

/* ---------- Notification ---------- */
export interface INotification {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  type: string;
  text: string;
  href: string;
  readAt?: Date;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, required: true },
    text: { type: String, required: true },
    href: { type: String, required: true },
    readAt: Date,
  },
  { timestamps: true },
);

/* ---------- Report ---------- */
export interface IReport {
  _id: Types.ObjectId;
  reporter: Types.ObjectId;
  target: (typeof REPORT_TARGETS)[number];
  targetId: Types.ObjectId;
  reason: string;
  status: "open" | "closed";
  createdAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    reporter: { type: Schema.Types.ObjectId, ref: "User", required: true },
    target: { type: String, enum: REPORT_TARGETS, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true },
);

/* ---------- Rate limit counter ---------- */
export interface IRateLimit {
  _id: string;
  count: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<IRateLimit>({
  _id: String,
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
});

const m = models as Record<string, mongoose.Model<unknown>>;
export const User = (m.User as mongoose.Model<IUser>) ?? model<IUser>("User", UserSchema);
export const State = (m.State as mongoose.Model<IState>) ?? model<IState>("State", StateSchema);
export const Neighborhood =
  (m.Neighborhood as mongoose.Model<INeighborhood>) ?? model<INeighborhood>("Neighborhood", NeighborhoodSchema);
export const Customer =
  (m.Customer as mongoose.Model<ICustomer>) ?? model<ICustomer>("Customer", CustomerSchema);
export const Provider =
  (m.Provider as mongoose.Model<IProvider>) ?? model<IProvider>("Provider", ProviderSchema);
export const Availability =
  (m.Availability as mongoose.Model<IAvailability>) ?? model<IAvailability>("Availability", AvailabilitySchema);
export const Booking = (m.Booking as mongoose.Model<IBooking>) ?? model<IBooking>("Booking", BookingSchema);
export const InfoRequest =
  (m.InfoRequest as mongoose.Model<IInfoRequest>) ?? model<IInfoRequest>("InfoRequest", InfoRequestSchema);
export const ContactMessage =
  (m.ContactMessage as mongoose.Model<IContactMessage>) ??
  model<IContactMessage>("ContactMessage", ContactMessageSchema);
export const Review = (m.Review as mongoose.Model<IReview>) ?? model<IReview>("Review", ReviewSchema);
export const Message = (m.Message as mongoose.Model<IMessage>) ?? model<IMessage>("Message", MessageSchema);
export const Post = (m.Post as mongoose.Model<IPost>) ?? model<IPost>("Post", PostSchema);
export const Notification = (m.Notification as mongoose.Model<INotification>) ?? model<INotification>("Notification", NotificationSchema);
export const Report = (m.Report as mongoose.Model<IReport>) ?? model<IReport>("Report", ReportSchema);
export const RateLimit = (m.RateLimit as unknown as mongoose.Model<IRateLimit>) ?? model<IRateLimit>("RateLimit", RateLimitSchema);
