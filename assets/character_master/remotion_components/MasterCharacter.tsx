import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  buildSmoothLipSyncTimeline,
  LipSyncCue,
  MouthShapeName,
  sampleLipSyncCue,
} from "./MasterLipSync";
import { MasterMouth } from "./MasterMouth";
import { CharacterExpression, CharacterPose, ViewAngle } from "./MasterPresets";

export type BodyPartLayer =
  | "all"
  | "head"
  | "hair"
  | "eyes"
  | "eyelids"
  | "eyebrows"
  | "nose"
  | "mouth"
  | "jaw"
  | "neck"
  | "torso"
  | "shoulders"
  | "arms"
  | "hands"
  | "sweatshirt"
  | "accessories";

export interface MasterCharacterProps {
  expression?: CharacterExpression;
  pose?: CharacterPose;
  viewAngle?: ViewAngle;
  mouthOverride?: MouthShapeName;
  lipSyncCues?: LipSyncCue[];
  sceneStartFrame?: number;
  poseStartFrame?: number;
  lookX?: number;
  lookY?: number;
  headTiltDeg?: number;
  blinkOverride?: boolean;
  staticPose?: boolean;
  layerMask?: BodyPartLayer;
  wavePhase?: number;
  scale?: number;
  x?: number;
  y?: number;
}

// Poses with clean pre-inpainted mouth skin plates so Rhubarb lip-sync draws seamlessly over painted skin
const LIP_BASE_SUPPORTED = new Set([
  "01_front_neutral",
  "02_front_smiling",
  "05_excited",
  "09_serious_explaining",
  "13_one_hand_presenting",
  "14_pointing_gesture",
  "15_both_hands_explaining",
  "16_phone_holding_pose",
  "17_final_waving_pose",
]);

function resolvePoseFileKey(
  pose: CharacterPose,
  expression: CharacterExpression,
  viewAngle: ViewAngle
): string {
  if (viewAngle === "three_quarter_left") return "10_looking_left";
  if (viewAngle === "three_quarter_right") return "11_looking_right";

  switch (pose) {
    case "presenting_one_hand":
      return "13_one_hand_presenting";
    case "pointing":
      return "14_pointing_gesture";
    case "explaining_both_hands":
      return "15_both_hands_explaining";
    case "looking_phone":
      return "12_looking_at_phone";
    case "phone_holding":
      return "16_phone_holding_pose";
    case "waving":
      return "17_final_waving_pose";
    case "neutral_pockets":
    default: {
      if (expression === "smiling") return "02_front_smiling";
      if (expression === "surprised") return "04_surprised";
      if (expression === "excited") return "05_excited";
      if (expression === "confused") return "06_slightly_confused";
      if (expression === "relaxed_half_lidded") return "07_relaxed_half_lidded";
      if (expression === "laughing") return "08_laughing";
      if (expression === "serious_explaining") return "09_serious_explaining";
      return "01_front_neutral";
    }
  }
}

/**
 * Permanent Master Character Component (Hybrid Painted-Anime + Parametric LipSync/Blink Rig)
 * Anchored directly to the first hero anime character (teen_boy_anime_portrait_1797067798406.jpg).
 */
