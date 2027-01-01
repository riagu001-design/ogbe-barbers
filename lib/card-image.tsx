import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { GiftCard } from "./giftcard-types";
import { qrImage } from "./qr";
import { SITE } from "./stripe";

// The gift card on the website, drawn as a picture so it can go inside the email.
const asset = (name: string) => readFile(path.join(process.cwd(), "lib/card-assets", name));
const data = async (name: string, type: string) => `data:${type};base64,${(await asset(name)).toString("base64")}`;
const gold = "#a98532";

export async function cardImage(card: GiftCard) {
  const [disp, body, emblem, arch] = await Promise.all([asset("marcellus.ttf"), asset("figtree.ttf"), data("emblem.png", "image/png"), data("arch.jpg", "image/jpeg")]);
  const to = `For ${card.to}`;
  const amount = `£${(card.amountPence / 100).toFixed(card.amountPence % 100 ? 2 : 0)}`;
  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#f5efe2", color: "#14110b", fontFamily: "Marcellus" }}>
        <div style={{ position: "absolute", top: 25, left: 25, width: 990, height: 606, border: `2px solid ${gold}`, borderRadius: 16 }} />
        <div style={{ position: "absolute", top: 62, left: 73, width: 489, height: 532, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", width: 110, height: 110, borderRadius: 55, background: "#14110b", alignItems: "center", justifyContent: "center", marginRight: 25 }}>
              <img src={emblem} width={102} height={102} style={{ borderRadius: 51 }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 58, letterSpacing: 14 }}>OGBE</div>
              <div style={{ fontFamily: "Figtree", fontSize: 22, letterSpacing: 4 }}>BARBERS & SALON</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ fontSize: 35, letterSpacing: 12, color: "#77591a", marginRight: 10 }}>GIFT CARD</div>
            <div style={{ display: "flex", flex: 1, height: 2, background: gold }} />
          </div>
          <div style={{ fontSize: amount.length > 5 ? 120 : 156, lineHeight: 1 }}>{amount}</div>
          <div style={{ display: "block", fontSize: 37, lineHeight: 1.3, lineClamp: 2, wordBreak: "break-word" }}>{to}</div>
        </div>
        <div style={{ position: "absolute", top: 62, right: 68, width: 354, height: 532, display: "flex", padding: 9, border: `2px solid ${gold}`, borderRadius: "177px 177px 8px 8px" }}>
          <img src={arch} width={332} height={510} style={{ borderRadius: "166px 166px 4px 4px" }} />
        </div>
        <div style={{ position: "absolute", right: 91, bottom: 85, width: 210, height: 210, display: "flex", background: "#fff", border: `2px solid ${gold}`, borderRadius: 10, padding: 4 }}>
          <img src={qrImage(`${SITE}/gift-cards?code=${card.code}`)} width={198} height={198} />
        </div>
      </div>
    ),
    { width: 1040, height: 656, fonts: [{ name: "Marcellus", data: disp }, { name: "Figtree", data: body }] }
  );
  return Buffer.from(await image.arrayBuffer());
}
