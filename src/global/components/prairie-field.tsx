import { PRAIRIE_FIELD, PRAIRIE_VIEWBOX, prairieStrokes } from "@/global/lib/prairie-field";

const STROKES = prairieStrokes();

/**
 * The Prairie background: thick, faint, blurred curves over the page colors, with a pool of light
 * where the content sits (the `::after` in theme-prairie.css). Always in the
 * page and hidden by every other theme, so switching themes in Settings
 * stays a pure CSS change.
 */
export function PrairieField() {
  const { width, height } = PRAIRIE_VIEWBOX;

  return (
    <div className="prairie-field absolute inset-0">
      {/* Larger than the page, so the blur's soft edge stays off screen. */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute -inset-[8%] size-[116%]"
      >
        <g fill="none" strokeLinecap="round" transform={`rotate(${PRAIRIE_FIELD.angle} ${width / 2} ${height / 2})`}>
          {STROKES.map((s) => (
            <path
              key={s.d}
              d={s.d}
              strokeWidth={s.width}
              style={{ stroke: `color-mix(in srgb, var(--field-tone) ${s.tone}%, transparent)` }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
