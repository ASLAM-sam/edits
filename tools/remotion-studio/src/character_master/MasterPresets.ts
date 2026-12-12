export type CharacterExpression =
  | "neutral"
  | "smiling"
  | "talking"
  | "surprised"
  | "excited"
  | "confused"
  | "relaxed_half_lidded"
  | "laughing"
  | "serious_explaining";

export type CharacterPose =
  | "neutral_pockets"
  | "presenting_one_hand"
  | "pointing"
  | "explaining_both_hands"
  | "looking_phone"
  | "phone_holding"
  | "waving";

export type ViewAngle =
  | "front"
  | "three_quarter_left"
  | "three_quarter_right"
  | "side_left"
  | "side_right";

export type AnimationPresetName =
  | "idle"
  | "speaking"
  | "listening"
  | "explaining"
  | "reacting"
  | "presenting"
  | "waving"
  | "phone_scroll";

export interface AnimationPresetConfig {
  expression: CharacterExpression;
  pose: CharacterPose;
  viewAngle: ViewAngle;
  headNodAmp: number;
  breathAmp: number;
  blinkIntervalFrames: number;
}

export const ANIMATION_PRESETS: Record<AnimationPresetName, AnimationPresetConfig> = {
  idle: {
    expression: "relaxed_half_lidded",
    pose: "neutral_pockets",
    viewAngle: "front",
    headNodAmp: 0,
    breathAmp: 2.2,
    blinkIntervalFrames: 96,
  },
  speaking: {
    expression: "talking",
    pose: "neutral_pockets",
    viewAngle: "front",
    headNodAmp: 1.8,
    breathAmp: 2.0,
    blinkIntervalFrames: 92,
  },
  listening: {
    expression: "neutral",
    pose: "neutral_pockets",
    viewAngle: "three_quarter_right",
    headNodAmp: 2.5,
    breathAmp: 2.4,
    blinkIntervalFrames: 88,
  },
  explaining: {
    expression: "serious_explaining",
    pose: "explaining_both_hands",
    viewAngle: "front",
    headNodAmp: 2.0,
    breathAmp: 2.0,
    blinkIntervalFrames: 95,
  },
  reacting: {
    expression: "surprised",
    pose: "neutral_pockets",
    viewAngle: "front",
    headNodAmp: 0,
    breathAmp: 2.0,
    blinkIntervalFrames: 110,
  },
  presenting: {
    expression: "smiling",
    pose: "presenting_one_hand",
    viewAngle: "three_quarter_right",
    headNodAmp: 1.2,
    breathAmp: 2.2,
    blinkIntervalFrames: 96,
  },
  waving: {
    expression: "smiling",
    pose: "waving",
    viewAngle: "front",
    headNodAmp: 0,
    breathAmp: 2.0,
    blinkIntervalFrames: 90,
  },
  phone_scroll: {
    expression: "relaxed_half_lidded",
    pose: "looking_phone",
    viewAngle: "front",
    headNodAmp: 0,
    breathAmp: 2.0,
    blinkIntervalFrames: 105,
  },
};
