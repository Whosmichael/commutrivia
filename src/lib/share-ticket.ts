import { CATEGORY_META } from "@/lib/categories";
import type { Category, Language } from "@/types/trivia";

export interface ShareTicketInput {
  mode: "solo" | "battle";
  ticketCode: string;
  playerName: string;
  subtitle: string;
  score: number;
  accuracyPct: number;
  bestStreak: number;
  xpEarned: number;
  categoriesPlayed: Category[];
  language: Language;
  isDarkTheme?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a crisp 1080x1350 transit-ticket summary card PNG Blob using native
 * HTML5 2D Canvas (zero DOM-cloning dependencies, <40ms render).
 */
export async function renderShareTicketBlob(
  input: ShareTicketInput
): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  const dark = Boolean(input.isDarkTheme);
  const bgCanvas = dark ? "#0F141E" : "#F6F4EE";
  const cardBg = dark ? "#182030" : "#FFFFFF";
  const ink = dark ? "#F3F4F6" : "#131822";
  const mutedInk = dark ? "#9CA8BC" : "#4E5768";
  const borderCol = dark ? "#2A364E" : "#DCD7CA";
  const tileBg = dark ? "#222D42" : "#F2EFE7";
  const stubBg = "#131822";

  // 1. Background canvas + subtle commuter dot grid
  ctx.fillStyle = bgCanvas;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = dark ? "rgba(255,255,255,0.045)" : "rgba(19,24,34,0.055)";
  for (let gx = 36; gx < W; gx += 36) {
    for (let gy = 36; gy < H; gy += 36) {
      ctx.beginPath();
      ctx.arc(gx, gy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Main Ticket Card container
  const cardX = 72;
  const cardY = 84;
  const cardW = W - 144;
  const cardH = H - 168;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.14)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderCol;
  ctx.stroke();

  // 3. Top Dark Transit Stub
  const stubH = 290;
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.clip();
  ctx.fillStyle = stubBg;
  ctx.fillRect(cardX, cardY, cardW, stubH);

  // Metro color stripe along top edge
  const stripeColors = [
    "#2563EB",
    "#7C3AED",
    "#D97706",
    "#059669",
    "#DC2626",
    "#4F46E5",
    "#DB2777",
  ];
  const segW = cardW / stripeColors.length;
  stripeColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(cardX + i * segW, cardY, segW + 1, 12);
  });
  ctx.restore();

  // Mini intersecting metro emblem on stub
  const logoX = cardX + 54;
  const logoY = cardY + 54;
  drawRoundedRect(ctx, logoX, logoY, 68, 68, 18);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#D97706";
  ctx.beginPath();
  ctx.moveTo(logoX + 14, logoY + 46);
  ctx.lineTo(logoX + 30, logoY + 46);
  ctx.lineTo(logoX + 42, logoY + 22);
  ctx.lineTo(logoX + 54, logoY + 22);
  ctx.stroke();

  ctx.strokeStyle = "#38BDF8";
  ctx.beginPath();
  ctx.moveTo(logoX + 14, logoY + 22);
  ctx.lineTo(logoX + 27, logoY + 22);
  ctx.lineTo(logoX + 39, logoY + 46);
  ctx.lineTo(logoX + 54, logoY + 46);
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px system-ui, -apple-system, sans-serif";
  ctx.fillText("commutrivia", logoX + 86, logoY + 40);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  const modeTag =
    input.mode === "battle"
      ? input.language === "id"
        ? "TIKET DUEL 1V1"
        : "1V1 BATTLE TICKET"
      : input.language === "id"
        ? "TIKET SPRINT SOLO"
        : "SOLO SPRINT TICKET";
  ctx.fillText(modeTag, logoX + 86, logoY + 66);

  // Ticket code pill top-right
  ctx.textAlign = "right";
  ctx.fillStyle = "#38BDF8";
  ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(`#${input.ticketCode}`, cardX + cardW - 54, logoY + 44);
  ctx.textAlign = "left";

  // Passenger callsign & subtitle inside stub
  ctx.fillStyle = "#F8FAFC";
  ctx.font = "800 44px system-ui, -apple-system, sans-serif";
  ctx.fillText(input.playerName, cardX + 54, cardY + 206);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(input.subtitle, cardX + 54, cardY + 248);

  // 4. Perforated Tear Line & Semicircular Notches
  const tearY = cardY + stubH;
  ctx.save();
  ctx.setLineDash([16, 14]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderCol;
  ctx.beginPath();
  ctx.moveTo(cardX + 36, tearY);
  ctx.lineTo(cardX + cardW - 36, tearY);
  ctx.stroke();
  ctx.restore();

  for (const notchX of [cardX, cardX + cardW]) {
    ctx.beginPath();
    ctx.arc(notchX, tearY, 24, 0, Math.PI * 2);
    ctx.fillStyle = bgCanvas;
    ctx.fill();
  }

  // 5. Hero Total Score
  const scoreSectionY = tearY + 74;
  ctx.fillStyle = mutedInk;
  ctx.font = "800 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(
    input.language === "id" ? "TOTAL SKOR PERJALANAN" : "VALIDATED TRIP SCORE",
    cardX + 54,
    scoreSectionY
  );

