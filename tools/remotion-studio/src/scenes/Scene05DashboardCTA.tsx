import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimeCharacter } from "../components/AnimeCharacter";
import { CyberBackdrop } from "../components/CyberBackdrop";
import { MaskedReveal } from "../components/MaskedReveal";

const DASH_CARDS = [
  { title: "Referral Links", status: "Active Link Generator", color: "#60A5FA" },
  { title: "Lead Status", status: "Submitted · Pending · Verified", color: "#A78BFA" },
  { title: "Business Overview", status: "Client Onboarding Summary", color: "#34D399" },
  { title: "Earnings Overview", status: "Eligible Fee Summary", color: "#FBBF24" },
];

export const Scene05DashboardCTA: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 342 (global 1083 -> 1425)
  const { fps } = useVideoConfig();

  // 0 -> 130f: Illustrative DRA Dashboard + DM "REFER"
  // 130 -> 342f: Confident Final CTA + angelone.in/dra + QR slot + SEBI Disclaimer
  const isFinalCTA = frame >= 128;

  const dmSpring = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 12, stiffness: 180 } });
  const ctaSpring = spring({ frame: Math.max(0, frame - 132), fps, config: { damping: 14, stiffness: 165 } });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#2952FF" secondaryColor="#8B5CF6" speed={isFinalCTA ? 0.75 : 1.0} />

      {/* Phase A: Illustrative DRA Dashboard + DM "REFER" (0 -> 128f) */}
      {!isFinalCTA && (
        <>
          <AnimeCharacter pose="pose_explaining.png" enterFrame={0} height={960} xOffset={-145} yOffset={-20} />

          <div
            style={{
              position: "absolute",
              top: 120,
              left: 56,
              right: 56,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            {/* Illustrative Dashboard Panel */}
            <div
              style={{
                background: "rgba(15, 11, 28, 0.94)",
                border: "2px solid rgba(96, 165, 250, 0.45)",
                borderRadius: 24,
                padding: "24px 26px",
                boxShadow: "0 20px 48px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                <div>
                  <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 17, color: "#93C5FD", letterSpacing: "0.1em" }}>
                    DRA WORKSPACE PREVIEW
                  </div>
                  <div style={{ fontFamily: "Inter, sans-serif", fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>
                    Partner Dashboard
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#FDE68A",
                    background: "rgba(245, 158, 11, 0.16)",
                    border: "1px solid rgba(251, 191, 36, 0.5)",
                    padding: "6px 14px",
                    borderRadius: 999,
                  }}
                >
                  ILLUSTRATIVE INTERFACE
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {DASH_CARDS.map((card, i) => {
                  const cs = spring({ frame: Math.max(0, frame - i * 8), fps, config: { damping: 15, stiffness: 170 } });
                  return (
                    <div
                      key={card.title}
                      style={{
                        transform: `scale(${interpolate(cs, [0, 1], [0.88, 1])})`,
                        opacity: cs,
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1.5px solid rgba(255,255,255,0.12)",
                        borderTop: `4px solid ${card.color}`,
                        borderRadius: 16,
                        padding: "16px 18px",
                      }}
                    >
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 23, fontWeight: 800, color: "#FFFFFF" }}>
                        {card.title}
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 18, color: "#CBD5E1", marginTop: 6 }}>
                        {card.status}
                      </div>
                      {/* Generic non-numeric skeleton bar */}
                      <div style={{ height: 8, width: "75%", borderRadius: 4, background: `${card.color}55`, marginTop: 14 }} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DM "REFER" Callout (pops on spoken "DM kar REFER" at local frame 51 / 37.8s) */}
            <div
              style={{
                alignSelf: "flex-end",
                width: 560,
                transform: `scale(${interpolate(dmSpring, [0, 1], [0.75, 1])})`,
                opacity: dmSpring,
                background: "linear-gradient(135deg, #2952FF, #7C3AED)",
                border: "2px solid #C4B5FD",
                borderRadius: 24,
                padding: "24px 30px",
                boxShadow: "0 20px 44px rgba(41, 82, 255, 0.45)",
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, color: "#E0E7FF", letterSpacing: "0.12em" }}>
                WANT FULL DETAILS?
              </div>
              <div style={{ fontFamily: "Inter, sans-serif", fontSize: 54, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
                DM &ldquo;REFER&rdquo;
              </div>
            </div>
          </div>
        </>
      )}

      {/* Phase B: Final CTA, Official DRA Page, QR/Link Slot & Readable Disclaimer (128 -> 342f) */}
      {isFinalCTA && (
        <>
          <AnimeCharacter pose="pose_confident.png" enterFrame={128} height={980} xOffset={-205} yOffset={-20} />

          {/* Top Official AngelOne Logo + CTA Headlines */}
          <div
            style={{
              position: "absolute",
              top: 96,
              left: 56,
              right: 56,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                background: "#FFFFFF",
                padding: "16px 36px",
                borderRadius: 20,
                boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
              }}
            >
              <Img src={staticFile("brand/angel-one-logo.png")} style={{ height: 54, width: "auto", display: "block" }} />
            </div>

            <MaskedReveal enterFrame={130} direction="up">
              <div style={{ fontFamily: "Inter, sans-serif", fontSize: 52, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.06 }}>
                CHECK YOUR ELIGIBILITY
              </div>
            </MaskedReveal>

            <MaskedReveal enterFrame={138} direction="up">
              <div
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#0D061A",
                  background: "#60A5FA",
                  padding: "10px 30px",
                  borderRadius: 16,
                }}
              >
                EXPLORE ANGEL ONE DRA
              </div>
            </MaskedReveal>
          </div>

          {/* Left-Upper Tagline Pill balancing the Final CTA composition */}
          <div
            style={{
              position: "absolute",
              top: 420,
              left: 52,
              width: 430,
              background: "rgba(18, 12, 34, 0.9)",
              border: "1.5px solid rgba(167, 139, 250, 0.45)",
              borderRadius: 22,
              padding: "22px 24px",
              opacity: ctaSpring,
              transform: `translateX(${interpolate(ctaSpring, [0, 1], [-30, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 16, color: "#A78BFA", letterSpacing: "0.12em" }}>
              CREATOR TAKEAWAY
            </div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 32, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2, marginTop: 8 }}>
              Reels ke saath referrals bhi!
            </div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 20, color: "#CBD5E1", marginTop: 8 }}>
              Verify eligibility &amp; terms before participating.
            </div>
          </div>

          {/* Right-Side Official Link + QR / Application Slot */}
          <div
            style={{
              position: "absolute",
              top: 410,
              right: 52,
              width: 500,
              transform: `scale(${interpolate(ctaSpring, [0, 1], [0.88, 1])})`,
              opacity: ctaSpring,
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div
              style={{
                background: "rgba(18, 12, 34, 0.94)",
                border: "2px solid #60A5FA",
                borderRadius: 22,
                padding: "20px 24px",
                boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
              }}
            >
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 17, color: "#93C5FD", letterSpacing: "0.1em" }}>
                OFFICIAL PROGRAMME PAGE
              </div>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 30, fontWeight: 800, color: "#FFFFFF", marginTop: 6 }}>
                angelone.in/dra
              </div>
            </div>

            {/* Dedicated Placeholder Area for User's Actual Referral Link / QR Code */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.06)",
                border: "2.5px dashed rgba(196, 181, 253, 0.65)",
                borderRadius: 22,
                padding: "26px 22px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 140,
                  height: 140,
                  borderRadius: 16,
                  border: "2px solid rgba(255,255,255,0.28)",
                  background: "rgba(13, 6, 26, 0.75)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 18,
                  color: "#C4B5FD",
                }}
              >
                QR / LINK
              </div>
              <div style={{ fontFamily: "Inter, sans-serif", fontSize: 21, fontWeight: 700, color: "#E9D5FF" }}>
                DM &ldquo;REFER&rdquo; · Application Link Slot
              </div>
            </div>
          </div>

          {/* Readable Market Risk Disclaimer (Instagram Safe Zone) */}
          <div
            style={{
              position: "absolute",
              bottom: 120,
              left: 48,
              right: 48,
              background: "rgba(9, 5, 18, 0.94)",
              border: "1.5px solid rgba(255, 255, 255, 0.28)",
              borderRadius: 16,
              padding: "16px 22px",
              boxShadow: "0 12px 32px rgba(0,0,0,0.65)",
            }}
          >
            <div
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 23,
                fontWeight: 600,
                color: "#F3F4F6",
                lineHeight: 1.35,
                textAlign: "center",
              }}
            >
              Investments in securities market are subject to market risks. Read all related documents carefully before investing.
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
