import "server-only";
import nodemailer from "nodemailer";
import type { GiftCard } from "./giftcard-types";
import { SITE } from "./stripe";

// Gift cards are emailed from the salon's Gmail. It stays off until an app password is saved.
const user = () => process.env.GMAIL_USER?.trim() || "ogbebarbers@gmail.com";
const pass = () => process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") ?? "";
export const emailOn = () => Boolean(pass());

const clean = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (p: number) => `£${(p / 100).toFixed(p % 100 ? 2 : 0)}`;

function design(card: GiftCard) {
  const font = "font-family:Georgia,'Times New Roman',serif";
  return `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#0b0906">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#f5efe2;color:#14110b;border-radius:14px;border-collapse:separate">
<tr><td style="padding:12px 12px 0"><img src="${SITE}/images/gift-email.jpg" width="496" alt="Inside the OGBE salon" style="display:block;width:100%;height:auto;border-radius:10px"></td></tr>
<tr><td style="padding:22px 28px 8px;text-align:center">
<img src="${SITE}/images/icon.png" width="64" height="64" alt="" style="border-radius:32px">
<div style="${font};font-size:28px;letter-spacing:6px;margin-top:10px">OGBE</div>
<div style="font-size:11px;letter-spacing:3px">BARBERS &amp; SALON</div>
<div style="${font};font-size:14px;letter-spacing:5px;color:#77591a;margin-top:22px">E-GIFT CARD</div>
<div style="${font};font-size:56px;margin:6px 0">${money(card.amountPence)}</div>
<div style="${font};font-size:19px">For ${clean(card.to)}</div>
<div style="font-size:14px;margin-top:4px">From ${clean(card.from)}</div>
${card.message ? `<p style="${font};font-size:16px;font-style:italic;margin:18px 0 0">&ldquo;${clean(card.message)}&rdquo;</p>` : ""}
<div style="border:1px solid #a98532;border-radius:8px;padding:16px;margin:22px 0 10px">
<div style="font-size:11px;letter-spacing:3px">YOUR CODE</div>
<div style="${font};font-size:24px;letter-spacing:2px;margin-top:6px">${card.code}</div></div>
<p style="font-size:14px;line-height:1.5">Show this code in the salon.<br>14-16 Bridge Street, Walsall, WS1 1HP<br>07501 774197</p>
${card.test ? '<p style="font-size:13px;color:#8a1f11"><strong>Test card: no money was taken and it cannot be spent.</strong></p>' : ""}
</td></tr>
<tr><td style="padding:0 28px 28px;text-align:center"><a href="${SITE}/book" style="display:inline-block;background:#14110b;color:#f5efe2;padding:13px 26px;border-radius:4px;text-decoration:none;font-size:15px">Book your visit</a></td></tr>
</table></body></html>`;
}

// Sends to the recipient with a copy to the buyer. Returns false if it could not be sent.
export async function emailGiftCard(card: GiftCard) {
  if (!emailOn()) return false;
  try {
    const host = process.env.SMTP_HOST;
    const transport = nodemailer.createTransport({
      host: host || "smtp.gmail.com", port: Number(process.env.SMTP_PORT) || 465, secure: !host,
      auth: { user: user(), pass: pass() }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000
    });
    await transport.sendMail({
      from: { name: "OGBE Barbers & Salon", address: user() },
      to: card.toEmail,
      bcc: card.buyerEmail && card.buyerEmail.toLowerCase() !== card.toEmail.toLowerCase() ? card.buyerEmail : undefined,
      subject: `${card.from} sent you a ${money(card.amountPence)} OGBE gift card`,
      text: `${card.from} has sent you a ${money(card.amountPence)} e-gift card for OGBE Barbers & Salon.\n\nCode: ${card.code}\n${card.message ? `\n"${card.message}"\n` : ""}\nShow this code in the salon: 14-16 Bridge Street, Walsall, WS1 1HP. 07501 774197.${card.test ? "\n\nTest card: no money was taken." : ""}`,
      html: design(card)
    });
    return true;
  } catch (e) {
    console.error("Gift card email failed", e);
    return false;
  }
}
