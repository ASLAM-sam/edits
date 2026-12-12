export type MouthShapeName =
  | "resting"
  | "closed"
  | "mbp_closed"
  | "slightly_open"
  | "fully_open"
  | "wide_vowel"
  | "smile"
  | "small_o"
  | "teeth_visible"
  | "fv_bite";

export type VisemeCode = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";

export interface LipSyncCue {
  start: number;
  end: number;
  value: VisemeCode;
}

export const VISEME_TO_MOUTH: Record<VisemeCode, MouthShapeName> = {
  X: "resting",
  A: "mbp_closed",
  B: "teeth_visible",
  C: "slightly_open",
  D: "wide_vowel",
  E: "slightly_open",
  F: "small_o",
  G: "fv_bite",
  H: "fully_open",
};

export const VISEME_JAW_DROP: Record<MouthShapeName, number> = {
  resting: 0,
  closed: 0,
  mbp_closed: 0.4,
  smile: 1.5,
  teeth_visible: 2.0,
  fv_bite: 1.6,
  slightly_open: 4.0,
  small_o: 3.4,
  fully_open: 6.8,
  wide_vowel: 8.2,
};

const ANTICIPATION_SEC = 0.035; // 1 frame pre-speech anticipation for rounded/open vowels
const MIN_VISEME_SEC = 0.064;   // Merge 1-frame flicker (<2 frames @ 30fps)
const MICRO_PAUSE_SEC = 0.135;  // Bridge tiny mid-phrase breaths rather than slamming shut

/**
 * Industry 2D anime polish pass on raw Rhubarb cues:
 * 1) Consolidates micro-flicker cues (<64ms) to avoid chattering mouth flaps
 * 2) Bridges ultra-short mid-sentence silence gaps (<135ms) with a soft coarticulated hold
 * 3) Preserves real pauses (>=135ms) cleanly closed/resting
 */
export function buildSmoothLipSyncTimeline(rawCues: LipSyncCue[]): LipSyncCue[] {
  if (!rawCues || rawCues.length === 0) return [];
  const list = rawCues.map((c) => ({ ...c }));

  // Pass 1: Bridge tiny micro-silences between spoken syllables
  for (let i = 1; i < list.length - 1; i++) {
    const c = list[i];
    const dur = c.end - c.start;
    if (c.value === "X" && dur < MICRO_PAUSE_SEC && list[i - 1].value !== "X" && list[i + 1].value !== "X") {
      c.value = "A"; // Soft closed-lip coarticulation instead of full neutral drop
    }
  }

  // Pass 2: Merge ultra-short non-pause blips into adjacent cue
  const merged: LipSyncCue[] = [];
  for (let i = 0; i < list.length; i++) {
    const cur = list[i];
    const dur = cur.end - cur.start;
    if (
      merged.length > 0 &&
      dur < MIN_VISEME_SEC &&
      cur.value !== "X" &&
      merged[merged.length - 1].value !== "X"
    ) {
      merged[merged.length - 1].end = cur.end;
    } else if (merged.length > 0 && merged[merged.length - 1].value === cur.value) {
      merged[merged.length - 1].end = cur.end;
    } else {
      merged.push(cur);
    }
  }
  return merged;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Samples smoothed Rhubarb timeline with stepped anime shape accuracy,
 * 1-frame rounded-vowel anticipation, and continuously eased jaw/chin drop.
 */
export function sampleLipSyncCue(cues: LipSyncCue[], timeSec: number): {
  viseme: VisemeCode;
  mouthShape: MouthShapeName;
  jawDrop: number;
  emphasisScale: number;
  isSpeaking: boolean;
} {
  if (!cues || cues.length === 0) {
    return { viseme: "X", mouthShape: "resting", jawDrop: 0, emphasisScale: 1, isSpeaking: false };
  }

  const shiftedTime = timeSec + ANTICIPATION_SEC;
  let lo = 0;
  let hi = cues.length - 1;
  let idx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = cues[mid];
    if (shiftedTime < c.start) {
      hi = mid - 1;
    } else if (shiftedTime >= c.end) {
      lo = mid + 1;
    } else {
      idx = mid;
      break;
    }
  }

  if (idx === -1) {
    return { viseme: "X", mouthShape: "resting", jawDrop: 0, emphasisScale: 1, isSpeaking: false };
  }

  const cur = cues[idx];
  const mouthShape = VISEME_TO_MOUTH[cur.value] ?? "resting";
  const targetDrop = VISEME_JAW_DROP[mouthShape] ?? 0;

  // Smooth jaw interpolation over first 50ms into cue for fluid chin motion alongside stepped mouth shapes
  const prev = idx > 0 ? cues[idx - 1] : null;
  const prevShape = prev ? (VISEME_TO_MOUTH[prev.value] ?? "resting") : "resting";
  const prevDrop = VISEME_JAW_DROP[prevShape] ?? 0;
  const blend = smoothstep(cur.start, cur.start + 0.052, shiftedTime);
  const jawDrop = prevDrop + (targetDrop - prevDrop) * blend;

  // Subtle organic squash/stretch on open vowel attack without jelly wobble
  const isOpen = mouthShape === "wide_vowel" || mouthShape === "fully_open" || mouthShape === "small_o";
  const attackPulse = isOpen ? 1 + (1 - blend) * 0.045 : 1;

  return {
    viseme: cur.value,
    mouthShape,
    jawDrop,
    emphasisScale: attackPulse,
    isSpeaking: cur.value !== "X",
  };
}
