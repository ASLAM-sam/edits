import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LockedLayeredCharacter } from "../character_master/LockedLayeredCharacter";
import { CaptionsOverlay } from "./CaptionsOverlay";
import { PremiumBackdrop } from "./PremiumBackdrop";
import { FONTS, SAFE_ZONE, cardSurfaceStyle, theme } from "../theme";

/** Auto-fit one-line headline font size (max 96px) to stay cleanly within safe zone width */
function fitHeadlinePx(text: string, maxPx = 96, maxWidth = SAFE_ZONE.contentWidth): number {
  const est = Math.floor((maxWidth - 16) / Math.max(1, text.length * 0.49));
  return Math.max(52, Math.min(maxPx, est));
}

/** Shared safe-zone flex column enforcing fixed title block + >=32px gap before cards/timelines */
const SceneShell: React.FC<{
  title: React.ReactNode;
  children: React.ReactNode;
  opacity?: number;
  transform?: string;
}> = ({ title, children, opacity = 1, transform }) => (
  <AbsoluteFill style={{ opacity, transform }}>
    <div
      data-qa-role="scene-flex-container"
      style={{
        position: "absolute",
        top: 268,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        gap: 32,
      }}
    >
      <div
        data-qa-role="fixed-title-block"
        style={{
          minHeight: 120,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {title}
      </div>
      <div
        data-qa-role="scene-body-block"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {children}
      </div>
    </div>
  </AbsoluteFill>
);

/** Clean 6-frame slide/wipe for UI panels ONLY (never flashes/fades character layer). */
const PanelWipe6f: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 6], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ clipPath: `polygon(${p}% 0%, 100% 0%, 100% 100%, ${Math.max(0, p - 12)}% 100%)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Pure SVG gold rupee coin burst around money counters (zero sub-40px HTML text) */
const CoinBurst: React.FC<{ triggerFrame: number; cx: number; cy: number }> = ({ triggerFrame, cx, cy }) => {
  const frame = useCurrentFrame();
  const rel = frame - triggerFrame;
  if (rel < 0 || rel > 28) return null;

  const progress = interpolate(rel, [0, 26], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const opacity = interpolate(rel, [0, 4, 18, 28], [0, 1, 0.85, 0], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", left: cx, top: cy, pointerEvents: "none", zIndex: 25 }}>
      <div
        style={{
          position: "absolute",
          width: 240,
          height: 240,
          transform: `translate(-50%, -50%) scale(${0.4 + progress * 1.4})`,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.accentSecondary}77 0%, transparent 68%)`,
          opacity: opacity * 0.85,
        }}
      />
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2 + 0.22;
        const dist = 80 + (72 + (i % 3) * 28) * progress;
        const x = Math.cos(angle) * dist;
        const y = Math.sin(angle) * dist - progress * 14;
        const isCoin = i % 2 === 0;
        const s = isCoin ? 26 : 12;
        return (
          <svg
            key={i}
            width={s}
            height={s}
            viewBox="0 0 24 24"
            style={{
              position: "absolute",
              transform: `translate(${x - s / 2}px, ${y - s / 2}px) scale(${1 - progress * 0.35})`,
              opacity,
            }}
          >
            {isCoin ? (
              <>
                <circle cx="12" cy="12" r="10.5" fill={theme.coinFace} stroke={theme.coinRim} strokeWidth="2" />
                <path d="M8 7h8M8 10.5h7M9.5 7c2.5 0 4 1.2 4 3.5S12 14 9.5 14l4.8 5" fill="none" stroke="#1B1202" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <circle cx="12" cy="12" r="10" fill={theme.accentPrimary} />
            )}
          </svg>
        );
      })}
    </div>
  );
};

