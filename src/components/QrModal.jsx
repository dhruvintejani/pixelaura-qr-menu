import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Check, Download, ExternalLink, Printer, QrCode, X } from "lucide-react";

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

export default function QrModal({ restaurant, onClose }) {
  const [qrData, setQrData] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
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
      if (current) setError("The QR code could not be created. Please try again.");
    });
    return () => { current = false; };
  }, [menuUrl]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const downloadQr = () => {
    if (!qrData) return;
    downloadDataUrl(qrData, `${restaurant.slug}-menu-qr.png`);
  };

  const downloadTableCard = async () => {
    if (!qrData) return;
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");

      const background = context.createLinearGradient(0, 0, 1080, 1350);
      background.addColorStop(0, restaurant.theme === "royal" ? "#2a1519" : "#253d34");
      background.addColorStop(1, restaurant.theme === "royal" ? "#4b292d" : "#3f5b4b");
      context.fillStyle = background;
      context.fillRect(0, 0, 1080, 1350);

      context.strokeStyle = restaurant.theme === "royal" ? "#c9a66f" : "#d2c4a5";
      context.lineWidth = 3;
      roundedRect(context, 38, 38, 1004, 1274, 28);
      context.stroke();

      context.textAlign = "center";
      context.fillStyle = "#e4d3b1";
      context.font = "600 25px Manrope, Arial, sans-serif";
      context.letterSpacing = "7px";
      context.fillText("A MENU MADE TO BE SAVOURED", 540, 145);

      context.fillStyle = "#fffaf0";
      context.font = "600 78px Georgia, serif";
      context.letterSpacing = "0px";
      context.fillText(restaurant.name, 540, 268, 900);

      context.fillStyle = "#e4d3b1";
      context.font = "400 30px Arial, sans-serif";
      context.fillText("SCAN TO EXPLORE OUR MENU", 540, 340);

      const qrImage = new Image();
      qrImage.src = qrData;
      await new Promise((resolve, reject) => {
        qrImage.onload = resolve;
        qrImage.onerror = reject;
      });

      context.fillStyle = "#ffffff";
      roundedRect(context, 180, 405, 720, 720, 28);
      context.fill();
      context.drawImage(qrImage, 210, 435, 660, 660);

      context.fillStyle = "#fffaf0";
      context.font = "500 31px Arial, sans-serif";
      context.fillText("Point your camera here", 540, 1200);
      context.fillStyle = "#e4d3b1";
      context.font = "500 23px Arial, sans-serif";
      context.fillText("DIGITAL MENU  ·  PIXELAURA TECHNOLOGIES", 540, 1255);

      downloadDataUrl(canvas.toDataURL("image/png"), `${restaurant.slug}-qr-table-card.png`);
    } catch {
      setError("The table card could not be exported on this device.");
    } finally {
      setDownloading(false);
    }
  };

  const printTableCard = () => {
    if (!qrData) return;
    const popup = window.open("", "_blank", "width=520,height=720");
    if (!popup) {
      setError("Please allow pop-ups to print the table card.");
      return;
    }
    const name = escapeHtml(restaurant.name);
    const descriptor = escapeHtml(restaurant.descriptor);
    popup.document.open();
    popup.document.write(`<!doctype html><html><head><title>${name} · Menu QR</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <style>
        *{box-sizing:border-box}body{margin:0;background:#f3f0e8;font-family:Arial,sans-serif;color:#fff}
        .card{width:100%;min-height:100vh;padding:34px;background:${restaurant.theme === "royal" ? "#321b20" : "#294238"};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
        .frame{border:1px solid #c9aa78;width:100%;min-height:calc(100vh - 68px);padding:38px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center}
        .eyebrow{font-size:10px;letter-spacing:3px;color:#d7c29e;margin-bottom:30px}.name{font:42px Georgia,serif;margin:0 0 12px}.desc{font-size:14px;color:#d7c29e;margin:0 0 32px}
        img{width:min(76vw,350px);height:auto;background:white;padding:12px;border-radius:8px}.scan{font-size:12px;letter-spacing:2px;margin:28px 0 0}
        .footer{font-size:9px;letter-spacing:1.5px;color:#d7c29e;margin-top:34px}
        @page{size:4in 6in;margin:0}@media print{html,body{width:4in;height:6in}.card{width:4in;height:6in;min-height:6in;padding:12px}.frame{min-height:calc(6in - 24px);padding:20px 10px}.name{font-size:30px}img{width:2.55in;padding:8px}}
      </style></head><body><main class="card"><section class="frame"><div class="eyebrow">A MENU MADE TO BE SAVOURED</div><h1 class="name">${name}</h1><p class="desc">${descriptor}</p><img src="${qrData}" alt="QR code for the menu" /><p class="scan">SCAN TO EXPLORE OUR MENU</p><div class="footer">PIXELAURA TECHNOLOGIES</div></section></main>
      <script>window.onload=()=>setTimeout(()=>window.print(),350);</script></body></html>`);
    popup.document.close();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Your browser couldn't copy the link. You can copy it from the address bar.");
    }
  };

  return (
    <div className="qr-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="qr-dialog" role="dialog" aria-modal="true" aria-labelledby="qr-title">
        <div className="qr-dialog__header">
          <div className="qr-dialog__heading">
            <span className="qr-dialog__icon"><QrCode size={19} /></span>
            <div><span className="eyebrow">READY FOR YOUR TABLE</span><h2 id="qr-title">Your menu QR</h2></div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close QR code dialog"><X size={19} /></button>
        </div>

        <div className="qr-preview">
          <div className="qr-preview__frame">
            {qrData ? <img src={qrData} alt={`QR code linking to ${restaurant.name} menu`} /> : <div className="qr-loading"><span className="spinner" />Creating QR code…</div>}
          </div>
          <span className="eyebrow">SCAN TO EXPLORE</span>
          <h3>{restaurant.name}</h3>
          <p>{restaurant.descriptor}</p>
          <span className="qr-preview__url">{menuUrl.replace(/^https?:\/\//, "")}</span>
        </div>

        {error && <p className="qr-error" role="alert">{error}</p>}
        <div className="qr-actions">
          <button type="button" className="button button--dark" onClick={downloadQr} disabled={!qrData}>
            <Download size={16} /> Download QR PNG
          </button>
          <button type="button" className="button button--outline" onClick={downloadTableCard} disabled={!qrData || downloading}>
            <Download size={16} /> {downloading ? "Preparing…" : "Table card PNG"}
          </button>
          <button type="button" className="button button--soft" onClick={printTableCard} disabled={!qrData}>
            <Printer size={16} /> Print table card
          </button>
          <button type="button" className="qr-copy" onClick={copyLink}>
            {copied ? <Check size={15} /> : <ExternalLink size={15} />}
            {copied ? "Link copied" : "Copy permanent menu link"}
          </button>
        </div>
        <p className="qr-footnote">This QR code always opens this restaurant's menu URL. Update the menu content without changing the link.</p>
      </section>
    </div>
  );
}