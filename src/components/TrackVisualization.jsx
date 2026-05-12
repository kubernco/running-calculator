// Olympic stadium track: two straights + two semicircular ends, filled via stroke-dashoffset
const TRACK_COLORS = [
  '#D4C5A9', // Oatmeal
  '#FF5A35', // Burning Flame
  '#6B4226', // Truffle Trouble
  '#2979FF', // Blue Fantastic
  '#8E24AA', // purple
  '#00897B', // teal
  '#F57F17', // amber
  '#546E7A', // blue grey
];

// Path: M cx_top,top_y L right_x,top_y A R,R 0 0,1 right_x,bot_y L left_x,bot_y A R,R 0 0,1 left_x,top_y L cx_top,top_y
// Geometry: R=60, CX_L=85, CX_R=315, CY=100, viewBox 400x200
const PATH = 'M 200,40 L 315,40 A 60,60 0 0,1 315,160 L 85,160 A 60,60 0 0,1 85,40 L 200,40';

// Perimeter = 2*(115+115) + 2*π*60 ≈ 460 + 376.99 = 836.99
// Straights: (200→315)=115, (315→85)=230, (85→200)=115 total straight = 460... wait
// Actually: top-right half = 115, right semicircle = π*60 ≈ 188.5, bottom = 230, left semicircle ≈ 188.5, top-left = 115
// Total = 115 + 188.5 + 230 + 188.5 + 115 = 837
const PERIMETER = 837;
const STROKE_WIDTH = 28;

export default function TrackVisualization({ progress, marathonCount, totalMiles }) {
  const fillLength = PERIMETER * Math.min(Math.max(progress, 0), 1);
  const color = TRACK_COLORS[marathonCount % TRACK_COLORS.length];
  const dashOffset = PERIMETER - fillLength;

  return (
    <svg
      viewBox="0 0 400 200"
      style={{ width: '100%', maxWidth: 400, display: 'block' }}
      aria-label={`Track showing ${(progress * 100).toFixed(1)}% of current marathon`}
    >
      {/* Interior fill */}
      <path d={PATH} fill="white" stroke="none" />

      {/* Background (empty) track lane */}
      <path
        d={PATH}
        fill="none"
        stroke="#E0E0E0"
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Progress fill */}
      <path
        d={PATH}
        fill="none"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={PERIMETER}
        strokeDashoffset={dashOffset}
        style={{ transition: 'stroke-dashoffset 0.8s ease-in-out, stroke 0.3s ease' }}
      />

      {/* Center stats */}
      <text
        x="200"
        y="88"
        textAnchor="middle"
        fontSize="32"
        fontWeight="700"
        fontFamily='"Futura", "Century Gothic", sans-serif'
        fill="#1A1A1A"
      >
        {totalMiles.toFixed(1)}
      </text>
      <text
        x="200"
        y="108"
        textAnchor="middle"
        fontSize="13"
        fontFamily='"Inter", sans-serif'
        fill="#6B6B6B"
        letterSpacing="1"
      >
        MILES
      </text>
      <text
        x="200"
        y="128"
        textAnchor="middle"
        fontSize="12"
        fontFamily='"Inter", sans-serif'
        fill="#9E9E9E"
      >
        {marathonCount} {marathonCount === 1 ? 'marathon' : 'marathons'}
      </text>
    </svg>
  );
}
