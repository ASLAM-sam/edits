import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import mouthTimelineRaw from "../../public/data/mouth_frames_30fps.json";

export const CHARACTER_ANCHOR = {
  x: 540,
  y: 1990,
  scale: 1.74,
} as const;

export type BodyPoseKey =
  | "pose_pockets"
  | "pose_presenting"
  | "pose_pointing"
  | "pose_both_hands"
  | "pose_phone_scroll"
  | "pose_phone_hold"
  | "pose_waving"
  | "pose_excited";

export interface PoseCue {
  startFrame: number;
  pose: BodyPoseKey;
}

const MOUTH_FRAMES = (mouthTimelineRaw as { frames: string[] }).frames;

// Sentence-boundary hand/gesture pose cues aligned to script & Whisper timestamps
const POSE_TIMELINE: PoseCue[] = [
  { startFrame: 0, pose: "pose_phone_scroll" },      // 0.00s: "din bhar phone pe reels..."
  { startFrame: 28, pose: "pose_pockets" },          // 0.93s: "Sun bhai! Paisa kamana hai?"
  { startFrame: 148, pose: "pose_presenting" },      // 4.93s: "Ek simple referral opportunity hai"
  { startFrame: 212, pose: "pose_pointing" },        // 7.07s: "Angel One ka account refer kar..."
  { startFrame: 333, pose: "pose_excited" },         // 11.10s: "150 rupaye!"
  { startFrame: 389, pose: "pose_presenting" },      // 12.97s: "Aur tere friend ke referral se bhi 100 rupaye..."
  { startFrame: 487, pose: "pose_phone_hold" },      // 16.24s: "Process bhi simple hai. Interested friend ko refer kar..."
  { startFrame: 615, pose: "pose_both_hands" },      // 20.50s: "eligibility aur verification complete hone par..."
  { startFrame: 758, pose: "pose_both_hands" },      // 25.25s: "Matlab khud bhi refer kar..."
  { startFrame: 893, pose: "pose_excited" },         // 29.76s: "Aage bhi aise aur referral opportunities..."
  { startFrame: 1085, pose: "pose_pointing" },       // 36.15s: "Interested hai? Toh abhi mujhe DM kar REFER"
  { startFrame: 1213, pose: "pose_waving" },         // 40.43s: "Chalo bhai, reels ke saath referrals bhi!"
  { startFrame: 1362, pose: "pose_phone_scroll" },   // 45.40s: 12-frame seamless match-cut back to Frame 0 phone pose
];

// Precomputed natural variable-interval blinks (every 3.2s - 4.7s, 5 frames each = ~166ms)
const BLINK_START_FRAMES = [48, 156, 288, 396, 534, 636, 762, 876, 1008, 1110, 1248, 1344];
const BLINK_DURATION_FRAMES = 5;

function getBodyPoseAtFrame(frame: number): BodyPoseKey {
  let active: BodyPoseKey = "pose_pockets";
  for (const cue of POSE_TIMELINE) {
    if (frame >= cue.startFrame) {
      active = cue.pose;
    } else {
      break;
    }
  }
  return active;
}

function isBlinkClosed(frame: number): boolean {
  for (const bf of BLINK_START_FRAMES) {
    if (frame >= bf && frame < bf + BLINK_DURATION_FRAMES) {
      return true;
    }
  }
  return false;
}

/**
 * Deterministic locked layered character rendered at FIXED CHARACTER_ANCHOR across every scene.
 * Zero redraw jitter, frame-exact 30fps Rhubarb PNG mouth swaps, natural blinks, eased breathing & head sway.
 */
export const LockedLayeredCharacter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const viseme = MOUTH_FRAMES[Math.min(frame, MOUTH_FRAMES.length - 1)] ?? "X";
  const bodyPose = getBodyPoseAtFrame(frame);
  const blinking = isBlinkClosed(frame);

  // Breathing (~3.0s slow sine wave, +-0.85px translate & subtle 0.0015 scale)
  const breathPhase = (frame / fps) * ((2 * Math.PI) / 3.0);
  const breathY = Math.sin(breathPhase) * 0.85;
  const breathScaleY = 1 + Math.sin(breathPhase) * 0.0014;

  // Head subtle eased sway (+-1.0 deg rotation, +-1.8px Y) using slow smooth ease-in-out sine
  const headCycle = ((frame % 126) / 126); // 4.2s loopable eased cycle
  const easedTri =
    headCycle < 0.5
      ? interpolate(headCycle, [0, 0.5], [-1, 1], { easing: Easing.inOut(Easing.sin) })
      : interpolate(headCycle, [0.5, 1], [1, -1], { easing: Easing.inOut(Easing.sin) });

  const headRotDeg = easedTri * 0.95;
  const headShiftY = easedTri * 1.65;

  const w = 540;
  const h = 720;

  return (
    <div
      style={{
        position: "absolute",
        left: CHARACTER_ANCHOR.x,
        top: CHARACTER_ANCHOR.y,
        width: w,
        height: h,
        transform: `translate(-50%, -100%) scale(${CHARACTER_ANCHOR.scale})`,
        transformOrigin: "bottom center",
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      {/* Layer 1: Pre-drawn Pose & Torso (slow 3s breathing, switched cleanly at sentence boundaries) */}
      <Img
        src={staticFile(`character_layers/poses/${bodyPose}.png`)}
        style={{
          position: "absolute",
          inset: 0,
          width: w,
          height: h,
          transform: `translateY(${breathY}px) scaleY(${breathScaleY})`,
          transformOrigin: "bottom center",
        }}
      />

      {/* Layer 2: Locked Head Group (fixed silhouette, tiny eased +-1deg / +-1.8px sway around neck pivot) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: w,
          height: h,
          transform: `translateY(${headShiftY}px) rotate(${headRotDeg}deg)`,
          transformOrigin: "270px 252px", // neck pivot (432, 403 scaled 0.625)
        }}
      >
        <Img
          src={staticFile("character_layers/head.png")}
          style={{ position: "absolute", inset: 0, width: w, height: h }}
        />
        <Img
          src={staticFile("character_layers/hair.png")}
          style={{ position: "absolute", inset: 0, width: w, height: h }}
        />
        <Img
          src={staticFile(
            blinking ? "character_layers/eyes_closed.png" : "character_layers/eyes_open.png"
          )}
          style={{ position: "absolute", inset: 0, width: w, height: h }}
        />
        <Img
          src={staticFile(`character_layers/mouth_${viseme}.png`)}
          style={{ position: "absolute", inset: 0, width: w, height: h }}
        />
      </div>
    </div>
  );
};
