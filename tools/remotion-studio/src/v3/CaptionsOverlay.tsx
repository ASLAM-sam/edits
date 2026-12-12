import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import captionsRaw from "../../public/data/captions_words.json";
import { FONTS, SAFE_ZONE, ThemePalette, theme } from "../theme";

interface WordTiming {
  text: string;
  startFrame: number;
  endFrame: number;
}

interface CaptionChunk {
  startFrame: number;
  endFrame: number;
  words: WordTiming[];
}

const CHUNKS = (captionsRaw as { chunks: CaptionChunk[] }).chunks;

export const CaptionsOverlay: React.FC<{ palette?: ThemePalette; endBeforeFrame?: number }> = ({
  palette = theme,
  endBeforeFrame = 1362,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= endBeforeFrame) {
    return null;
  }

  const active = CHUNKS.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) {
    return null;
  }

  const enterS = spring({
    frame: Math.max(0, frame - active.startFrame),
    fps,
    config: { damping: 16, stiffness: 230 },
  });

  // Auto-fit font slightly on denser 20-22 char chunks so every group stays on 1 clean line inside y=1220..1340
  const totalChars = active.words.reduce((acc, w) => acc + w.text.length, 0) + Math.max(0, active.words.length - 1);
  const fontSize = totalChars > 18 ? 72 : 80;

  return (
    <div
      data-qa-role="caption-container"
      style={{
        position: "absolute",
        top: 1226,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        maxHeight: 114, // y=1226..1340 strictly above hands & >= 110px clear of y=1450 disclaimer
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 35,
        transform: `translateY(${interpolate(enterS, [0, 1], [10, 0])}px)`,
      }}
    >
      <div
        data-qa-role="caption-box"
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: "0.28em",
          rowGap: "4px",
          fontSize,
          padding: "10px 22px",
          borderRadius: 20,
          background: "rgba(0, 0, 0, 0.55)",
          border: "1.5px solid rgba(184, 255, 60, 0.28)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          maxWidth: SAFE_ZONE.contentWidth,
        }}
      >
        {active.words.map((w, idx) => {
          const isSpoken = frame >= w.startFrame && frame <= w.endFrame;
          const isPast = frame > w.endFrame;
          const hasAmount = w.text.includes("₹") || w.text.includes("REFER") || w.text.includes("PAISA");

          return (
            <span
              data-qa-role="caption-word"
              key={`${active.startFrame}-${idx}`}
              style={{
                flex: "0 0 auto",
                minWidth: "max-content",
                whiteSpace: "nowrap",
                fontFamily: FONTS.headline,
                fontSize,
                lineHeight: 1.05,
                letterSpacing: "0.02em",
                color: isSpoken
                  ? palette.accentPrimary
                  : hasAmount
                  ? palette.accentSecondary
                  : isPast
                  ? "#EAEFEF"
                  : palette.textPrimary,
                WebkitTextStroke: "2px rgba(0,0,0,0.92)",
                paintOrder: "stroke fill",
                textShadow: isSpoken
                  ? `0 0 18px ${palette.accentPrimary}88, 0 3px 10px rgba(0,0,0,0.95)`
                  : "0 3px 12px rgba(0,0,0,0.95)",
                display: "inline-block",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
