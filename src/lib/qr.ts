import QRCode from "qrcode";

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    margin: 2,
    width: 640,
    // High error correction so the printable table card (see
    // src/lib/qr-card.ts) can overlay the Menuo mark on the QR's center
    // without breaking scannability.
    errorCorrectionLevel: "H",
    color: { dark: "#14120f", light: "#ffffffff" },
  });
}

/** Plain QR as SVG (for print shops and designers). */
export async function generateQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#14120f", light: "#ffffffff" },
  });
}
