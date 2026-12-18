import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { Check, Download, ExternalLink, Printer, QrCode, X } from "lucide-react";
import { getUiTranslations } from "../data/ui-translations";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function downloadDataUrl(dataUrl, fileName) {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.closePath();
}

const menuFonts = {
  en: "DM Sans",
  hi: "Noto Sans Devanagari",
  gu: "Noto Sans Gujarati",
  mr: "Noto Sans Devanagari",
  ta: "Noto Sans Tamil",
  te: "Noto Sans Telugu",
  kn: "Noto Sans Kannada",
  ml: "Noto Sans Malayalam",
  bn: "Noto Sans Bengali",
  pa: "Noto Sans Gurmukhi",
};

const printFontFamilies = {
  en: "DM+Sans",
  hi: "Noto+Sans+Devanagari",
  gu: "Noto+Sans+Gujarati",
  mr: "Noto+Sans+Devanagari",
  ta: "Noto+Sans+Tamil",
  te: "Noto+Sans+Telugu",
  kn: "Noto+Sans+Kannada",
  ml: "Noto+Sans+Malayalam",
  bn: "Noto+Sans+Bengali",
  pa: "Noto+Sans+Gurmukhi",
};

export default function QrModal({ restaurant, language = "en", onClose }) {
  const [qrData, setQrData] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const copy = getUiTranslations(language).qr;
  const menuUrl = useMemo(
    () => new URL(`/${restaurant.slug}`, window.location.origin).toString(),
    [restaurant.slug],
  );

  useEffect(() => {
    let current = true;
    QRCode.toDataURL(menuUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 1000,
      color: { dark: "#17251f", light: "#ffffff" },
    }).then((data) => {
      if (current) setQrData(data);
    }).catch(() => {
      if (current) setError(copy.createError);
    });
    return () => { current = false; };
  }, [menuUrl, copy.createError]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [onClose]);

  const downloadQr = () => {
    if (!qrData) return;
    downloadDataUrl(qrData, `${restaurant.slug}-menu-qr.png`);
  };

  const downloadTableCard = async () => {
    if (!qrData) return;
    setDownloading(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1620;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");
      const menuFont = menuFonts[language] || menuFonts.en;
      if (document.fonts?.load) {
        await document.fonts.load(`500 30px "${menuFont}"`).catch(() => []);
        await document.fonts.load("600 25px Manrope").catch(() => []);
      }

      const background = context.createLinearGradient(0, 0, 1080, 1350);
      background.addColorStop(0, restaurant.theme === "royal" ? "#2a1519" : "#253d34");
      background.addColorStop(1, restaurant.theme === "royal" ? "#4b292d" : "#3f5b4b");
      context.fillStyle = background;
      context.fillRect(0, 0, 1080, 1350);

      context.strokeStyle = restaurant.theme === "royal" ? "#c9a66f" : "#d2c4a5";
      context.lineWidth = 3;
      roundedRect(context, 38, 38, 1004, 1544, 28);
      context.stroke();

      context.textAlign = "center";
      context.fillStyle = "#e4d3b1";
      context.font = "600 25px Manrope, Arial, sans-serif";
      context.letterSpacing = "6px";
      context.fillText(copy.cardEyebrow, 540, 145, 920);

      const qrImage = new Image();
      qrImage.src = qrData;
      await new Promise((resolve, reject) => {
        qrImage.onload = resolve;
        qrImage.onerror = reject;
      });

      let logoImage = null;
      if (restaurant.logoImage) {
        logoImage = await new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => resolve(null);
          image.src = restaurant.logoImage;
        });
      }
      if (logoImage) context.drawImage(logoImage, 502, 184, 76, 76);

      context.fillStyle = "#fffaf0";
      context.font = "600 78px Georgia, serif";
      context.letterSpacing = "0px";
      context.fillText(restaurant.name, 540, 348, 900);

      context.fillStyle = "#e4d3b1";
      context.font = `500 30px "${menuFont}", sans-serif`;
      context.fillText(copy.cardScan, 540, 422, 920);

      context.fillStyle = "#ffffff";
      roundedRect(context, 180, 474, 720, 864, 28);
      context.fill();
      context.drawImage(qrImage, 210, 576, 660, 660);

      context.fillStyle = "#fffaf0";
      context.font = `500 31px "${menuFont}", sans-serif`;
      context.fillText(copy.camera, 540, 1428, 920);
      context.fillStyle = "#e4d3b1";
      context.font = "500 23px Manrope, Arial, sans-serif";
      context.fillText(copy.cardFooter, 540, 1500, 960);

      downloadDataUrl(canvas.toDataURL("image/png"), `${restaurant.slug}-qr-table-card.png`);
    } catch {
      setError(copy.exportError);
    } finally {
      setDownloading(false);
    }
  };

  const printTableCard = () => {
    if (!qrData) return;
    const popup = window.open("", "_blank", "width=520,height=720");
    if (!popup) {
      setError(copy.popupError);
      return;
    }
    const name = escapeHtml(restaurant.name);
    const descriptor = escapeHtml(restaurant.descriptor);
    const eyebrow = escapeHtml(copy.cardEyebrow);
    const scan = escapeHtml(copy.cardScan);
    const footer = escapeHtml(copy.cardFooter);
    const logo = escapeHtml(restaurant.logoImage || "");
    const printFont = printFontFamilies[language] || printFontFamilies.en;
    popup.document.open();
    popup.document.write(`<!doctype html><html lang="${escapeHtml(language)}"><head><title>${name} · ${escapeHtml(copy.title)}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${printFont}:wght@400;500;600;700&display=swap" />
      <style>
        *{box-sizing:border-box}body{margin:0;background:#f3f0e8;font-family:"${menuFonts[language] || menuFonts.en}",Arial,sans-serif;color:#fff}
        .card{width:100%;min-height:100vh;padding:34px;background:${restaurant.theme === "royal" ? "#321b20" : "#294238"};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
        .frame{border:1px solid #c9aa78;width:100%;min-height:calc(100vh - 68px);padding:38px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center}
        .eyebrow{font-size:10px;letter-spacing:3px;color:#d7c29e;margin-bottom:16px}.name{font:42px Georgia,serif;margin:0 0 10px}.desc{font-size:14px;color:#d7c29e;margin:0 0 20px}
        .logo{width:58px;height:58px;object-fit:contain;margin:0 auto 10px}.qr{width:min(76vw,350px);height:auto;background:white;padding:12px;border-radius:8px}.scan{font-size:12px;letter-spacing:1.5px;margin:22px 0 0}
        .footer{font-size:9px;letter-spacing:1.2px;color:#d7c29e;margin-top:24px}
        @page{size:4in 6in;margin:0}@media print{html,body{width:4in;height:6in}.card{width:4in;height:6in;min-height:6in;padding:12px}.frame{min-height:calc(6in - 24px);padding:16px 10px}.name{font-size:30px}.logo{width:42px;height:42px}.qr{width:2.45in;padding:8px}.eyebrow{margin-bottom:12px}.scan{margin-top:15px}.footer{margin-top:16px}}
      </style></head><body><main class="card"><section class="frame"><div class="eyebrow">${eyebrow}</div>${logo ? `<img class="logo" src="${logo}" alt="${name} logo" />` : ""}<h1 class="name">${name}</h1><p class="desc">${descriptor}</p><img class="qr" src="${qrData}" alt="QR code for the menu" /><p class="scan">${scan}</p><div class="footer">${footer}</div></section></main>
      <script>window.onload=()=>setTimeout(()=>window.print(),350);</script></body></html>`);
    popup.document.close();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(copy.copyError);
    }
  };

  return (
    <div className="qr-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="qr-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-title"
        aria-describedby="qr-description"
      >
        <div className="qr-dialog__header">
          <div className="qr-dialog__heading">
            <span className="qr-dialog__icon"><QrCode size={19} /></span>
            <div><span className="eyebrow">{copy.ready}</span><h2 id="qr-title">{copy.title}</h2></div>
          </div>
          <button ref={closeButtonRef} type="button" className="icon-button" onClick={onClose} aria-label={`${copy.title} · Close`}><X size={19} /></button>
        </div>

        <div className="qr-preview">
          <div className="qr-preview__frame">
            {qrData ? <img src={qrData} alt={`QR code linking to ${restaurant.name} menu`} /> : <div className="qr-loading"><span className="spinner" />{copy.creating}</div>}
          </div>
          <span className="eyebrow">{copy.scan}</span>
          <h3>{restaurant.name}</h3>
          <p>{restaurant.descriptor}</p>
          <span className="qr-preview__url">{menuUrl.replace(/^https?:\/\//, "")}</span>
        </div>

        {error && <p className="qr-error" role="alert">{error}</p>}
        <div className="qr-actions" aria-busy={downloading}>
          <button type="button" className="button button--dark" onClick={downloadQr} disabled={!qrData}>
            <Download size={16} /> {copy.download}
          </button>
          <button type="button" className="button button--outline" onClick={downloadTableCard} disabled={!qrData || downloading}>
            <Download size={16} /> {downloading ? copy.preparing : copy.tableCard}
          </button>
          <button type="button" className="button button--soft" onClick={printTableCard} disabled={!qrData}>
            <Printer size={16} /> {copy.print}
          </button>
          <button type="button" className="qr-copy" onClick={copyLink}>
            {copied ? <Check size={15} /> : <ExternalLink size={15} />}
            {copied ? copy.copied : copy.copy}
          </button>
        </div>
        <p id="qr-description" className="qr-footnote">{copy.footnote}</p>
      </section>
    </div>
  );
}