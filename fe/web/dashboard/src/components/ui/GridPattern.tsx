import { SVGProps } from "react";

interface GridProps extends SVGProps<SVGSVGElement> {
  cellSize?: number;
  patternOffset?: [number, number];
}

export function Grid({
  cellSize = 60,
  patternOffset = [0, 0],
  className,
  ...props
}: GridProps) {
  return (
    <svg className={className} width="100%" height="100%" {...props}>
      <defs>
        <pattern
          id="grid-pattern"
          width={cellSize}
          height={cellSize}
          patternUnits="userSpaceOnUse"
          x={patternOffset[0]}
          y={patternOffset[1]}
        >
          <path
            d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid-pattern)" />
    </svg>
  );
}

interface DotsPatternProps extends SVGProps<SVGSVGElement> {
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  cx?: number;
  cy?: number;
  cr?: number;
  patternOffset?: [number, number];
}

export function DotsPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  className,
  patternOffset = [0, 0],
  ...props
}: DotsPatternProps) {
  return (
    <svg className={className} width="100%" height="100%" {...props}>
      <defs>
        <pattern
          id="dots-pattern"
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          x={x + patternOffset[0]}
          y={y + patternOffset[1]}
        >
          <circle cx={cx} cy={cy} r={cr} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots-pattern)" />
    </svg>
  );
}
