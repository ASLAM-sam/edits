import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CharacterAnimationWrapper } from "./CharacterAnimationWrapper";
import demoLipSyncRaw from "./demo_lipsync_cues.json";
import { LipSyncCue } from "./MasterLipSync";

const DEMO_CUES = demoLipSyncRaw.mouthCues as LipSyncCue[];

interface BeatMeta {
  id: number;
  title: string;
  subtitle: string;
  from: number;
  duration: number;
  darkBg?: boolean;
}

const BEATS: BeatMeta[] = [
  { id: 1, title: "01 / NEUTRAL IDLE", subtitle: "Controlled breathing & natural blinking — zero jitter", from: 0, duration: 66 },
  { id: 2, title: "02 / RHUBARB LIP-SYNC", subtitle: "Phoneme-matched mouth shapes + jaw drop synchronized to speech", from: 66, duration: 255 },
  { id: 3, title: "03 / SMILING", subtitle: "Warm smile + smooth eased medium-closeup framing", from: 321, duration: 60 },
  { id: 4, title: "04 / SURPRISED", subtitle: "Wide eyes, lifted eyebrows & reactive settle", from: 381, duration: 60 },
  { id: 5, title: "05 / ONE-HAND PRESENTING", subtitle: "3/4 view angle + open presenting gesture", from: 441, duration: 69 },
  { id: 6, title: "06 / POINTING GESTURE", subtitle: "Directional gaze & purposeful UI hand point", from: 510, duration: 66 },
  { id: 7, title: "07 / LOOKING AT PHONE", subtitle: "Casual downward gaze & interactive phone grip", from: 576, duration: 78 },
  { id: 8, title: "08 / WAVING GOODBYE", subtitle: "Signature deep-purple backdrop & smooth goodbye wave", from: 654, duration: 81, darkBg: true },
];

const StudioHeader: React.FC<{ beat: BeatMeta }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const bgBadge = beat.darkBg ? "rgba(255,255,255,0.16)" : "rgba(130, 90, 235, 0.14)";
  const fgTitle = beat.darkBg ? "#FFFFFF" : "#3B2878";
  const fgSub = beat.darkBg ? "#E9D5FF" : "#5B5470";

  return (
    <div
      style={{
        position: "absolute",
        top: 84,
        left: 60,
        right: 60,
        opacity,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div
        style={{
          alignSelf: "flex-start",
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: bgBadge,
          border: beat.darkBg ? "1px solid rgba(255,255,255,0.28)" : "1px solid rgba(130, 90, 235, 0.3)",
          fontFamily: "Segoe UI, sans-serif",
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: 1.4,
          color: fgTitle,
        }}
      >
        MASTER CHARACTER RIG DEMO • v1.0
      </div>
      <div
        style={{
          fontFamily: "Segoe UI, sans-serif",
          fontWeight: 800,
          fontSize: 52,
          letterSpacing: -0.5,
          color: fgTitle,
          lineHeight: 1.1,
        }}
      >
        {beat.title}
      </div>
      <div
        style={{
          fontFamily: "Segoe UI, sans-serif",
          fontWeight: 500,
          fontSize: 28,
          color: fgSub,
          lineHeight: 1.35,
        }}
      >
        {beat.subtitle}
      </div>
    </div>
  );
};

export const CharacterDemoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const activeBeat = BEATS.find((b) => frame >= b.from && frame < b.from + b.duration) ?? BEATS[BEATS.length - 1];
  const progressPct = ((frame + 1) / 735) * 100;

  return (
    <AbsoluteFill
      style={{
        background: activeBeat.darkBg
          ? "linear-gradient(180deg, #825AEB 0%, #6842D0 100%)"
          : "linear-gradient(180deg, #FAF8FF 0%, #EFEAFF 100%)",
      }}
    >
      {/* Subtle Studio Grid Backdrop */}
      <svg
        width="1080"
        height="1920"
        style={{ position: "absolute", inset: 0, opacity: activeBeat.darkBg ? 0.14 : 0.35 }}
      >
        <defs>
          <pattern id="studioGrid" width="90" height="90" patternUnits="userSpaceOnUse">
            <path
              d="M 90 0 L 0 0 0 90"
              fill="none"
              stroke={activeBeat.darkBg ? "#FFFFFF" : "#C4B5FD"}
              strokeWidth="1.5"
            />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#studioGrid)" />
      </svg>

      {/* Soft floor shadow pill */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 1715,
          width: 460,
          height: 36,
          borderRadius: 999,
          backgroundColor: activeBeat.darkBg ? "rgba(20, 12, 48, 0.28)" : "rgba(76, 29, 149, 0.12)",
          transform: "translateX(-50%)",
        }}
      />

      {/* Beat 1: Neutral Idle */}
      <Sequence from={0} durationInFrames={66}>
        <StudioHeader beat={BEATS[0]} />
        <CharacterAnimationWrapper
          preset="idle"
          x={540}
          y={1730}
          scale={1.82}
          enterFromOffsetY={16}
          enterDurationFrames={14}
        />
      </Sequence>

      {/* Beat 2: Talking with genuine Rhubarb Audio + Phoneme Lip-Sync */}
      <Sequence from={66} durationInFrames={255}>
        <Audio src={staticFile("demo_sample_speech.wav")} />
        <StudioHeader beat={BEATS[1]} />
        <BeatTalkingLipSync />
      </Sequence>

      {/* Beat 3: Smiling */}
      <Sequence from={321} durationInFrames={60}>
        <StudioHeader beat={BEATS[2]} />
        <BeatSmiling />
      </Sequence>

      {/* Beat 4: Surprised */}
      <Sequence from={381} durationInFrames={60}>
        <StudioHeader beat={BEATS[3]} />
        <CharacterAnimationWrapper
          preset="reacting"
          expressionOverride="surprised"
          x={540}
          y={1730}
          scale={1.86}
          enterFromOffsetY={14}
          enterDurationFrames={10}
        />
      </Sequence>

      {/* Beat 5: Presenting with one hand */}
      <Sequence from={441} durationInFrames={69}>
        <StudioHeader beat={BEATS[4]} />
        <BeatPresenting />
      </Sequence>

      {/* Beat 6: Pointing */}
      <Sequence from={510} durationInFrames={66}>
        <StudioHeader beat={BEATS[5]} />
        <BeatPointing />
      </Sequence>

      {/* Beat 7: Looking at phone */}
      <Sequence from={576} durationInFrames={78}>
        <StudioHeader beat={BEATS[6]} />
        <CharacterAnimationWrapper
          preset="phone_scroll"
          lookY={1}
          headTiltDeg={5}
          x={540}
          y={1730}
          scale={1.86}
          enterFromOffsetY={14}
          enterDurationFrames={12}
        />
      </Sequence>

      {/* Beat 8: Waving goodbye */}
      <Sequence from={654} durationInFrames={81}>
        <StudioHeader beat={BEATS[7]} />
        <CharacterAnimationWrapper
          preset="waving"
          x={540}
          y={1730}
          scale={1.84}
          enterFromOffsetX={24}
          enterDurationFrames={12}
        />
      </Sequence>

      {/* Bottom Studio Timeline Bar */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          bottom: 56,
          height: 12,
          borderRadius: 999,
          backgroundColor: activeBeat.darkBg ? "rgba(255,255,255,0.22)" : "rgba(130, 90, 235, 0.2)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            backgroundColor: activeBeat.darkBg ? "#FFFFFF" : "#825AEB",
            borderRadius: 999,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const BeatTalkingLipSync: React.FC = () => {
  const frame = useCurrentFrame();
  const isMidExplain = frame >= 120;
  return (
    <CharacterAnimationWrapper
      preset={isMidExplain ? "explaining" : "speaking"}
      expressionOverride={isMidExplain ? "serious_explaining" : "talking"}
      poseOverride={isMidExplain ? "explaining_both_hands" : "neutral_pockets"}
      poseStartFrame={isMidExplain ? 120 : 0}
      lipSyncCues={DEMO_CUES}
      sceneStartFrame={0}
      x={540}
      y={1730}
      scale={1.88}
      enterFromOffsetY={8}
      enterDurationFrames={10}
    />
  );
};

const BeatSmiling: React.FC = () => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, 32], [1.82, 1.98], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <CharacterAnimationWrapper
      preset="presenting"
      expressionOverride="smiling"
      poseOverride="neutral_pockets"
      viewAngleOverride="front"
      x={540}
      y={1740}
      scale={push}
      enterDurationFrames={10}
    />
  );
};

