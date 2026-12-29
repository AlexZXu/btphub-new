import { z } from "zod";
import { CERTIFICATIONS, POST_TYPES, REPORT_TARGETS, SCHOOL_YEARS, SERVICE_TYPES, SKILLS } from "@/lib/constants";
import { yearsSince } from "@/lib/time";
import { passwordErrors } from "@/lib/validation";

// Messages are written for the person filling in the form. The API sends the
// first one back and the form shows it as is.
const text = (label: string, max: number) =>
  z
    .string(`Please fill in ${label}.`)
    .trim()
    .min(1, `Please fill in ${label}.`)
    .max(max, `Please keep ${label} under ${max} characters.`);
const optionalText = (label: string, max: number) =>
  z.string().trim().max(max, `Please keep ${label} under ${max} characters.`).default("");

const id = z.string().regex(/^[a-f\d]{24}$/i, "That link is out of date. Refresh the page and try again.");
const email = z.string("Please enter your email.").trim().toLowerCase().pipe(z.email("That email doesn't look right."));
const zip = z.string("Please enter a ZIP code.").trim().regex(/^\d{5}$/, "Please enter a 5-digit ZIP code.");
const time = z.string("Please pick a time.").regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Please pick a valid time.");
const date = z
  .string("Please pick a date.")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date.")
  .refine((d) => {
    const parsed = new Date(`${d}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(d);
  }, "Please pick a valid date.");
const password = z.string("Please enter a password.").superRefine((value, ctx) => {
  const errors = passwordErrors(value);
  if (errors.length) ctx.addIssue({ code: "custom", message: errors.join(" ") });
});

const inOrder = (v: { startTime: string; endTime: string }) => v.startTime < v.endTime;
const ORDER_MESSAGE = "The start time has to be before the end time.";

export const loginSchema = z.object({ email, password: z.string("Please enter your password.").min(1, "Please enter your password.") });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ token: z.string(), password });

export const signupSchema = z
  .object({
    role: z.enum(["customer", "provider"], "Please choose family or sitter."),
    email,
    firstName: text("your first name", 60),
    lastName: text("your last name", 60),
    password,
    birthday: date.optional(),
    streetAddress: text("your street address", 120),
    city: text("your city", 80),
    zip,
    neighborhoodId: id,
  })
  .superRefine((v, ctx) => {
    if (v.role !== "provider") return;
    if (!v.birthday) ctx.addIssue({ code: "custom", message: "Please enter your date of birth." });
    else if (yearsSince(v.birthday) < 13) {
      ctx.addIssue({ code: "custom", message: "You need to be at least 13 to babysit on BTPHub." });
    }
  });

export const contactSchema = z.object({
  name: text("your name", 100),
  email,
  subject: text("a subject", 150),
  message: text("a message", 4000),
});

export const infoRequestSchema = z.object({
  email,
  neighborhoodName: text("the neighborhood name", 100),
  city: text("the city", 80),
  zip,
  state: z.string("Please enter the state.").trim().toUpperCase().regex(/^[A-Z]{2}$/, "Please use the 2-letter state code."),
  comments: optionalText("your comments", 1000),
});

export const bookingSchema = z
  .object({
    providerId: id,
    date,
    startTime: time,
    endTime: time,
    serviceCategory: z.enum(SERVICE_TYPES, "Please pick what you need help with."),
    note: optionalText("your note", 500),
  })
  .refine(inOrder, ORDER_MESSAGE);

export const bookingActionSchema = z.object({ action: z.enum(["accept", "deny", "cancel"], "Unknown action.") });

export const availabilitySchema = z
  .discriminatedUnion(
    "kind",
    [
      z.object({
        kind: z.literal("recurring"),
        weekday: z.number("Please pick a weekday.").int().min(0).max(6),
        repeats: z.enum(["weekly", "biweekly"]).default("weekly"),
        startDate: date,
        endDate: date,
        startTime: time,
        endTime: time,
      }),
      z.object({ kind: z.literal("oneTime"), date, startTime: time, endTime: time }),
      z.object({ kind: z.literal("exclusion"), date, startTime: time, endTime: time }),
    ],
    "Unknown availability type.",
  )
  .refine(inOrder, ORDER_MESSAGE)
  .refine((v) => v.kind !== "recurring" || v.startDate <= v.endDate, "The first date has to be before the last date.");

export const ratesSchema = z.object({
  rates: z
    .array(
      z.object({
        serviceType: z.enum(SERVICE_TYPES),
        rate: z.number("Please enter a number.").min(1, "Rates start at $1 an hour.").max(200, "Rates can go up to $200 an hour."),
      }),
    )
    .refine((r) => new Set(r.map((x) => x.serviceType)).size === r.length, "Each type of care can only have one rate."),
});

export const sitterProfileSchema = z.object({
  headline: optionalText("your headline", 80),
  bio: optionalText("your bio", 600),
  phone: optionalText("your phone number", 30),
  schoolYear: z.enum(["", ...SCHOOL_YEARS]).default(""),
  minKidAge: z.number("Please enter an age.").int().min(0).max(17).default(0),
  skills: z.array(z.enum(SKILLS)).default([]),
  certifications: z.array(z.enum(CERTIFICATIONS)).default([]),
});

export const familyProfileSchema = z.object({
  kidsAges: z
    .array(z.number("Please enter ages as numbers.").int("Please use whole numbers for ages.").min(0).max(17, "Kids can be 0 to 17."))
    .max(10)
    .default([]),
  pets: optionalText("your pets", 200),
  houseNotes: optionalText("your house notes", 1000),
});

export const memberDecisionSchema = z.object({ action: z.enum(["approve", "decline"], "Unknown action.") });

export const reviewSchema = z.object({
  bookingId: id,
  rating: z.number("Please pick 1 to 5 stars.").int().min(1, "Please pick 1 to 5 stars.").max(5),
  text: optionalText("your review", 1000),
});

export const messageSchema = z.object({ text: text("a message", 1000) });

export const postSchema = z
  .object({
    type: z.enum(POST_TYPES, "Please pick a type of post."),
    text: text("your post", 1000),
    date: date.optional(),
    startTime: time.optional(),
    endTime: time.optional(),
  })
  .refine((v) => !v.startTime || !v.endTime || v.startTime < v.endTime, ORDER_MESSAGE);

export const reportSchema = z.object({
  target: z.enum(REPORT_TARGETS, "Unknown report."),
  targetId: id,
  reason: text("what happened", 1000),
});
export const reportStatusSchema = z.object({ status: z.enum(["open", "closed"]) });

export const neighborhoodSchema = z.object({
  name: text("the name", 100),
  city: text("the city", 80),
  stateCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Please pick a state."),
  zip,
  fee: z.number().min(0).optional(),
});
export const wageSchema = z.object({ minHourlyWage: z.coerce.number("Invalid minimum wage.").min(0, "Invalid minimum wage.").max(200) });
export const requestDecisionSchema = z.object({ action: z.enum(["approve", "deny"], "Unknown action.") });