/** 3D-style spinning glowing ₹150 hero coin */
const HeroGoldCoin: React.FC<{ size?: number; flipSpeed?: number; label?: string }> = ({
  size = 180,
  flipSpeed = 12,
  label = "₹150",
}) => {
  const frame = useCurrentFrame();
  const rotY = Math.sin(frame * (flipSpeed / 100)) * 38;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 32% 28%, #FFF5B8 0%, ${theme.coinFace} 54%, ${theme.coinRim} 100%)`,
        border: `5px solid ${theme.accentSecondary}`,
        boxShadow: `0 0 42px ${theme.accentSecondary}99, inset 0 4px 14px rgba(255,255,255,0.65)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONTS.headline,
        fontSize: Math.round(size * 0.42),
        color: "#1B1202",
        transform: `perspective(600px) rotateY(${rotY}deg)`,
        letterSpacing: "-0.02em",
      }}
    >
      {label}
    </div>
  );
};

/** SCENE 01 (0..148): Frame 0 Hook + "PAISA KAMANA HAI?" */
const Scene01HookUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shakeX = frame < 10 ? Math.sin(frame * 2.5) * (10 - frame) * 0.85 : 0;
  const shakeY = frame < 10 ? Math.cos(frame * 3.1) * (10 - frame) * 0.65 : 0;

  const coinPhase = frame <= 36;
  const cardSpring = spring({ frame: Math.max(0, frame - 37), fps, config: { damping: 14, stiffness: 170 } });
  const exitOpacity = interpolate(frame, [142, 148], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const sunS = spring({ frame, fps, config: { damping: 11, stiffness: 260 } });
  const bhaiS = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 11, stiffness: 260 } });
  const qS = spring({ frame: Math.max(0, frame - 35), fps, config: { damping: 12, stiffness: 230 } });

  const titleNode =
    frame < 34 ? (
      <div style={{ display: "flex", gap: 18, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" }}>
        <span
          style={{
            fontFamily: FONTS.headline,
            fontSize: 96,
            lineHeight: 1.0,
            color: theme.textPrimary,
            transform: `scale(${interpolate(sunS, [0, 1], [1.26, 1])})`,
            display: "inline-block",
          }}
        >
          SUN
        </span>
        <span
          style={{
            fontFamily: FONTS.headline,
            fontSize: 96,
            lineHeight: 1.0,
            color: theme.accentPrimary,
            transform: `scale(${interpolate(bhaiS, [0, 1], [1.3, 1])})`,
            opacity: bhaiS,
            textShadow: `0 0 26px ${theme.accentPrimary}66`,
            display: "inline-block",
          }}
        >
          BHAI!
        </span>
      </div>
    ) : (
      <div
        style={{
          fontFamily: FONTS.headline,
          fontSize: fitHeadlinePx("PAISA KAMANA HAI?", 96),
          lineHeight: 1.0,
          color: theme.textPrimary,
          textAlign: "center",
          whiteSpace: "nowrap",
          transform: `scale(${interpolate(qS, [0, 1], [1.18, 1])})`,
          opacity: qS,
        }}
      >
        PAISA <span style={{ color: theme.accentSecondary }}>KAMANA HAI?</span>
      </div>
    );

  return (
    <SceneShell title={titleNode} opacity={exitOpacity} transform={`translate(${shakeX}px, ${shakeY}px)`}>
      {coinPhase ? (
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 12 }}>
          <HeroGoldCoin size={196} flipSpeed={24} />
        </div>
      ) : (
        <div
          style={{
            ...cardSurfaceStyle(),
            minHeight: 190,
            padding: "24px 32px",
            transform: `translateY(${interpolate(cardSpring, [0, 1], [32, 0])}px)`,
            opacity: cardSpring,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 700, color: theme.accentPrimary, lineHeight: 1.2 }}>
            CREATOR REFERRAL REEL
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 46, fontWeight: 800, color: theme.textPrimary, lineHeight: 1.2, marginTop: 6 }}>
            Sirf Reels Scroll Karte Rahoge?
          </div>
        </div>
      )}
    </SceneShell>
  );
};

/** SCENE 02 (148..333): Refer & Earn + Official Angel One Logo on White Pill */
const Scene02OpportunityUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerS = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 14, stiffness: 170 } });
  const logoS = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 160 } });
  const cardS = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 155 } });
  const exitOpacity = interpolate(frame, [179, 185], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const titleNode = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 18,
        transform: `translateY(${interpolate(headerS, [0, 1], [24, 0])}px)`,
        opacity: headerS,
      }}
    >
      <div style={{ fontFamily: FONTS.headline, fontSize: fitHeadlinePx("REFER & EARN", 96, 540), lineHeight: 1.0, color: theme.textPrimary, whiteSpace: "nowrap" }}>
        REFER &amp; <span style={{ color: theme.accentPrimary }}>EARN</span>
      </div>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          padding: "12px 26px",
          borderRadius: 999,
          boxShadow: `0 12px 32px rgba(0,0,0,0.45), 0 0 24px ${theme.accentPrimary}44`,
          transform: `scale(${interpolate(logoS, [0, 1], [0.8, 1])})`,
          opacity: logoS,
          flexShrink: 0,
        }}
      >
        <Img src={staticFile("brand/angel-one-logo.png")} style={{ height: 48, width: "auto", display: "block" }} />
      </div>
    </div>
  );

  return (
    <SceneShell title={titleNode} opacity={exitOpacity}>
      <div
        style={{
          ...cardSurfaceStyle(),
          minHeight: 205,
          padding: "28px 34px",
          transform: `translateY(${interpolate(cardS, [0, 1], [30, 0])}px)`,
          opacity: cardS,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <div style={{ fontFamily: FONTS.body, fontSize: 54, fontWeight: 800, color: theme.textPrimary, lineHeight: 1.08 }}>
          Angel One Account Refer Karo
        </div>
        <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 500, color: theme.textMuted, lineHeight: 1.18 }}>
          Simple creator referral opportunity*
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 03 (333..487): Money Counters (29 -> 150 and 18 -> 100) + Coin Bursts */
const Scene03RewardsUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isFriendPhase = frame >= 56;
  const s150 = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 14, stiffness: 170 } });
  const c150Progress = interpolate(frame, [4, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const count150 = Math.round(29 + c150Progress * (150 - 29));
  const flash150 = interpolate(frame, [23, 27, 36], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const s100 = spring({ frame: Math.max(0, frame - 58), fps, config: { damping: 14, stiffness: 170 } });
  const c100Progress = interpolate(frame, [62, 102], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const count100 = Math.round(18 + c100Progress * (100 - 18));
  const flash100 = interpolate(frame, [101, 105, 114], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const exitOpacity = interpolate(frame, [148, 154], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const titleStr = isFriendPhase ? "FRIENDS KO BHI BATAO" : "ELIGIBLE REWARD";
  const titleSize = fitHeadlinePx(titleStr, 96);

  return (
    <>
      <SceneShell
        opacity={exitOpacity}
        title={
          <div style={{ fontFamily: FONTS.headline, fontSize: titleSize, lineHeight: 1.0, color: theme.textPrimary, whiteSpace: "nowrap" }}>
            {isFriendPhase ? (
              <>
                FRIENDS KO <span style={{ color: theme.accentPrimary }}>BHI BATAO</span>
              </>
            ) : (
              <>
                ELIGIBLE <span style={{ color: theme.accentSecondary }}>REWARD</span>
              </>
            )}
          </div>
        }
      >
        <div
          style={{
            minHeight: 158,
            ...cardSurfaceStyle(),
            border: `2px solid ${flash150 > 0.1 ? theme.accentSecondary : theme.cardBorder}`,
            boxShadow: flash150 > 0.1 ? `0 0 54px ${theme.accentSecondary}88` : cardSurfaceStyle().boxShadow,
            padding: "20px 28px",
            transform: `scale(${interpolate(s150, [0, 1], [0.88, 1])})`,
            opacity: s150,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontFamily: FONTS.body, fontSize: 50, fontWeight: 800, color: theme.textPrimary, lineHeight: 1.08 }}>
              Self Referral
            </div>
            <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 500, color: theme.textMuted, marginTop: 2 }}>
              Har eligible referral*
            </div>
          </div>
          <div style={{ fontFamily: FONTS.headline, fontSize: 96, color: theme.accentSecondary, lineHeight: 1 }}>
            ₹{count150}
          </div>
        </div>

        {isFriendPhase && (
          <div
            style={{
              minHeight: 158,
              ...cardSurfaceStyle(),
              border: `2px solid ${flash100 > 0.1 ? theme.accentSecondary : theme.accentPrimary}`,
              boxShadow: flash100 > 0.1 ? `0 0 54px ${theme.accentSecondary}88` : cardSurfaceStyle().boxShadow,
              padding: "20px 28px",
              transform: `translateY(${interpolate(s100, [0, 1], [24, 0])}px) scale(${interpolate(s100, [0, 1], [0.9, 1])})`,
              opacity: s100,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontFamily: FONTS.body, fontSize: 50, fontWeight: 800, color: theme.accentPrimary, lineHeight: 1.08 }}>
                Friend Bonus
              </div>
              <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 500, color: theme.textMuted, marginTop: 2 }}>
                Referral benefit*
              </div>
            </div>
            <div style={{ fontFamily: FONTS.headline, fontSize: 96, color: theme.accentPrimary, lineHeight: 1 }}>
              +₹{count100}
            </div>
          </div>
        )}
      </SceneShell>

      <CoinBurst triggerFrame={23} cx={825} cy={495} />
      <CoinBurst triggerFrame={101} cx={825} cy={672} />
    </>
  );
};

const STEPS = [
  { num: "01", chip: "01 REFER", title: "REFER", sub: "Friend ko link share karo", start: 22 },
  { num: "02", chip: "02 ACCOUNT", title: "ACCOUNT OPENING", sub: "Process complete karwao", start: 78 },
  { num: "03", chip: "03 ELIGIBILITY", title: "ELIGIBILITY CHECK", sub: "Verify hone par reward*", start: 138 },
];

/** SCENE 04 (487..758): Vertical 3-Step Timeline in strict flex layout (zero overlap) */
const Scene04ProcessUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerS = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const exitOpacity = interpolate(frame, [265, 271], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const activeIdx = frame >= 138 ? 2 : frame >= 78 ? 1 : 0;
  const activeStep = STEPS[activeIdx];
  const cardSpring = spring({ frame: Math.max(0, frame - activeStep.start), fps, config: { damping: 14, stiffness: 175 } });

  const lineFillPct = interpolate(frame, [24, 80, 140], [18, 56, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const titleFont = fitHeadlinePx("SIMPLE 3-STEP PROCESS", 96);

  return (
    <SceneShell
      opacity={exitOpacity}
      title={
        <div
          style={{
            fontFamily: FONTS.headline,
            fontSize: titleFont,
            lineHeight: 1.0,
            color: theme.textPrimary,
            whiteSpace: "nowrap",
            opacity: headerS,
          }}
        >
          SIMPLE <span style={{ color: theme.accentPrimary }}>3-STEP PROCESS</span>
        </div>
      }
    >
      {/* Timeline row: vertical rail + large >=210px active step card */}
      <div style={{ display: "flex", gap: 22, alignItems: "stretch" }}>
        <div
          style={{
            position: "relative",
            width: 82,
            height: 256,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ position: "absolute", top: 34, bottom: 34, width: 6, borderRadius: 99, background: "rgba(255,255,255,0.14)" }} />
          <div
            style={{
              position: "absolute",
              top: 34,
              width: 6,
              height: `${(lineFillPct / 100) * 188}px`,
              borderRadius: 99,
              background: theme.accentPrimary,
              boxShadow: `0 0 16px ${theme.accentPrimary}`,
            }}
          />
          {STEPS.map((st) => {
            const reached = frame >= st.start;
            const completed = frame >= st.start + 34;
            return (
              <div
                key={st.num}
                style={{
                  position: "relative",
                  zIndex: 2,
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  background: completed ? theme.accentPrimary : reached ? "#0B3A2C" : "#0D1614",
                  border: `3px solid ${reached ? theme.accentPrimary : "rgba(255,255,255,0.28)"}`,
                  boxShadow: reached ? `0 0 22px ${theme.accentPrimary}77` : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONTS.headline,
                  fontSize: 40,
                  color: completed ? theme.accentTextOnPrimary : theme.textPrimary,
                }}
              >
                {completed ? "✓" : st.num}
              </div>
            );
          })}
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 248,
            ...cardSurfaceStyle(),
            padding: "24px 30px",
            transform: `translateX(${interpolate(cardSpring, [0, 1], [30, 0])}px)`,
            opacity: cardSpring,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 700, color: theme.accentPrimary, lineHeight: 1.08 }}>
            STEP {activeStep.num} OF 03
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 52, fontWeight: 800, color: theme.textPrimary, lineHeight: 1.08 }}>
            {activeStep.title}
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 500, color: theme.textMuted, lineHeight: 1.15 }}>
            {activeStep.sub}
          </div>
        </div>
      </div>

      {/* Tap-style 40px pills with 20px padding across full safe width */}
      <div style={{ display: "flex", gap: 14, justifyContent: "space-between" }}>
        {STEPS.map((st) => {
          const reached = frame >= st.start;
          return (
            <div
              key={st.num}
              style={{
                flex: 1,
                padding: "14px 20px",
                borderRadius: 20,
                background: reached ? "rgba(184, 255, 60, 0.16)" : "rgba(255,255,255,0.05)",
                border: `1.5px solid ${reached ? theme.accentPrimary : "rgba(255,255,255,0.18)"}`,
                fontFamily: FONTS.headline,
                fontSize: 40,
                lineHeight: 1.04,
                color: reached ? theme.accentPrimary : theme.textMuted,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {st.chip}
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};

/** SCENE 05 (758..1085): Friends Mini-Steps + Upcoming Opportunities (2-line title pushes card cleanly) */
const Scene05UpcomingUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isUpcoming = frame >= 128;
  const sA = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 165 } });
  const sB = spring({ frame: Math.max(0, frame - 134), fps, config: { damping: 14, stiffness: 165 } });
  const exitOpacity = interpolate(frame, [321, 327], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  if (!isUpcoming) {
    return (
      <SceneShell
        opacity={exitOpacity}
        title={
          <div style={{ fontFamily: FONTS.headline, fontSize: fitHeadlinePx("FRIENDS KO BHI BATAO", 96), lineHeight: 1.0, color: theme.textPrimary, whiteSpace: "nowrap" }}>
            FRIENDS KO <span style={{ color: theme.accentPrimary }}>BHI BATAO</span>
          </div>
        }
      >
        <div
          style={{
            minHeight: 220,
            ...cardSurfaceStyle(),
            padding: "26px 24px",
            transform: `scale(${interpolate(sA, [0, 1], [0.9, 1])})`,
            opacity: sA,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          {[
            { n: "01", lbl: "KHUD REFER" },
            { n: "02", lbl: "FRIEND JOIN" },
            { n: "03", lbl: "REWARD*" },
          ].map((item, idx) => {
            const stepPulse = spring({ frame: Math.max(0, frame - (10 + idx * 8)), fps, config: { damping: 13, stiffness: 180 } });
            return (
              <div
                key={item.n}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 12,
                  transform: `translateY(${interpolate(stepPulse, [0, 1], [18, 0])}px)`,
                  opacity: stepPulse,
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: "50%",
                    background: idx === 2 ? theme.accentSecondary : "rgba(184, 255, 60, 0.16)",
                    border: `2.5px solid ${idx === 2 ? theme.accentSecondary : theme.accentPrimary}`,
                    color: idx === 2 ? "#1B1202" : theme.accentPrimary,
                    fontFamily: FONTS.headline,
                    fontSize: 44,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.n}
                </div>
                <div style={{ fontFamily: FONTS.headline, fontSize: 40, color: theme.textPrimary, lineHeight: 1.08, whiteSpace: "nowrap" }}>
                  {item.lbl}
                </div>
              </div>
            );
          })}
        </div>
      </SceneShell>
    );
  }

  return (
    <SceneShell
      opacity={exitOpacity}
      title={
        <div style={{ fontFamily: FONTS.headline, fontSize: fitHeadlinePx("MORE OPPORTUNITIES", 90), lineHeight: 0.98, color: theme.textPrimary }}>
          <span style={{ display: "block", whiteSpace: "nowrap" }}>
            MORE <span style={{ color: theme.accentPrimary }}>OPPORTUNITIES</span>
          </span>
          <span style={{ display: "block", color: theme.accentSecondary, whiteSpace: "nowrap" }}>COMING SOON</span>
        </div>
      }
    >
      <div
        style={{
          minHeight: 195,
          ...cardSurfaceStyle(),
          padding: "28px 34px",
          transform: `translateY(${interpolate(sB, [0, 1], [28, 0])}px)`,
          opacity: sB,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <div style={{ fontFamily: FONTS.body, fontSize: 52, fontWeight: 800, color: theme.textPrimary, lineHeight: 1.08 }}>
          Ye Toh Bas Shuruwat Hai!
        </div>
        <div style={{ fontFamily: FONTS.body, fontSize: 40, fontWeight: 500, color: theme.textMuted }}>
          Simple Account Opening Rewards*
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 06 (1085..1374): DM ME: REFER + CTA up to ~44s + crisp 12-frame match-cut to Frame 0 (no dimmed ghost) */
const Scene06CTAUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isFinale = frame >= 127;
  // Relative frame 277..289 = absolute 1362..1374 (final 12 frames = crisp 12-frame match-cut wipe!)
  const matchCutStart = 277;
  const matchP = interpolate(frame, [matchCutStart, 288], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const dmCardS = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 165 } });
  const bubbleS = spring({ frame: Math.max(0, frame - 50), fps, config: { damping: 12, stiffness: 200 } });
  const logoS = spring({ frame: Math.max(0, frame - 130), fps, config: { damping: 14, stiffness: 155 } });

  const ctaContent = !isFinale ? (
    <SceneShell
      title={
        <div style={{ fontFamily: FONTS.headline, fontSize: fitHeadlinePx("DM ME: 'REFER'", 96), lineHeight: 1.0, color: theme.textPrimary, whiteSpace: "nowrap" }}>
          DM ME: <span style={{ color: theme.accentPrimary }}>&apos;REFER&apos;</span>
        </div>
      }
    >
      <div
        style={{
          minHeight: 220,
          ...cardSurfaceStyle(),
          padding: "26px 32px",
          transform: `scale(${interpolate(dmCardS, [0, 1], [0.9, 1])})`,
          opacity: dmCardS,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 44, fontWeight: 700, color: theme.textPrimary }}>
            Instagram Direct
          </div>
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: 40,
              color: theme.accentTextOnPrimary,
              background: theme.accentPrimary,
              padding: "6px 22px",
              borderRadius: 999,
            }}
          >
            ONLINE
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 40, color: theme.textMuted }}>
            Send message →
          </div>
          <div
            style={{
              transform: `scale(${interpolate(bubbleS, [0, 1], [0.7, 1])})`,
              opacity: bubbleS,
              background: `linear-gradient(135deg, ${theme.accentPrimary}, ${theme.accentSecondary})`,
              color: theme.accentTextOnPrimary,
              fontFamily: FONTS.headline,
              fontSize: 58,
              padding: "12px 38px",
              borderRadius: "28px 28px 6px 28px",
              boxShadow: `0 12px 30px ${theme.accentPrimary}55`,
            }}
          >
            REFER
          </div>
        </div>
      </div>
    </SceneShell>
  ) : (
    <SceneShell
      title={
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
          <div style={{ fontFamily: FONTS.headline, fontSize: fitHeadlinePx("REELS KE SAATH", 92, 540), lineHeight: 0.96, color: theme.textPrimary, whiteSpace: "nowrap" }}>
            REELS KE SAATH
          </div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              padding: "10px 24px",
              borderRadius: 999,
              transform: `scale(${interpolate(logoS, [0, 1], [0.85, 1])})`,
              opacity: logoS,
              flexShrink: 0,
            }}
          >
            <Img src={staticFile("brand/angel-one-logo.png")} style={{ height: 46, width: "auto", display: "block" }} />
          </div>
        </div>
      }
    >
      <div style={{ fontFamily: FONTS.headline, fontSize: fitHeadlinePx("REFERRALS BHI!", 96), lineHeight: 0.98, color: theme.accentPrimary, whiteSpace: "nowrap" }}>
        REFERRALS BHI!
      </div>
      <div
        style={{
          display: "inline-flex",
          alignSelf: "flex-start",
          background: theme.accentPrimary,
          color: theme.accentTextOnPrimary,
          fontFamily: FONTS.headline,
          fontSize: 56,
          padding: "14px 44px",
          borderRadius: 24,
          boxShadow: `0 0 34px ${theme.accentPrimary}88`,
        }}
      >
        DM ME: REFER
      </div>
    </SceneShell>
  );

  // Exact Frame 0 Match-Cut target (zero dimmed ghosting — crisp wipe reveals Frame 0 composition cleanly!)
  const frame0Target = (
    <SceneShell
      title={
        <div style={{ display: "flex", gap: 18, alignItems: "baseline", justifyContent: "center", whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: FONTS.headline, fontSize: 96, lineHeight: 1.0, color: theme.textPrimary }}>SUN</span>
          <span style={{ fontFamily: FONTS.headline, fontSize: 96, lineHeight: 1.0, color: theme.accentPrimary, textShadow: `0 0 26px ${theme.accentPrimary}66` }}>
            BHAI!
          </span>
        </div>
      }
    >
      <div style={{ display: "flex", justifyContent: "center", paddingTop: 12 }}>
        <HeroGoldCoin size={196} flipSpeed={24} />
      </div>
    </SceneShell>
  );

  return (
    <AbsoluteFill>
      {/* Existing CTA holds cleanly at 100% opacity while wipe clips it away cleanly over final 12 frames */}
      {matchP < 99.5 && (
        <AbsoluteFill style={{ clipPath: frame >= matchCutStart ? `inset(0 ${matchP}% 0 0)` : undefined }}>
          {ctaContent}
        </AbsoluteFill>
      )}

      {/* Incoming Frame 0 hook wiped cleanly in from right with 100% solid opacity (zero ghosting) */}
      {frame >= matchCutStart && (
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${100 - matchP}%)` }}>
          {frame0Target}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const AngelOneReelLocked: React.FC<{ enableQaLog?: boolean }> = ({
  enableQaLog = false,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  React.useEffect(() => {
    if (!enableQaLog) return;
    let cancelled = false;
    let raf = 0;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      raf = requestAnimationFrame(() => {
        const nodes: Array<{
          role: string;
          text: string;
          fontSize: number;
          lines: number;
          x: number;
          y: number;
          width: number;
          height: number;
          right: number;
          bottom: number;
        }> = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n: Node | null;
        while ((n = walker.nextNode())) {
          const raw = n.nodeValue?.trim();
          if (!raw) continue;
          const el = n.parentElement;
          if (!el || el instanceof SVGElement) continue;
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) < 0.05) {
            continue;
          }
          let hiddenByAncestor = false;
          let cur: HTMLElement | null = el;
          while (cur) {
            const cs = window.getComputedStyle(cur);
            if (parseFloat(cs.opacity) < 0.05 || cs.display === "none" || cs.visibility === "hidden") {
              hiddenByAncestor = true;
              break;
            }
            if (cs.clipPath && (cs.clipPath.includes("100% 0%") || cs.clipPath.includes("0px 100%"))) {
              hiddenByAncestor = true;
              break;
            }
            cur = cur.parentElement;
          }
          if (hiddenByAncestor) continue;

          const range = document.createRange();
          range.selectNodeContents(n);
          const rect = range.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          const lineRects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
          const distinctY: number[] = [];
          for (const lr of lineRects) {
            if (!distinctY.some((yy) => Math.abs(yy - lr.top) < 8)) {
              distinctY.push(lr.top);
            }
          }
          const role = el.getAttribute("data-qa-role") || el.closest("[data-qa-role]")?.getAttribute("data-qa-role") || "ui-text";
          nodes.push({
            role,
            text: raw,
            fontSize: parseFloat(style.fontSize),
            lines: Math.max(1, distinctY.length),
            x: Math.round(rect.left * 10) / 10,
            y: Math.round(rect.top * 10) / 10,
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
            right: Math.round(rect.right * 10) / 10,
            bottom: Math.round(rect.bottom * 10) / 10,
          });
        }
        const captionBox = document.querySelector("[data-qa-role='caption-box']")?.getBoundingClientRect() ?? null;
        const disclaimerBox = document.querySelector("[data-qa-role='disclaimer-pill']")?.getBoundingClientRect() ?? null;
        console.log("[QA_DOM_JSON]" + JSON.stringify({
          frame,
          nodes,
          captionBox: captionBox ? { x: captionBox.left, y: captionBox.top, right: captionBox.right, bottom: captionBox.bottom } : null,
          disclaimerBox: disclaimerBox ? { x: disclaimerBox.left, y: disclaimerBox.top, right: disclaimerBox.right, bottom: disclaimerBox.bottom } : null,
        }));
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [enableQaLog, frame]);

  const pulse = Math.max(
    interpolate(frame, [0, 14, 30], [0.95, 0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [354, 358, 378], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [432, 437, 456], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [1132, 1138, 1160], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

  // Retention bar resets cleanly via match-cut on final frame
  const progressPct =
    frame >= 1372
      ? 2
      : interpolate(frame, [0, 1362], [2, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgBase }}>
      <Audio src={staticFile("audio/master_mix_v2.wav")} />

      <PremiumBackdrop pulse={pulse} loopFrames={durationInFrames} />

      <Sequence from={0} durationInFrames={148}>
        <Scene01HookUI />
      </Sequence>
      <Sequence from={148} durationInFrames={185}>
        <PanelWipe6f><Scene02OpportunityUI /></PanelWipe6f>
      </Sequence>
      <Sequence from={333} durationInFrames={154}>
        <PanelWipe6f><Scene03RewardsUI /></PanelWipe6f>
      </Sequence>
      <Sequence from={487} durationInFrames={271}>
        <PanelWipe6f><Scene04ProcessUI /></PanelWipe6f>
      </Sequence>
      <Sequence from={758} durationInFrames={327}>
        <PanelWipe6f><Scene05UpcomingUI /></PanelWipe6f>
      </Sequence>
      <Sequence from={1085} durationInFrames={289}>
        <PanelWipe6f><Scene06CTAUI /></PanelWipe6f>
      </Sequence>

      <LockedLayeredCharacter />

      {/* Upper-chest captions (y=1226..1340), max 3 words, >=0.28em word gap */}
      <CaptionsOverlay endBeforeFrame={1362} />

      {/* Top Retention Lime Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: SAFE_ZONE.top,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          height: 6,
          borderRadius: 99,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 45,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            borderRadius: 99,
            backgroundColor: theme.accentPrimary,
            boxShadow: `0 0 14px ${theme.accentPrimary}`,
          }}
        />
      </div>

      {/* Persistent Disclaimer from first reward claim (~11s, f=330) to end (f=1374) strictly in y=1450..1540 */}
      {frame >= 330 && (
        <div
          data-qa-role="disclaimer-container"
          style={{
            position: "absolute",
            top: 1450,
            left: 55,
            width: 900, // <= 900px centered in safe zone
            maxHeight: 90, // 1450..1540
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 42,
            pointerEvents: "none",
          }}
        >
          <div
            data-qa-role="disclaimer-pill"
            style={{
              width: "100%",
              background: "rgba(0, 0, 0, 0.78)",
              borderRadius: 20,
              padding: "11px 16px",
              textAlign: "center",
              fontFamily: "'Inter', sans-serif",
              fontSize: 30,
              fontWeight: 500,
              letterSpacing: "-0.036em",
              wordSpacing: "-0.02em",
              color: theme.dangerDisclaimer,
              lineHeight: 1.12,
              whiteSpace: "pre-line",
            }}
          >
            {"*Subject to Angel One eligibility & terms. No guaranteed income.\nInvestments in securities market are subject to market risks."}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
