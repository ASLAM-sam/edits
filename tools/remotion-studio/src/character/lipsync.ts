import lipsyncData from "../../public/data/lipsync_cues.json";

export type VisemeCode = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";

export interface MouthCue {
  start: number;
  end: number;
  value: VisemeCode;
}

const CUES: MouthCue[] = lipsyncData.mouthCues as MouthCue[];

export function getVisemeAtTime(timeSec: number): { viseme: VisemeCode; jawDrop: number; isSpeaking: boolean } {
  // Binary search across sorted Rhubarb cues
  let lo = 0;
  let hi = CUES.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cue = CUES[mid];
    if (timeSec < cue.start) {
      hi = mid - 1;
    } else if (timeSec >= cue.end) {
      lo = mid + 1;
    } else {
      const v = cue.value;
      const jawMap: Record<VisemeCode, number> = {
        X: 0,
        A: 0.5,
        B: 2.5,
        C: 5.5,
        D: 9.0,
        E: 6.0,
        F: 4.0,
        G: 2.0,
        H: 5.0,
      };
      return {
        viseme: v,
        jawDrop: jawMap[v] ?? 0,
        isSpeaking: v !== "X",
      };
    }
  }
  return { viseme: "X", jawDrop: 0, isSpeaking: false };
}
