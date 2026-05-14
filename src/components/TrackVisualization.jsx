const OATMEAL = '#D4C5A9';
const MARATHON_COLORS = [
  '#FF5A35', // Burning Flame
  '#6B4226', // Truffle Trouble
  '#2979FF', // Blue Fantastic
];

const PATH = 'M 200,40 L 315,40 A 60,60 0 0,1 315,160 L 85,160 A 60,60 0 0,1 85,40 L 200,40';
const PERIMETER = 837;
const STROKE_WIDTH = 28;

function trackColors(marathonCount) {
  if (marathonCount === 0) {
    return { trail: OATMEAL, fill: MARATHON_COLORS[0] };
  }
  return {
    trail: MARATHON_COLORS[(marathonCount - 1) % 3],
    fill: MARATHON_COLORS[marathonCount % 3],
  };
}

export default function TrackVisualization({ progress, marathonCount, totalMiles }) {
  const fillLength = PERIMETER * Math.min(Math.max(progress, 0), 1);
  const dashOffset = PERIMETER - fillLength;
  const { trail, fill } = trackColors(marathonCount);

  return (
    <svg
      viewBox="0 0 400 200"
      style={{ width: '100%', maxWidth: 400, display: 'block' }}
      aria-label={`Track showing ${(progress * 100).toFixed(1)}% of current marathon`}
    >
      <path d={PATH} fill="#EEE9DF" stroke="none" />

      {/* Trail: color of the most recently completed marathon (or oatmeal for first) */}
      <path
        d={PATH}
        fill="none"
        stroke={trail}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Fill: color of the current marathon in progress */}
      <path
        d={PATH}
        fill="none"
        stroke={fill}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={PERIMETER}
        strokeDashoffset={dashOffset}
        style={{ transition: 'stroke-dashoffset 0.8s ease-in-out, stroke 0.3s ease' }}
      />

      <text
        x="200"
        y="88"
        textAnchor="middle"
        fontSize="32"
        fontWeight="700"
        fontFamily='"Futura", "Century Gothic", sans-serif'
        fill="#1B2632"
      >
        {totalMiles.toFixed(1)}
      </text>
      <text
        x="200"
        y="108"
        textAnchor="middle"
        fontSize="13"
        fontFamily='"Inter", sans-serif'
        fill="#1B2632"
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
        fill="#1B2632"
      >
        {marathonCount} {marathonCount === 1 ? 'marathon' : 'marathons'}
      </text>
    </svg>
  );
}
