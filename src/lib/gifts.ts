import { addYears } from "date-fns";

export type GiftPlan = "personal" | "family";
export type GiftDeliveryType = "now" | "date" | "code";

export const GIFT_PLAN_DETAILS: Record<
  GiftPlan,
  { label: string; annualPrice: number; yearlyDisplay: string; description: string }
> = {
  personal: {
    label: "Personal",
    annualPrice: 159,
    yearlyDisplay: "$159/year",
    description: "Everything in the app, for one person",
  },
  family: {
    label: "Family",
    annualPrice: 239,
    yearlyDisplay: "$239/year",
    description: "Everything in the app, for two people",
  },
};

export const OCCASION_MESSAGES: Record<string, string> = {
  "Mother's Day":
    "Happy Mother's Day! I set this up so you can stay organized, protected, and worry a little less each day. Love you.",
  "Father's Day":
    "Happy Father's Day! I wanted to give you something useful that helps keep everything in one place. Love you.",
  Birthday:
    "Happy Birthday! I set this up so your medications, appointments, and important info are all easy to find in one private place.",
  "Christmas / Holiday":
    "Happy Holidays! I wanted to give you a gift that helps make everyday life feel simpler and more organized.",
  "Just because":
    "I got this for you just because I care. I hope it helps make things easier and gives you extra peace of mind.",
};

export function generateGiftCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 12; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function computeGiftExpiry(from = new Date()) {
  return addYears(from, 1).toISOString();
}
