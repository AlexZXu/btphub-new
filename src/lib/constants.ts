export const SERVICE_TYPES = ["1 Kid", "2 Kids", "1 Pet", "2 Pets"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

/** What a family can search for on the public pages. */
export const CARE_NEEDS = [
  { key: "babysitting", label: "Babysitting", phrase: "babysitting" },
  { key: "after-school", label: "After school", phrase: "after-school care" },
  { key: "date-night", label: "Date night", phrase: "a date night" },
  { key: "weekends", label: "Weekends", phrase: "weekends" },
  { key: "pets", label: "Pet sitting", phrase: "pet sitting" },
] as const;
export type CareNeed = (typeof CARE_NEEDS)[number]["key"];

export const SKILLS = [
  "Homework help", "Reading", "Arts and crafts", "Cooking", "Bedtime", "Toddlers",
  "Sports", "Swimming", "Music", "Dogs", "Cats", "Spanish", "Mandarin",
] as const;
export const CERTIFICATIONS = ["CPR", "First aid", "Babysitting course", "Lifeguard"] as const;
export const SCHOOL_YEARS = ["Middle school", "Freshman", "Sophomore", "Junior", "Senior", "College"] as const;

export const POST_TYPES = ["need-sitter", "available", "recommendation", "question"] as const;
export type PostType = (typeof POST_TYPES)[number];
export const REPORT_TARGETS = ["member", "post", "booking", "review"] as const;
