import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimeCharacter } from "../components/AnimeCharacter";
import { CyberBackdrop } from "../components/CyberBackdrop";
import { MaskedReveal } from "../components/MaskedReveal";

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase A: 0 - 144f ("Sun bhai, paisa kamana hai ya bas din bhar phone pe reels hi scroll karta rahega?")
  // Phase B: 144 - 213f ("Ek simple referral opportunity hai.")
  const isBreakout = frame >= 144;

  // Camera push-in during "reels hi scroll karta rahega?" (90 -> 144f)
  const camScale = interpolate(frame, [0, 88, 144, 152, 213], [1.0, 1.03, 1.24, 1.04, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Expanding phone frame effect (92 -> 145f) — starts below headline and scales out smoothly
  const phoneExpand = interpolate(frame, [92, 144], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const phoneScale = interpolate(phoneExpand, [0, 1], [0.25, 4.4]);
  const phoneOpacity = interpolate(frame, [92, 106, 138, 146], [0, 0.85, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Crisp shutter flash on breakout (143 -> 152f)
  const flashOpacity = interpolate(frame, [142, 145, 154], [0, 0.65, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Floating scrolling reel cards in background (0 -> 144f)
  const scrollY = -(frame * 5.2) % 420;

  // Breakout badge bounce
  const oppSpring = spring({
    frame: Math.max(0, frame - 145),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#8B5CF6" secondaryColor="#2952FF" speed={isBreakout ? 1.7 : 1.0} />

      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: "50% 45%" }}>
        {/* Background Scrolling Reel Feed Cards (Phase A) */}
        {!isBreakout && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              justifyContent: "space-between",
              padding: "160px 44px",
              opacity: 0.28,
              pointerEvents: "none",
            }}
          >
            {[0, 1].map((col) => (
              <div
                key={col}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 28,
                  transform: `translateY(${scrollY + (col === 1 ? -180 : 0)}px)`,
                }}
              >
                {[0, 1, 2, 3, 4].map((card) => (
                  <div
                    key={card}
                    style={{
                      width: 220,
                      height: 370,
                      borderRadius: 24,
                      border: "2px solid rgba(167, 139, 250, 0.45)",
                      background: "linear-gradient(160deg, rgba(139, 92, 246, 0.22), rgba(20, 11, 36, 0.85))",
                      padding: 18,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
                    <div>
                      <div style={{ width: "80%", height: 12, borderRadius: 6, background: "rgba(255,255,255,0.28)", marginBottom: 10 }} />
                      <div style={{ width: "55%", height: 10, borderRadius: 5, background: "rgba(167,139,250,0.4)" }} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Expanding Phone Screen Portal */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "64%",
            width: 320,
            height: 620,
            borderRadius: 46,
            border: "5px solid #A78BFA",
            background: "linear-gradient(180deg, rgba(41, 82, 255, 0.22), rgba(124, 58, 237, 0.30))",
            transform: `translate(-50%, -50%) scale(${phoneScale})`,
            opacity: phoneOpacity,
            boxShadow: "0 0 60px rgba(139, 92, 246, 0.55)",
            pointerEvents: "none",
          }}
        />

        {/* Character Layer */}
        {!isBreakout ? (
          <AnimeCharacter pose="pose_scroll.png" enterFrame={0} height={1160} yOffset={-10} />
        ) : (
          <AnimeCharacter pose="pose_surprised.png" enterFrame={144} height={1180} yOffset={-10} />
        )}

        {/* Phase A Kinetic Hook Typography (Frames 18 -> 144) */}
        {!isBreakout && (
          <div
            style={{
              position: "absolute",
              top: 135,
              left: 64,
              right: 64,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 16,
            }}
          >
            <MaskedReveal enterFrame={12} direction="up">
              <div
                style={{
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 82,
                  fontWeight: 900,
                  lineHeight: 1.02,
                  letterSpacing: "-0.03em",
                  color: "#FFFFFF",
                  textShadow: "0 8px 30px rgba(0, 0, 0, 0.6)",
                }}
              >
                SIRF REELS
              </div>
            </MaskedReveal>
            <MaskedReveal enterFrame={28} direction="up">
              <div
                style={{
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 78,
                  fontWeight: 900,
                  lineHeight: 1.05,
                  letterSpacing: "-0.025em",
                  color: "#0D061A",
                  backgroundColor: "#C4B5FD",
                  padding: "10px 30px",
                  borderRadius: 18,
                  boxShadow: "0 12px 32px rgba(139, 92, 246, 0.4)",
                }}
              >
                BANA RAHE HO?
              </div>
            </MaskedReveal>
          </div>
        )}

        {/* Phase B Screen-Break Payoff Typography (Frames 144 -> 213) */}
        {isBreakout && (
          <div
            style={{
              position: "absolute",
              top: 120,
              left: 56,
              right: 56,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 16,
            }}
          >
            <MaskedReveal enterFrame={145} direction="down">
              <div
                style={{
                  fontFamily: "Inter, system-ui, sans-serif",
                  fontSize: 32,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#A78BFA",
                  background: "rgba(19, 10, 38, 0.88)",
                  border: "2px solid rgba(167, 139, 250, 0.55)",
                  padding: "10px 26px",
                  borderRadius: 999,
                }}
              >
                WAIT · STOP SCROLLING
              </div>
            </MaskedReveal>
            <div
              style={{
                transform: `scale(${interpolate(oppSpring, [0, 1], [0.8, 1])})`,
                opacity: oppSpring,
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 74,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.025em",
                color: "#FFFFFF",
                textShadow: "0 10px 34px rgba(0, 0, 0, 0.65)",
              }}
            >
              REFERRAL OPPORTUNITY
              <div style={{ color: "#60A5FA", marginTop: 6 }}>BHI CHECK KARO!</div>
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* Screen-break impact flash */}
      <AbsoluteFill
        style={{
          backgroundColor: "#EDE9FE",
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
