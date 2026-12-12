import React from "react";
import { MouthShapeName } from "./MasterLipSync";

interface MasterMouthProps {
  shape: MouthShapeName;
  cx?: number;
  cy?: number;
  scaleX?: number;
}

const INK = "#1A151B";
const SHADOW = "#C48058";
const INNER = "#59222A";
const TONGUE = "#CC6E72";
const TEETH = "#F9EDE6";

/**
 * Calibrated for the 864x1152 painted anime hero character (scene-01-shot-01.png)
 * and renders all 10 viseme mouth shapes cleanly at 1:1 raster coordinates.
 */
export const MasterMouth: React.FC<MasterMouthProps> = ({
  shape,
  cx = 432,
  cy = 356,
  scaleX = 1,
}) => {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scaleX}, 1) translate(${-cx}, ${-cy})`}>
      {shape === "resting" && (
        <g>
          <path
            d={`M ${cx - 15} ${cy} Q ${cx} ${cy + 2.5} ${cx + 15} ${cy}`}
            fill="none"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 6} ${cy + 8} Q ${cx} ${cy + 9.5} ${cx + 6} ${cy + 8}`}
            fill="none"
            stroke={SHADOW}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      )}

      {shape === "closed" && (
        <g>
          <path
            d={`M ${cx - 16} ${cy + 0.5} L ${cx + 16} ${cy + 0.5}`}
            fill="none"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 5} ${cy + 8} Q ${cx} ${cy + 9.5} ${cx + 5} ${cy + 8}`}
            fill="none"
            stroke={SHADOW}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {shape === "mbp_closed" && (
        <g>
          <path
            d={`M ${cx - 18} ${cy + 1} Q ${cx} ${cy + 2.8} ${cx + 18} ${cy + 1}`}
            fill="none"
            stroke={INK}
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <path d={`M ${cx - 19} ${cy - 1} L ${cx - 17} ${cy + 3}`} stroke={INK} strokeWidth="2.0" strokeLinecap="round" />
          <path d={`M ${cx + 19} ${cy - 1} L ${cx + 17} ${cy + 3}`} stroke={INK} strokeWidth="2.0" strokeLinecap="round" />
        </g>
      )}

      {shape === "smile" && (
        <g>
          <path
            d={`M ${cx - 22} ${cy - 2} Q ${cx} ${cy + 2} ${cx + 22} ${cy - 2} Q ${cx + 17} ${cy + 12} ${cx} ${cy + 13} Q ${cx - 17} ${cy + 12} ${cx - 22} ${cy - 2} Z`}
            fill={TEETH}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 6} ${cy + 18} Q ${cx} ${cy + 19.5} ${cx + 6} ${cy + 18}`}
            fill="none"
            stroke={SHADOW}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      )}

      {shape === "teeth_visible" && (
        <g>
          <path
            d={`M ${cx - 19} ${cy - 2} Q ${cx} ${cy - 4} ${cx + 19} ${cy - 2} Q ${cx + 15} ${cy + 8} ${cx} ${cy + 9} Q ${cx - 15} ${cy + 8} ${cx - 19} ${cy - 2} Z`}
            fill={TEETH}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 5} ${cy + 14} Q ${cx} ${cy + 15.5} ${cx + 5} ${cy + 14}`}
            fill="none"
            stroke={SHADOW}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {shape === "slightly_open" && (
        <g>
          <path
            d={`M ${cx - 16} ${cy - 2} Q ${cx} ${cy - 4} ${cx + 16} ${cy - 2} Q ${cx + 14} ${cy + 10} ${cx} ${cy + 11} Q ${cx - 14} ${cy + 10} ${cx - 16} ${cy - 2} Z`}
            fill={INNER}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 12} ${cy - 1.5} Q ${cx} ${cy - 3} ${cx + 12} ${cy - 1.5} L ${cx + 11} ${cy + 2.5} L ${cx - 11} ${cy + 2.5} Z`}
            fill={TEETH}
          />
          <ellipse cx={cx} cy={cy + 7.5} rx={7.5} ry={2.6} fill={TONGUE} />
        </g>
      )}

      {shape === "fully_open" && (
        <g>
          <path
            d={`M ${cx - 19} ${cy - 4} Q ${cx} ${cy - 6} ${cx + 19} ${cy - 4} Q ${cx + 18} ${cy + 15} ${cx} ${cy + 16.5} Q ${cx - 18} ${cy + 15} ${cx - 19} ${cy - 4} Z`}
            fill={INNER}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 15} ${cy - 3.5} Q ${cx} ${cy - 5} ${cx + 15} ${cy - 3.5} L ${cx + 13} ${cy + 2} L ${cx - 13} ${cy + 2} Z`}
            fill={TEETH}
          />
          <ellipse cx={cx} cy={cy + 11} rx={11} ry={4.2} fill={TONGUE} />
          <path
            d={`M ${cx - 6} ${cy + 21} Q ${cx} ${cy + 22.5} ${cx + 6} ${cy + 21}`}
            fill="none"
            stroke={SHADOW}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      )}

      {shape === "wide_vowel" && (
        <g>
          <path
            d={`M ${cx - 22} ${cy - 4} Q ${cx} ${cy - 6} ${cx + 22} ${cy - 4} Q ${cx + 20} ${cy + 16} ${cx} ${cy + 18} Q ${cx - 20} ${cy + 16} ${cx - 22} ${cy - 4} Z`}
            fill={INNER}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 18} ${cy - 3.5} Q ${cx} ${cy - 5} ${cx + 18} ${cy - 3.5} L ${cx + 16} ${cy + 2.5} L ${cx - 16} ${cy + 2.5} Z`}
            fill={TEETH}
          />
          <ellipse cx={cx} cy={cy + 12} rx={13} ry={4.6} fill={TONGUE} />
        </g>
      )}

      {shape === "small_o" && (
        <g>
          <ellipse cx={cx} cy={cy + 3.5} rx={8.5} ry={10} fill={INNER} stroke={INK} strokeWidth="2.8" />
          <ellipse cx={cx} cy={cy + 8.5} rx={4.5} ry={2.6} fill={TONGUE} />
          <path
            d={`M ${cx - 4} ${cy + 17} Q ${cx} ${cy + 18.5} ${cx + 4} ${cy + 17}`}
            fill="none"
            stroke={SHADOW}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {shape === "fv_bite" && (
        <g>
          <path
            d={`M ${cx - 16} ${cy - 1} Q ${cx} ${cy - 2} ${cx + 16} ${cy - 1} L ${cx + 14} ${cy + 4.5} Q ${cx} ${cy + 5.5} ${cx - 14} ${cy + 4.5} Z`}
            fill={TEETH}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d={`M ${cx - 14} ${cy + 6.5} Q ${cx} ${cy + 9} ${cx + 14} ${cy + 6.5}`}
            fill="none"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};
