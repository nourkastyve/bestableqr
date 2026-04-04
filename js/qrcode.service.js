// ============================================================
// qr.service.js — Service QR Code & Export PDF
// Gère : génération du QR code, export PDF haute qualité
// Dépendances CDN : qrcodejs, jsPDF (chargées dans le HTML)
// ============================================================

const BRAND_NAME = "JeResto";
const PUBLIC_BASE_URL = "https://jeresto.fun";

// ─── Construire l'URL publique du menu ───────────────────────
export function buildMenuUrl(restaurantId) {
  return `${PUBLIC_BASE_URL}/menu.html?id=${restaurantId}`;
}

// ─── Générer le QR Code dans un conteneur DOM ────────────────
// containerEl : élément DOM où injecter le QR code
// restaurantId : ID du restaurant
// Retourne l'URL du menu
export function generateQRCode(containerEl, restaurantId) {
  containerEl.innerHTML = "";

  const url = buildMenuUrl(restaurantId);

  // QRCode est chargé via CDN (script global)
  new QRCode(containerEl, {
    text:           url,
    width:          200,
    height:         200,
    colorDark:      "#0D0D0D",
    colorLight:     "#F5F0E8",
    correctLevel:   QRCode.CorrectLevel.H
  });

  return url;
}

// ─── Obtenir le canvas du QR code généré ─────────────────────
export function getQRCanvas(containerEl) {
  return containerEl.querySelector("canvas");
}

// ─── Exporter le QR code en PDF A5 haute qualité ─────────────
// restaurantData : { name, address, city }
// restaurantId   : ID pour construire l'URL
export function exportToPDF(restaurantData, restaurantId, containerEl) {
  const canvas = getQRCanvas(containerEl);
  if (!canvas) {
    throw new Error("QR code introuvable. Générez-le d'abord.");
  }

  // jsPDF est chargé via CDN (variable globale window.jspdf)
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: "mm", format: "a5" });

  const W = 148; // largeur A5 en mm
  const H = 210; // hauteur A5 en mm

  // ── Fond crème ───────────────────────────────────────────
  pdf.setFillColor(245, 240, 232);
  pdf.rect(0, 0, W, H, "F");

  // ── Bordure dorée ────────────────────────────────────────
  pdf.setDrawColor(201, 168, 76);
  pdf.setLineWidth(0.8);
  pdf.rect(6, 6, W - 12, H - 12);

  // ── Logo / marque ────────────────────────────────────────
  pdf.setFont("times", "bold");
  pdf.setFontSize(22);
  pdf.setTextColor(13, 13, 13);
  pdf.text(BRAND_NAME, W / 2, 26, { align: "center" });

  // ── Ligne décorative sous le logo ────────────────────────
  pdf.setLineWidth(0.3);
  pdf.setDrawColor(201, 168, 76);
  pdf.line(W / 2 - 20, 30, W / 2 + 20, 30);

  // ── Nom du restaurant ────────────────────────────────────
  pdf.setFont("times", "italic");
  pdf.setFontSize(15);
  pdf.setTextColor(90, 82, 72);
  const name = restaurantData?.name || "Notre Menu";
  pdf.text(name, W / 2, 40, { align: "center" });

  // ── Ville ────────────────────────────────────────────────
  if (restaurantData?.city) {
    pdf.setFont("times", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(138, 128, 112);
    pdf.text(restaurantData.city, W / 2, 47, { align: "center" });
  }

  // ── QR Code (centré) ─────────────────────────────────────
  const imgData = canvas.toDataURL("image/png");
  const qrSize  = 84; // taille en mm
  const qrX     = (W - qrSize) / 2;
  pdf.addImage(imgData, "PNG", qrX, 56, qrSize, qrSize);

  // ── Ligne décorative sous le QR ──────────────────────────
  pdf.setDrawColor(201, 168, 76);
  pdf.setLineWidth(0.3);
  pdf.line(W / 2 - 25, 148, W / 2 + 25, 148);

  // ── Instruction ──────────────────────────────────────────
  pdf.setFont("times", "italic");
  pdf.setFontSize(11);
  pdf.setTextColor(90, 82, 72);
  pdf.text("Scannez pour accéder au menu", W / 2, 157, { align: "center" });

  // ── URL courte ───────────────────────────────────────────
  pdf.setFont("courier", "normal");
  pdf.setFontSize(7);
  pdf.setTextColor(160, 150, 140);
  const url = buildMenuUrl(restaurantId);
  pdf.text(url, W / 2, 165, { align: "center" });

  // ── Pied de page ─────────────────────────────────────────
  pdf.setFont("times", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(201, 168, 76);
  pdf.text("jeresto.fun", W / 2, H - 12, { align: "center" });

  // ── Téléchargement ───────────────────────────────────────
  const filename = `jeresto-${(name).replace(/\s+/g, "-").toLowerCase()}.pdf`;
  pdf.save(filename);

  return filename;
}