  ctx.fillStyle = ink;
  ctx.font = "900 124px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(input.score.toLocaleString(), cardX + 50, scoreSectionY + 124);

  // 6. 3-Tile Telemetry Row (Accuracy, Best Streak, XP Earned)
  const tilesY = scoreSectionY + 178;
  const tileGap = 24;
  const tileW = (cardW - 108 - tileGap * 2) / 3;
  const tileH = 176;

  const stats = [
    {
      label: input.language === "id" ? "AKURASI" : "ACCURACY",
      value: `${input.accuracyPct}%`,
      accent: "#059669",
    },
    {
      label: input.language === "id" ? "BERUNTUN" : "PEAK STREAK",
      value: `${input.bestStreak}x`,
      accent: "#D97706",
    },
    {
      label: input.language === "id" ? "XP DIPEROLEH" : "XP EARNED",
      value: `+${input.xpEarned}`,
      accent: "#2563EB",
    },
  ];

  stats.forEach((st, idx) => {
    const tx = cardX + 54 + idx * (tileW + tileGap);
    drawRoundedRect(ctx, tx, tilesY, tileW, tileH, 24);
    ctx.fillStyle = tileBg;
    ctx.fill();

    ctx.fillStyle = st.accent;
    ctx.fillRect(tx + 24, tilesY + 24, 36, 7);

    ctx.fillStyle = mutedInk;
    ctx.font = "800 19px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(st.label, tx + 24, tilesY + 66);

    ctx.fillStyle = ink;
    ctx.font = "900 48px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(st.value, tx + 24, tilesY + 132);
  });

  // 7. Transit Lines Played Badges
  const linesY = tilesY + tileH + 64;
  ctx.fillStyle = mutedInk;
  ctx.font = "800 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(
    input.language === "id" ? "JALUR YANG DILALUI" : "TRANSIT LINES RIDDEN",
    cardX + 54,
    linesY
  );

  const uniqueCats =
    input.categoriesPlayed.length > 0
      ? Array.from(new Set(input.categoriesPlayed))
      : (["general"] as Category[]);

  let pillX = cardX + 54;
  let pillY = linesY + 26;
  ctx.font = "800 23px system-ui, -apple-system, sans-serif";

  for (const cat of uniqueCats) {
    const meta = CATEGORY_META[cat] ?? CATEGORY_META.general;
    const text = `${meta.lineCode} • ${meta.label[input.language]}`;
    const textW = ctx.measureText(text).width;
    const pillW = textW + 52;
    const pillH = 54;

    if (pillX + pillW > cardX + cardW - 54) {
      pillX = cardX + 54;
      pillY += pillH + 16;
    }

    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 16);
    ctx.fillStyle = meta.colorHex;
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(text, pillX + 26, pillY + 35);

    pillX += pillW + 16;
  }

  // 8. Bottom Barcode / Transit URL Footer
  const footerY = cardY + cardH - 122;
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 54, footerY - 26);
  ctx.lineTo(cardX + cardW - 54, footerY - 26);
  ctx.stroke();

  const appUrl =
    (typeof window !== "undefined" && window.location.host) ||
    "commutrivia.vercel.app";

  ctx.fillStyle = ink;
  ctx.font = "800 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(appUrl, cardX + 54, footerY + 24);

  ctx.fillStyle = mutedInk;
  ctx.font = "600 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    input.language === "id"
      ? "Main trivia 5 & 10 stasiun tanpa login"
      : "5 & 10-stop commuter trivia • zero login",
    cardX + 54,
    footerY + 58
  );

  // Geometric commuter pass barcode / matrix stamp bottom-right
  const barRight = cardX + cardW - 54;
  let cursor = barRight;
  const widths = [6, 3, 9, 4, 4, 8, 3, 6, 10, 3, 5, 7, 4, 8, 3, 6];
  ctx.fillStyle = ink;
  for (let i = 0; i < widths.length; i++) {
    const bw = widths[i];
    cursor -= bw;
    if (i % 2 === 0) {
      ctx.fillRect(cursor, footerY - 4, bw, 70);
    }
    cursor -= 4;
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob returned null"));
      },
      "image/png",
      0.95
    );
  });
}

export async function shareOrDownloadTicket(
  input: ShareTicketInput
): Promise<"shared" | "downloaded"> {
  const blob = await renderShareTicketBlob(input);
  const fileName = `commutrivia-${input.ticketCode.toLowerCase()}.png`;
  const file = new File([blob], fileName, { type: "image/png" });

  const shareText =
    input.language === "id"
      ? `Skorku ${input.score.toLocaleString()} (${input.accuracyPct}% akurasi, ${input.bestStreak}x beruntun) di commutrivia!`
      : `I scored ${input.score.toLocaleString()} (${input.accuracyPct}% accuracy, ${input.bestStreak}x streak) on commutrivia!`;

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: "commutrivia Trip Ticket",
      text: shareText,
      files: [file],
    });
    return "shared";
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }
  return "downloaded";
}
