import "server-only";
import nodemailer from "nodemailer";
import { cardImage } from "./card-image";
import { longDate, type Booking } from "./booking-types";
import type { GiftCard } from "./giftcard-types";
import { SITE } from "./stripe";

// Gift cards are emailed from the salon's Gmail. It stays off until an app password is saved.
const user = () => process.env.GMAIL_USER?.trim() || "ogbebarbers@gmail.com";
const pass = () => process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") ?? "";
export const emailOn = () => Boolean(pass());

const clean = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (p: number) => `£${(p / 100).toFixed(p % 100 ? 2 : 0)}`;

function design(card: GiftCard, picture: boolean) {
  const font = "font-family:Georgia,'Times New Roman',serif";
  return `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#0b0906">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#f5efe2;color:#14110b;border-radius:14px;border-collapse:separate">
<tr><td style="padding:12px 12px 0">${picture
    ? `<img src="cid:ogbe-gift-card" width="496" alt="OGBE gift card, ${money(card.amountPence)}, for ${clean(card.to)}" style="display:block;width:100%;height:auto;border-radius:10px">`
    : `<div style="${font};text-align:center;padding:24px 0"><div style="font-size:28px;letter-spacing:6px">OGBE</div><div style="font-size:14px;letter-spacing:4px">GIFT CARD</div><div style="font-size:56px">${money(card.amountPence)}</div><div style="font-size:19px">For ${clean(card.to)}</div></div>`}</td></tr>
<tr><td style="padding:18px 28px 8px;text-align:center">
<div style="font-size:14px">From ${clean(card.from)}</div>
${card.message ? `<p style="${font};font-size:16px;font-style:italic;margin:18px 0 0">&ldquo;${clean(card.message)}&rdquo;</p>` : ""}
<div style="border:1px solid #a98532;border-radius:8px;padding:16px;margin:22px 0 10px">
<div style="font-size:11px;letter-spacing:3px">YOUR CODE</div>
<div style="${font};font-size:24px;letter-spacing:2px;margin-top:6px">${card.code}</div></div>
<p style="font-size:14px;line-height:1.5">Show this card or code in the salon.<br>14-16 Bridge Street, Walsall, WS1 1HP<br>07501 774197</p>
${card.test ? '<p style="font-size:13px;color:#8a1f11"><strong>Test card: no money was taken and it cannot be spent.</strong></p>' : ""}
</td></tr>
<tr><td style="padding:0 28px 28px;text-align:center"><a href="${SITE}/book" style="display:inline-block;background:#14110b;color:#f5efe2;padding:13px 26px;border-radius:4px;text-decoration:none;font-size:15px">Book your visit</a><p style="font-size:14px;margin:14px 0 0"><a href="${SITE}/gift-cards#balance" style="color:#77591a">Check your balance</a></p></td></tr>
</table></body></html>`;
}

const sender = () => {
  const host = process.env.SMTP_HOST;
  return nodemailer.createTransport({
    host: host || "smtp.gmail.com", port: Number(process.env.SMTP_PORT) || 465, secure: !host,
    auth: { user: user(), pass: pass() }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000
  });
};

// Tells the customer their paid booking is confirmed. A failed email never loses the booking.
export async function emailBooking(b: Booking) {
  if (!emailOn()) return false;
  try {
    await sender().sendMail({
      from: { name: "OGBE Barbers & Salon", address: user() },
      to: b.email,
      subject: `Booking confirmed: ${longDate(b.date)} at ${b.time}`,
      text: `Hello ${b.name},\n\nYour booking is confirmed.\n\n${b.services.join(", ")} with ${b.staffName}\n${longDate(b.date)} at ${b.time}\nDeposit paid: £${(b.paidPence ?? 0) / 100}. Pay the rest in the salon.\nReference: ${b.id}\n\nOGBE Barbers & Salon, 14-16 Bridge Street, Walsall, WS1 1HP\nTo change or cancel, call 07501 774197.\nCancel at least 24 hours before your appointment and your £5 deposit is refunded. With less notice, or if you do not turn up, it is not refunded.`
    });
    return true;
  } catch (e) {
    console.error("Booking email failed", e);
    return false;
  }
}

// Sends to the recipient with a copy to the buyer. Returns false if it could not be sent.
export async function emailGiftCard(card: GiftCard) {
  if (!emailOn()) return false;
  // If the picture cannot be drawn, the email still goes with the details written out.
  const picture = await cardImage(card).catch((e) => { console.error("Gift card picture failed", e); return null; });
  try {
    await sender().sendMail({
      from: { name: "OGBE Barbers & Salon", address: user() },
      to: card.toEmail,
      bcc: card.buyerEmail && card.buyerEmail.toLowerCase() !== card.toEmail.toLowerCase() ? card.buyerEmail : undefined,
      subject: `${card.from} sent you a ${money(card.amountPence)} OGBE gift card`,
      text: `${card.from} has sent you a ${money(card.amountPence)} e-gift card for OGBE Barbers & Salon.\n\nCode: ${card.code}\n${card.message ? `\n"${card.message}"\n` : ""}\nShow this code in the salon: 14-16 Bridge Street, Walsall, WS1 1HP. 07501 774197.\n\nCheck your balance: ${SITE}/gift-cards#balance${card.test ? "\n\nTest card: no money was taken." : ""}`,
      html: design(card, Boolean(picture)),
      attachments: picture ? [{ filename: "OGBE-gift-card.png", content: picture, cid: "ogbe-gift-card", contentType: "image/png" }] : undefined
    });
    return true;
  } catch (e) {
    console.error("Gift card email failed", e);
    return false;
  }
}
