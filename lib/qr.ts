import qrcode from "qrcode-generator";

// A QR code as a picture that can be used in <img src>.
export function qrImage(text: string) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createDataURL(8, 16);
}
