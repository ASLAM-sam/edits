import React from "react";

export type PaletteId = "emeraldLime" | "charcoalAmber";

export interface ThemePalette {
  id: PaletteId;
  label: string;
  bgBase: string;
  bgDeep: string;
  bgGlowPrimary: string;
  bgGlowSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  accentTextOnPrimary: string;
  textPrimary: string;
  textMuted: string;
  dangerDisclaimer: string;
  cardBg: string;
  cardBorder: string;
  cardGlow: string;
  gridColor: string;
  coinFace: string;
  coinRim: string;
}

export const PALETTES: Record<PaletteId, ThemePalette> = {
  emeraldLime: {
    id: "emeraldLime",
    label: "Emerald + Neon Lime",
    bgBase: "#06090A",
    bgDeep: "#04281F",
    bgGlowPrimary: "rgba(184, 255, 60, 0.16)",
    bgGlowSecondary: "rgba(4, 64, 46, 0.55)",
    accentPrimary: "#B8FF3C",
    accentSecondary: "#FFC83D",
    accentTextOnPrimary: "#06090A",
    textPrimary: "#FFFFFF",
    textMuted: "#B9C4BF",
    dangerDisclaimer: "#FFB4A8",
    cardBg: "rgba(255, 255, 255, 0.07)",
    cardBorder: "rgba(184, 255, 60, 0.35)",
    cardGlow: "0 18px 54px rgba(184, 255, 60, 0.16)",
    gridColor: "rgba(184, 255, 60, 0.075)",
    coinFace: "#FFC83D",
    coinRim: "#D99B16",
  },
  charcoalAmber: {
    id: "charcoalAmber",
    label: "Charcoal + Warm Amber",
    bgBase: "#0B0A08",
    bgDeep: "#241B10",
    bgGlowPrimary: "rgba(255, 159, 28, 0.18)",
    bgGlowSecondary: "rgba(92, 58, 16, 0.45)",
    accentPrimary: "#FF9F1C",
    accentSecondary: "#FFF2CC",
    accentTextOnPrimary: "#120D05",
    textPrimary: "#FFFDF7",
    textMuted: "#CEC4B4",
    dangerDisclaimer: "#FFB4A8",
    cardBg: "rgba(255, 248, 232, 0.07)",
    cardBorder: "rgba(255, 159, 28, 0.40)",
    cardGlow: "0 18px 54px rgba(255, 159, 28, 0.16)",
    gridColor: "rgba(255, 159, 28, 0.075)",
    coinFace: "#FF9F1C",
    coinRim: "#CC7400",
  },
};

// Default active theme (updated after visual A/B verification)
export const ACTIVE_PALETTE_ID: PaletteId = "emeraldLime";
export const theme = PALETTES[ACTIVE_PALETTE_ID];

export const FONTS = {
  headline: "'Anton', 'Bebas Neue', sans-serif",
  display: "'Bebas Neue', 'Anton', sans-serif",
  body: "'Poppins', 'Inter', sans-serif",
} as const;

// Instagram 1080x1920 strict safe zones (avoid top bar, bottom caption/audio UI, right action icons)
export const SAFE_ZONE = {
  width: 1080,
  height: 1920,
  top: 250,
  bottom: 420,
  left: 60,
  right: 130,
  contentWidth: 1080 - 60 - 130, // 890px
  maxY: 1920 - 420, // 1500px
  zones: {
    titleTop: 264,
    titleBottom: 480,
    cardsTop: 500,
    cardsBottom: 970,
    captionsTop: 1350,
    captionsBottom: 1495,
  },
} as const;

export const cardSurfaceStyle = (p: ThemePalette = theme): React.CSSProperties => ({
  background: p.cardBg,
  border: `1.5px solid ${p.cardBorder}`,
  backdropFilter: "blur(24px)",
  WebkitBackdropFilter: "blur(24px)",
  borderRadius: 36,
  boxShadow: `${p.cardGlow}, inset 0 1px 0 rgba(255, 255, 255, 0.12)`,
});