const BeatPresenting: React.FC = () => {
  const frame = useCurrentFrame();
  const cardSlide = interpolate(frame, [6, 22], [40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cardOp = interpolate(frame, [6, 18], [0, 1], { extrapolateRight: "clamp" });

  return (
    <>
      <CharacterAnimationWrapper
        preset="presenting"
        viewAngleOverride="front"
        x={640}
        y={1730}
        scale={1.8}
        enterFromOffsetX={24}
        enterDurationFrames={12}
      />
      <div
        style={{
          position: "absolute",
          left: 48,
          top: 760 + cardSlide,
          opacity: cardOp,
          padding: "24px 30px",
          borderRadius: 24,
          backgroundColor: "#FFFFFF",
          border: "3px solid #825AEB",
          boxShadow: "0 18px 42px rgba(130, 90, 235, 0.18)",
          fontFamily: "Segoe UI, sans-serif",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 700, color: "#825AEB", letterSpacing: 1 }}>
          REUSABLE LAYERED RIG
        </div>
        <div style={{ fontSize: 34, fontWeight: 800, color: "#231E21", marginTop: 6 }}>
          Consistent Identity
        </div>
      </div>
    </>
  );
};

const BeatPointing: React.FC = () => {
  const frame = useCurrentFrame();
  const badgePop = interpolate(frame, [8, 22], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const badgeOp = interpolate(frame, [8, 18], [0, 1], { extrapolateRight: "clamp" });

  return (
    <>
      <CharacterAnimationWrapper
        preset="reacting"
        expressionOverride="excited"
        poseOverride="pointing"
        x={410}
        y={1730}
        scale={1.82}
        enterFromOffsetX={-18}
        enterDurationFrames={12}
      />
      <div
        style={{
          position: "absolute",
          right: 54,
          top: 760,
          opacity: badgeOp,
          transform: `scale(${badgePop})`,
          padding: "24px 28px",
          borderRadius: 24,
          backgroundColor: "#231E21",
          color: "#FFFFFF",
          fontFamily: "Segoe UI, sans-serif",
          boxShadow: "0 18px 36px rgba(35, 30, 33, 0.22)",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 700, color: "#A78BFA" }}>DIRECT FOCUS</div>
        <div style={{ fontSize: 34, fontWeight: 800, marginTop: 6 }}>Script-Ready</div>
      </div>
    </>
  );
};
