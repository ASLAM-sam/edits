import React from "react";
import { VisemeCode } from "./lipsync";

interface MouthShapesProps {
  viseme: VisemeCode;
  smileAmount?: number; // -0.5 (serious) to +1.0 (warm smile)
  cx?: number;
  cy?: number;
}

const INK = "#140F17";
const TONGUE = "#D46A72";
const INNER_DARK = "#5C1E28";
const TEETH = "#FFFDF9";

export const MouthShapes: React.FC<MouthShapesProps> = ({
  viseme,
  smileAmount = 0.2,
  cx = 250,
  cy = 244,
}) => {
  const s = smileAmount * 4;

  switch (viseme) {
    // X: Rest / Silence (natural closed mouth matching expression)
    case "X":
      return (
        <g>
          <path
            d={`M ${cx - 17} ${cy - s * 0.4} Q ${cx} ${cy + 2.5 + s} ${cx + 17} ${cy - s * 0.4}`}
            fill="none"
            stroke={INK}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 6} ${cy + 8 + s * 0.2} Q ${cx} ${cy + 10 + s * 0.2} ${cx + 6} ${cy + 8 + s * 0.2}`}
            fill="none"
            stroke="#B67247"
            strokeWidth="2.0"
            strokeLinecap="round"
          />
        </g>
      );

    // A: M, B, P pressed lips
    case "A":
      return (
        <g>
          <path
            d={`M ${cx - 19} ${cy + 1} Q ${cx} ${cy + 2.5} ${cx + 19} ${cy + 1}`}
            fill="none"
            stroke={INK}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 7} ${cy + 8} Q ${cx} ${cy + 9.5} ${cx + 7} ${cy + 8}`}
            fill="none"
            stroke="#B67247"
            strokeWidth="2.0"
            strokeLinecap="round"
          />
        </g>
      );

    // B: Consonants / EE (narrow wide opening showing upper teeth)
    case "B":
      return (
        <g>
          <path
            d={`M ${cx - 18} ${cy - 2} Q ${cx} ${cy - 4} ${cx + 18} ${cy - 2} Q ${cx + 14} ${cy + 7 + s * 0.3} ${cx} ${cy + 8 + s * 0.3} Q ${cx - 14} ${cy + 7 + s * 0.3} ${cx - 18} ${cy - 2} Z`}
            fill={INNER_DARK}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 15} ${cy - 1.5} Q ${cx} ${cy - 3} ${cx + 15} ${cy - 1.5} L ${cx + 13} ${cy + 2.2} L ${cx - 13} ${cy + 2.2} Z`}
            fill={TEETH}
          />
        </g>
      );

    // C: EH / AE (medium open mouth with teeth & tongue)
    case "C":
      return (
        <g>
          <path
            d={`M ${cx - 20} ${cy - 3} Q ${cx} ${cy - 6} ${cx + 20} ${cy - 3} Q ${cx + 17} ${cy + 13 + s * 0.4} ${cx} ${cy + 14 + s * 0.4} Q ${cx - 17} ${cy + 13 + s * 0.4} ${cx - 20} ${cy - 3} Z`}
            fill={INNER_DARK}
            stroke={INK}
            strokeWidth="3.0"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 16} ${cy - 2.5} Q ${cx} ${cy - 4.5} ${cx + 16} ${cy - 2.5} L ${cx + 14} ${cy + 2.5} L ${cx - 14} ${cy + 2.5} Z`}
            fill={TEETH}
          />
          <path
            d={`M ${cx - 12} ${cy + 10} Q ${cx} ${cy + 4} ${cx + 12} ${cy + 10} Q ${cx} ${cy + 14} ${cx - 12} ${cy + 10} Z`}
            fill={TONGUE}
          />
        </g>
      );

    // D: AA wide open vowel ("bhai", "kamana", "rahega")
    case "D":
      return (
        <g>
          <path
            d={`M ${cx - 21} ${cy - 4} Q ${cx} ${cy - 7} ${cx + 21} ${cy - 4} Q ${cx + 20} ${cy + 20} ${cx} ${cy + 22} Q ${cx - 20} ${cy + 20} ${cx - 21} ${cy - 4} Z`}
            fill={INNER_DARK}
            stroke={INK}
            strokeWidth="3.1"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 17} ${cy - 3.5} Q ${cx} ${cy - 5.5} ${cx + 17} ${cy - 3.5} L ${cx + 15} ${cy + 2.5} L ${cx - 15} ${cy + 2.5} Z`}
            fill={TEETH}
          />
          <path
            d={`M ${cx - 13} ${cy + 14} Q ${cx} ${cy + 7} ${cx + 13} ${cy + 14} Q ${cx} ${cy + 21} ${cx - 13} ${cy + 14} Z`}
            fill={TONGUE}
          />
        </g>
      );

    // E: AO / ER rounded mid-open
    case "E":
      return (
        <g>
          <ellipse
            cx={cx}
            cy={cy + 5}
            rx={14}
            ry={11}
            fill={INNER_DARK}
            stroke={INK}
            strokeWidth="3.0"
          />
          <path
            d={`M ${cx - 10} ${cy - 2} Q ${cx} ${cy - 4} ${cx + 10} ${cy - 2} L ${cx + 9} ${cy + 1.5} L ${cx - 9} ${cy + 1.5} Z`}
            fill={TEETH}
          />
          <ellipse cx={cx} cy={cy + 11} rx={9} ry={4} fill={TONGUE} />
        </g>
      );

    // F: UW / OW / OO puckered rounded O-shape
    case "F":
      return (
        <g>
          <ellipse
            cx={cx}
            cy={cy + 4}
            rx={8.5}
            ry={9.5}
            fill={INNER_DARK}
            stroke={INK}
            strokeWidth="3.0"
          />
          <ellipse cx={cx} cy={cy + 9} rx={5} ry={3} fill={TONGUE} />
        </g>
      );

    // G: F / V upper teeth lightly on lower lip
    case "G":
      return (
        <g>
          <path
            d={`M ${cx - 17} ${cy - 1} Q ${cx} ${cy - 3} ${cx + 17} ${cy - 1} L ${cx + 15} ${cy + 4.5} Q ${cx} ${cy + 6} ${cx - 15} ${cy + 4.5} Z`}
            fill={TEETH}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 15} ${cy + 5} Q ${cx} ${cy + 8} ${cx + 15} ${cy + 5}`}
            fill="none"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      );

    // H: L / tongue-up wide consonant
    case "H":
      return (
        <g>
          <path
            d={`M ${cx - 18} ${cy - 3} Q ${cx} ${cy - 5} ${cx + 18} ${cy - 3} Q ${cx + 15} ${cy + 14} ${cx} ${cy + 15} Q ${cx - 15} ${cy + 14} ${cx - 18} ${cy - 3} Z`}
            fill={INNER_DARK}
            stroke={INK}
            strokeWidth="3.0"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 14} ${cy - 2.5} Q ${cx} ${cy - 4} ${cx + 14} ${cy - 2.5} L ${cx + 12} ${cy + 2} L ${cx - 12} ${cy + 2} Z`}
            fill={TEETH}
          />
          <path
            d={`M ${cx - 9} ${cy + 12} Q ${cx} ${cy + 1} ${cx + 9} ${cy + 12} Z`}
            fill={TONGUE}
          />
        </g>
      );
  }
};