export const MasterCharacter: React.FC<MasterCharacterProps> = ({
  expression = "neutral",
  pose = "neutral_pockets",
  viewAngle = "front",
  mouthOverride,
  lipSyncCues,
  sceneStartFrame = 0,
  poseStartFrame = 0,
  headTiltDeg = 0,
  blinkOverride = false,
  staticPose = false,
  layerMask = "all",
  scale = 1,
  x,
  y,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalTime = (sceneStartFrame + frame) / fps;

  const smoothCues = React.useMemo(
    () => (lipSyncCues ? buildSmoothLipSyncTimeline(lipSyncCues) : []),
    [lipSyncCues]
  );

  // Determine phoneme mouth shape & smoothed secondary jaw displacement
  let mouthShape: MouthShapeName = mouthOverride ?? "resting";
  let jawDrop = 0;
  let emphasisScale = 1;
  let isSpeaking = false;

  if (!mouthOverride && smoothCues.length > 0) {
    const cue = sampleLipSyncCue(smoothCues, globalTime);
    mouthShape = cue.mouthShape;
    jawDrop = cue.jawDrop;
    emphasisScale = cue.emphasisScale;
    isSpeaking = cue.viseme !== "X";
  } else if (mouthOverride) {
    isSpeaking = mouthOverride !== "resting" && mouthOverride !== "closed";
  }

  // Smooth organic breathing & premium bottom-up pose-transition settle (ZERO random jitter)
  const breathScaleY = staticPose ? 1 : 1 + Math.sin((frame / fps) * 1.65) * 0.004;
  const breathY = staticPose ? 0 : Math.sin((frame / fps) * 1.65) * 1.6;
  const poseLocal = Math.max(0, frame - poseStartFrame);
  const poseEase = staticPose
    ? 1
    : interpolate(poseLocal, [0, 11], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
  const entryY = interpolate(poseEase, [0, 1], [poseStartFrame > 0 ? 18 : 8, 0]);
  const poseScaleBloom = interpolate(poseEase, [0, 1], [poseStartFrame > 0 ? 0.972 : 0.99, 1]);

  // Subtle accented-syllable nod driven by smoothed jaw activity + speech cadence
  const speechNod =
    !staticPose && isSpeaking
      ? jawDrop * 0.14 + Math.sin((frame / fps) * 4.8) * 0.42
      : 0;

  // Gentle waving motion cue for the raised hand pose without shaking torso
  const waveSway =
    pose === "waving" && !staticPose
      ? Math.sin((frame / fps) * 4.5) * 0.85
      : 0;

  // Periodic natural blink (~3.2s cycle) on open-eyed front poses
  const blinkCycle = frame % 96;
  const autoBlink =
    !staticPose && blinkCycle >= 86 && blinkCycle <= 91
      ? Math.sin(((blinkCycle - 86) / 5) * Math.PI)
      : 0;
  const blinkAmt = blinkOverride ? 1 : autoBlink;

  const isSide = viewAngle === "side_left" || viewAngle === "side_right";
  const fileKey = resolvePoseFileKey(pose, expression, viewAngle);
  const canOverlayLipSync =
    !isSide &&
    viewAngle === "front" &&
    LIP_BASE_SUPPORTED.has(fileKey) &&
    (Boolean(mouthOverride) || isSpeaking);

  // Use isolated body part image if requested
  let imgSrc: string;
  if (layerMask !== "all") {
    imgSrc = staticFile(`character_master/body_parts/${layerMask}.png`);
  } else if (isSide) {
    imgSrc = staticFile(
      viewAngle === "side_left"
        ? "character_master/character_model_sheet/turn_04_side_left.png"
        : "character_master/character_model_sheet/turn_05_side_right.png"
    );
  } else if (canOverlayLipSync) {
    imgSrc = staticFile(`character_master/lip_bases/${fileKey}.png`);
  } else {
    imgSrc = staticFile(`character_master/poses/${fileKey}.png`);
  }

  const mouthCy =
    (fileKey === "09_serious_explaining"
      ? 356
      : fileKey === "05_excited"
        ? 358
        : 355) + jawDrop * 0.45;
  const showEyesOpenCheck =
    layerMask === "all" &&
    viewAngle === "front" &&
    expression !== "laughing" &&
    fileKey !== "08_laughing" &&
    blinkAmt > 0.28;

  // Normalized stage size matching 864x1152 (3:4 portrait) at 540x720 base units
  const stageW = 540;
  const stageH = 720;

  const characterContent = (
    <div
      style={{
        position: "relative",
        width: stageW,
        height: stageH,
        transform: `translateY(${breathY + entryY}px) scale(${poseScaleBloom}, ${breathScaleY * poseScaleBloom}) rotate(${headTiltDeg * 0.35 + speechNod + waveSway}deg)`,
        transformOrigin: "bottom center",
      }}
    >
      {!(layerMask === "mouth" && mouthOverride) && (
        <img
          src={imgSrc}
          style={{
            width: stageW,
            height: stageH,
            display: "block",
            objectFit: "contain",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Synchronized anime mouth viseme overlay on clean painted skin plate */}
      {(canOverlayLipSync || layerMask === "mouth") && (
        <svg
          width={stageW}
          height={stageH}
          viewBox="0 0 864 1152"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          <MasterMouth shape={mouthShape} cx={432} cy={mouthCy} scaleX={emphasisScale} />
        </svg>
      )}

      {/* Smooth painted-skin blink eyelid overlay over calibrated eye centers (384,272) & (480,272) */}
      {showEyesOpenCheck && (
        <svg
          width={stageW}
          height={stageH}
          viewBox="0 0 864 1152"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          {[384, 480].map((ex) => {
            const lidDropPx = interpolate(blinkAmt, [0.28, 1], [6, 22], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <g key={ex}>
                <ellipse
                  cx={ex}
                  cy={262 + lidDropPx * 0.45}
                  rx={25}
                  ry={Math.max(4, lidDropPx * 0.58)}
                  fill="#DF9F75"
                />
                {blinkAmt > 0.72 && (
                  <path
                    d={`M ${ex - 23} ${273} Q ${ex} ${277} ${ex + 23} ${273}`}
                    fill="none"
                    stroke="#1A151B"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );

  if (x !== undefined && y !== undefined) {
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%, -100%) scale(${scale})`,
          transformOrigin: "bottom center",
          pointerEvents: "none",
        }}
      >
        {characterContent}
      </div>
    );
  }

  return characterContent;
};
