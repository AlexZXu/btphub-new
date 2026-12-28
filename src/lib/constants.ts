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
