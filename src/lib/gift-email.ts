import type { GiftPlan } from "@/lib/gifts";
import { GIFT_PLAN_DETAILS } from "@/lib/gifts";

interface GiftEmailArgs {
  buyerName: string;
  recipientName: string;
  plan: GiftPlan;
  message?: string | null;
  code: string;
}

export function buildGiftEmailHtml({
  buyerName,
  recipientName,
  plan,
  message,
  code,
}: GiftEmailArgs) {
  const planLabel = GIFT_PLAN_DETAILS[plan].label;
  const claimUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/gift/redeem?code=${encodeURIComponent(code)}`;
  return `
  <div style="background:#F7F5F0;padding:28px;font-family:'Source Sans 3',Arial,sans-serif;color:#1E1C18;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #E9E4D8;border-radius:14px;padding:28px;">
      <h1 style="font-family:Lora,Georgia,serif;font-size:34px;line-height:1.25;margin:0 0 14px;">You've received a gift from ${escapeHtml(
        buyerName
      )}</h1>
      <p style="font-size:18px;line-height:1.65;margin:0 0 14px;">
        ${escapeHtml(recipientName || "You")} have been gifted 1 year of Second Half Today ${escapeHtml(planLabel)}.
      </p>
      ${
        message
          ? `<blockquote style="margin:0 0 18px;padding:14px 16px;border-left:4px solid #C17D2A;background:#FFF8EA;font-size:18px;line-height:1.65;">${escapeHtml(
              message
            )}</blockquote>`
          : ""
      }
      <p style="font-size:18px;line-height:1.65;margin:0 0 12px;">Second Half Today helps older adults manage medications, appointments, home tasks, documents, and scam protection in one private place.</p>
      <ul style="font-size:18px;line-height:1.65;margin:0 0 20px;padding-left:22px;">
        <li>Medication tracking and refill reminders</li>
        <li>Scam Shield checks for suspicious messages</li>
        <li>Appointments, documents, and trusted contacts in one place</li>
      </ul>
      <p style="margin:0 0 20px;">
        <a href="${claimUrl}" style="display:inline-block;background:#C17D2A;color:#fff;text-decoration:none;border-radius:10px;padding:14px 22px;font-size:18px;font-weight:700;">Claim your gift and get started →</a>
      </p>
      <p style="font-size:18px;line-height:1.65;margin:0 0 8px;">This gift was purchased by ${escapeHtml(
        buyerName
      )} and includes 1 year of Second Half Today ${escapeHtml(planLabel)}.</p>
      <p style="font-size:16px;color:#5E5648;margin:16px 0 0;">Questions? Email us at hello@secondhalftoday.com · Second Half Today · Private by design</p>
    </div>
  </div>`;
}

export async function sendGiftEmail({
  to,
  buyerName,
  recipientName,
  plan,
  message,
  code,
}: {
  to: string;
  buyerName: string;
  recipientName: string;
  plan: GiftPlan;
  message?: string | null;
  code: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.WEEKLY_SUMMARY_FROM_EMAIL;
  if (!apiKey || !from) {
    throw new Error("Missing RESEND_API_KEY or WEEKLY_SUMMARY_FROM_EMAIL");
  }
  const subject = `${buyerName} gave you a gift — Second Half Today`;
  const html = buildGiftEmailHtml({ buyerName, recipientName, plan, message, code });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  if (!response.ok) {
    throw new Error("Failed to send gift email");
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
