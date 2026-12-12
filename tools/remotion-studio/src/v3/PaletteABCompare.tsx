import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTES, PaletteId, SAFE_ZONE, cardSurfaceStyle } from "../theme";
import { LockedLayeredCharacter } from "../character_master/LockedLayeredCharacter";
import { PremiumBackdrop } from "./PremiumBackdrop";

export const PaletteABCompare: React.FC<{ paletteId?: PaletteId }> = ({
  paletteId = "emeraldLime",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = PALETTES[paletteId];
  const cardSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 150 } });
  const coinFlip = interpolate(frame, [0, 36], [0, 360], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: p.bgBase }}>
      <PremiumBackdrop palette={p} pulse={0.45} loopFrames={90} />

      {/* Top retention bar inside safe zone */}
      <div style={{ position: "absolute", top: SAFE_ZONE.top - 12, left: SAFE_ZONE.left, right: SAFE_ZONE.right, height: 6, borderRadius: 99, background: "rgba(255,255,255,0.12)" }}>
        <div style={{ width: "48%", height: "100%", borderRadius: 99, background: p.accentPrimary, boxShadow: `0 0 14px ${p.accentPrimary}` }} />
      </div>

      {/* Header zone y=264-480 */}
      <div style={{ position: "absolute", top: SAFE_ZONE.zones.titleTop, left: SAFE_ZONE.left, right: SAFE_ZONE.right, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "inline-flex", alignSelf: "flex-start", backgroundColor: "#FFFFFF", padding: "10px 24px", borderRadius: 999, boxShadow: "0 10px 28px rgba(0,0,0,0.4)" }}>
          <Img src={staticFile("brand/angel-one-logo.png")} style={{ height: 34, width: "auto" }} />
        </div>
        <div style={{ fontFamily: FONTS.headline, fontSize: 104, lineHeight: 0.96, letterSpacing: "0.02em", color: p.textPrimary }}>
          PAISA <span style={{ color: p.accentPrimary }}>KAMANA HAI?</span>
        </div>
      </div>

      {/* Cards zone y=500-960 */}
      <div
        style={{
          position: "absolute",
          top: 505,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          transform: `translateY(${interpolate(cardSpring, [0, 1], [32, 0])}px)`,
          opacity: cardSpring,
          ...cardSurfaceStyle(p),
          padding: "28px 34px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: 190,
        }}
      >
        <div>
          <div style={{ fontFamily: FONTS.body, fontSize: 28, fontWeight: 700, color: p.accentPrimary, letterSpacing: "0.06em" }}>
            PALETTE TEST • {p.label.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 58, fontWeight: 800, color: p.textPrimary, lineHeight: 1.08, marginTop: 6 }}>
            ₹150 / Referral*
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 500, color: p.textMuted, marginTop: 6 }}>
            +₹100 Friend Bonus*
          </div>
        </div>
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: "50%",
            background: `radial-gradient(circle at 32% 30%, #FFF3B0, ${p.coinFace} 58%, ${p.coinRim} 100%)`,
            border: `4px solid ${p.accentSecondary}`,
            boxShadow: `0 0 32px ${p.accentSecondary}88`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONTS.headline,
            fontSize: 54,
            color: "#1B1202",
            transform: `perspective(400px) rotateY(${coinFlip}deg)`,
          }}
        >
          ₹150
        </div>
      </div>

      <LockedLayeredCharacter />

      {/* Caption sample y=1350-1495 */}
      <div
        style={{
          position: "absolute",
          top: 1358,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          textAlign: "center",
          fontFamily: FONTS.headline,
          fontSize: 88,
          lineHeight: 1.02,
          color: p.textPrimary,
          textShadow: "0 6px 24px rgba(0,0,0,0.92)",
          zIndex: 35,
        }}
      >
        HAR REFERRAL PE <span style={{ color: p.accentPrimary }}>₹150*</span>
      </div>
    </AbsoluteFill>
  );
};
