import React from 'react';

export type DadiPose =
  | 'welcome'
  | 'basket'
  | 'snack'
  | 'offer'
  | 'packing'
  | 'delivery'
  | 'sign';

interface DadiMascotProps {
  pose?: DadiPose;
  size?: number;
  className?: string;
  monochrome?: boolean;
  /** Set true when the illustration is purely decorative next to equivalent text */
  decorative?: boolean;
  title?: string;
  description?: string;
}

/**
 * Samarth Bhandar's Cartoon Indian Cook Dadi / Aaji Mascot.
 * Comic-strip proportions, thick warm ink outlines, round glasses,
 * big joyful laugh/grin, jasmine-adorned grey bun, cotton saree with
 * tucked pallu, and a cheerful cook's apron with wooden belan/ladle.
 */
export const DadiMascot: React.FC<DadiMascotProps> = ({
  pose = 'welcome',
  size = 175,
  className = '',
  monochrome = false,
  decorative = false,
  title = 'Samarth Bhandar Cartoon Cook Dadi mascot',
  description = 'Happy, funny Indian grandmother in a saree and kitchen apron welcoming shoppers.',
}) => {
  const ink = '#261A15';
  const skin = monochrome ? '#FFFFFF' : '#F3BE96';
  const skinShadow = monochrome ? '#ECE8E1' : '#DF9E72';
  const cheek = monochrome ? '#DDD7CE' : '#F2867C';
  const hair = monochrome ? '#332621' : '#58504D';
  const hairGrey = monochrome ? '#EAE6DF' : '#DFDBD7';
  const saree = monochrome ? '#ECE8E1' : '#3E8850';
  const sareeDark = monochrome ? '#D5CFC5' : '#265E34';
  const sareeBorder = monochrome ? '#261A15' : '#E0533C';
  const goldAccent = monochrome ? '#FFFFFF' : '#F7C948';
  const blouse = monochrome ? '#D5CFC5' : '#BD3B26';
  const apron = monochrome ? '#FFFFFF' : '#FFFDF9';
  const apronPocket = monochrome ? '#F0ECE4' : '#FFF2D6';
  const bindi = monochrome ? '#261A15' : '#C92B1D';
  const wood = monochrome ? '#D5CFC5' : '#C88D4B';
  const steel = monochrome ? '#ECE8E1' : '#DDE3E6';

  const isBustOnly = pose === 'sign';
  const viewBox = isBustOnly ? '0 0 150 150' : '0 0 210 220';
  const titleId = `dadi-title-${pose}-${size}`;
  const descId = `dadi-desc-${pose}-${size}`;

  const renderCartoonHead = (cx: number, cy: number, tiltDeg = 0) => (
    <g transform={`rotate(${tiltDeg} ${cx} ${cy})`}>
      {/* Big fluffy hair bun (jooda) at side-back */}
      <circle cx={cx + 27} cy={cy - 12} r="17" fill={hair} stroke={ink} strokeWidth="2.8" />
      <path
        d={`M ${cx + 18} ${cy - 20} Q ${cx + 28} ${cy - 23} ${cx + 37} ${cy - 11}`}
        fill="none"
        stroke={hairGrey}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + 21} ${cy - 10} Q ${cx + 31} ${cy - 11} ${cx + 35} ${cy - 3}`}
        fill="none"
        stroke={hairGrey}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Jasmine gajra buds tucked on bun */}
      {!monochrome && (
        <g>
          <circle cx={cx + 15} cy={cy - 22} r="3.6" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <circle cx={cx + 22} cy={cy - 26} r="3.8" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <circle cx={cx + 30} cy={cy - 24} r="3.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
          <circle cx={cx + 22} cy={cy - 26} r="1" fill={goldAccent} />
        </g>
      )}

      {/* Chubby ears & cute gold jhumka/studs */}
      <ellipse cx={cx - 26} cy={cy + 3} rx="5.5" ry="7.5" fill={skin} stroke={ink} strokeWidth="2.4" />
      <circle cx={cx - 27} cy={cy + 10} r="3.8" fill={goldAccent} stroke={ink} strokeWidth="1.6" />
      <ellipse cx={cx + 25} cy={cy + 3} rx="5" ry="7" fill={skin} stroke={ink} strokeWidth="2.4" />
      <circle cx={cx + 26} cy={cy + 10} r="3.8" fill={goldAccent} stroke={ink} strokeWidth="1.6" />

      {/* Neck */}
      <path
        d={`M ${cx - 10} ${cy + 20} L ${cx - 10} ${cy + 33} Q ${cx} ${cy + 37} ${cx + 10} ${cy + 33} L ${cx + 10} ${cy + 20}`}
        fill={skinShadow}
        stroke={ink}
        strokeWidth="2.4"
      />

      {/* Round, expressive cartoon face */}
      <path
        d={`M ${cx - 25} ${cy - 6} C ${cx - 28} ${cy + 18}, ${cx - 16} ${cy + 28}, ${cx} ${cy + 28} C ${cx + 16} ${cy + 28}, ${cx + 28} ${cy + 18}, ${cx + 25} ${cy - 6} C ${cx + 24} ${cy - 28}, ${cx - 24} ${cy - 28}, ${cx - 25} ${cy - 6} Z`}
        fill={skin}
        stroke={ink}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Silver-grey parted hair with playful comic curls */}
      <path
        d={`M ${cx - 27} ${cy - 5} C ${cx - 27} ${cy - 33}, ${cx + 27} ${cy - 33}, ${cx + 27} ${cy - 5} C ${cx + 19} ${cy - 18}, ${cx + 7} ${cy - 21}, ${cx} ${cy - 14} C ${cx - 7} ${cy - 21}, ${cx - 19} ${cy - 18}, ${cx - 27} ${cy - 5} Z`}
        fill={hair}
        stroke={ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Grey hair streaks */}
      <path
        d={`M ${cx - 18} ${cy - 22} Q ${cx - 8} ${cy - 25} ${cx - 3} ${cy - 18}`}
        fill="none"
        stroke={hairGrey}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + 4} ${cy - 20} Q ${cx + 13} ${cy - 24} ${cx + 20} ${cy - 15}`}
        fill="none"
        stroke={hairGrey}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Playful curly hair wisp near ear */}
      <path
        d={`M ${cx - 24} ${cy - 5} Q ${cx - 31} ${cy - 2} ${cx - 27} ${cy + 3}`}
        fill="none"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Round cheerful red bindi */}
      <circle cx={cx} cy={cy - 11} r="3" fill={bindi} stroke={ink} strokeWidth="0.9" />

      {/* Expressive arched comic eyebrows */}
      <path
        d={`M ${cx - 17} ${cy - 11} Q ${cx - 11} ${cy - 16} ${cx - 5} ${cy - 11}`}
        fill="none"
        stroke={ink}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + 5} ${cy - 11} Q ${cx + 11} ${cy - 16} ${cx + 17} ${cy - 11}`}
        fill="none"
        stroke={ink}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Cute round granny glasses */}
      <g>
        <circle
          cx={cx - 11}
          cy={cy - 1}
          r="9.2"
          fill="rgba(255,255,255,0.35)"
          stroke={ink}
          strokeWidth="2.1"
        />
        <circle
          cx={cx + 11}
          cy={cy - 1}
          r="9.2"
          fill="rgba(255,255,255,0.35)"
          stroke={ink}
          strokeWidth="2.1"
        />
        <path d={`M ${cx - 2} ${cy - 1} Q ${cx} ${cy - 3} ${cx + 2} ${cy - 1}`} fill="none" stroke={ink} strokeWidth="2.1" />
      </g>

      {/* Big happy cartoon eyes */}
      <ellipse cx={cx - 10.5} cy={cy - 1.5} rx="3.4" ry="4.2" fill={ink} />
      <ellipse cx={cx + 10.5} cy={cy - 1.5} rx="3.4" ry="4.2" fill={ink} />
      <circle cx={cx - 9.4} cy={cy - 3} r="1.4" fill="#FFFFFF" />
      <circle cx={cx + 11.6} cy={cy - 3} r="1.4" fill="#FFFFFF" />

      {/* Rosy round cartoon cheeks */}
      <ellipse cx={cx - 16} cy={cy + 9} rx="5.2" ry="3.2" fill={cheek} opacity="0.65" />
      <ellipse cx={cx + 16} cy={cy + 9} rx="5.2" ry="3.2" fill={cheek} opacity="0.65" />

      {/* Cute round button nose & tiny gold nose stud */}
      <path
        d={`M ${cx - 1} ${cy - 1} Q ${cx + 4} ${cy + 5} ${cx - 1} ${cy + 8}`}
        fill="none"
        stroke={ink}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx={cx - 4.2} cy={cy + 6.5} r="1.6" fill={goldAccent} stroke={ink} strokeWidth="1" />

      {/* Big funny open joyful laugh/grin */}
      <path
        d={`M ${cx - 11} ${cy + 12} Q ${cx} ${cy + 25} ${cx + 11} ${cy + 12} Q ${cx} ${cy + 14.5} ${cx - 11} ${cy + 12} Z`}
        fill={monochrome ? '#261A15' : '#9B2C24'}
        stroke={ink}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Upper cheerful cartoon teeth */}
      <path
        d={`M ${cx - 8} ${cy + 13} Q ${cx} ${cy + 15} ${cx + 8} ${cy + 13} L ${cx + 6.5} ${cy + 16.5} Q ${cx} ${cy + 17.5} ${cx - 6.5} ${cy + 16.5} Z`}
        fill="#FFFFFF"
      />
      {/* Happy tongue */}
      {!monochrome && (
        <ellipse cx={cx} cy={cy + 19} rx="4.5" ry="2.3" fill="#F2867C" />
      )}
    </g>
  );

  if (isBustOnly) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        className={className}
        role={decorative ? 'presentation' : 'img'}
        aria-hidden={decorative ? 'true' : undefined}
        aria-labelledby={decorative ? undefined : `${titleId} ${descId}`}
      >
        {!decorative && (
          <>
            <title id={titleId}>{title}</title>
            <desc id={descId}>{description}</desc>
          </>
        )}
        {/* Cheerful comic medallion */}
        <circle
          cx="75"
          cy="75"
          r="68"
          fill={monochrome ? '#FFFFFF' : '#FFF4E2'}
          stroke={ink}
          strokeWidth="3.2"
        />
        <circle
          cx="75"
          cy="75"
          r="61"
          fill="#FFFFFF"
          stroke={sareeBorder}
          strokeWidth="2"
          strokeDasharray="6 5"
        />

        {/* Blouse + Saree + Apron collar */}
        <path
          d="M 28 128 C 32 98, 52 90, 75 90 C 98 90, 118 98, 122 128 Z"
          fill={blouse}
          stroke={ink}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M 44 93 C 62 103, 86 112, 116 126 L 78 133 C 54 125, 34 114, 29 127 Z"
          fill={saree}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M 44 93 C 62 103, 86 112, 116 126" fill="none" stroke={sareeBorder} strokeWidth="5" strokeLinecap="round" />
        <path d="M 44 96 C 62 106, 84 114, 112 127" fill="none" stroke={goldAccent} strokeWidth="2" strokeLinecap="round" />

        {/* Cute white cook apron straps */}
        <path
          d="M 52 98 L 54 132 L 96 132 L 98 98 Q 75 106 52 98 Z"
          fill={apron}
          stroke={ink}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {renderCartoonHead(75, 58, -3)}
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={Math.round((size * 220) / 210)}
      viewBox={viewBox}
      className={className}
      role={decorative ? 'presentation' : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-labelledby={decorative ? undefined : `${titleId} ${descId}`}
    >
      {!decorative && (
        <>
          <title id={titleId}>{title}</title>
          <desc id={descId}>{description}</desc>
        </>
      )}

      {/* Cartoon ground shadow */}
      <ellipse
        cx="105"
        cy="205"
        rx="56"
        ry="8.5"
        fill={monochrome ? 'rgba(38,26,21,0.14)' : 'rgba(224,83,60,0.16)'}
      />

      {/* Little chappals */}
      <ellipse cx="86" cy="200" rx="11" ry="5" fill={sareeBorder} stroke={ink} strokeWidth="2.2" />
      <ellipse cx="122" cy="200" rx="11" ry="5" fill={sareeBorder} stroke={ink} strokeWidth="2.2" />

      {/* Saree Lower Skirt + Pleats */}
      <path
        d="M 68 120 L 140 120 L 148 195 Q 104 201 60 195 Z"
        fill={saree}
        stroke={ink}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M 94 128 L 91 195 M 104 128 L 104 196 M 114 128 L 117 195"
        fill="none"
        stroke={sareeDark}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Vibrant saree bottom border */}
      <path
        d="M 61 186 Q 104 191 147 186 L 148 195 Q 104 201 60 195 Z"
        fill={sareeBorder}
        stroke={ink}
        strokeWidth="2.2"
      />
      <path d="M 62 188 Q 104 193 146 188" fill="none" stroke={goldAccent} strokeWidth="2" />

      {/* Torso Blouse */}
      <path
        d="M 66 84 C 78 78, 130 78, 142 84 L 138 122 L 70 122 Z"
        fill={blouse}
        stroke={ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Draped Cotton Saree Pallu across shoulder */}
      <path
        d="M 70 83 C 90 88, 114 102, 138 122 L 70 122 C 63 108, 63 92, 70 83 Z"
        fill={saree}
        stroke={ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M 73 84 C 93 91, 115 104, 137 121" fill="none" stroke={sareeBorder} strokeWidth="5.2" strokeLinecap="round" />
      <path d="M 72 87 C 91 94, 112 106, 133 121" fill="none" stroke={goldAccent} strokeWidth="1.9" strokeLinecap="round" />

      {/* Cute Cook's Apron tied over saree (tucked & practical!) */}
      <g id="cook-apron">
        <path
          d="M 80 96 L 128 96 L 135 166 Q 104 171 73 166 Z"
          fill={apron}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Apron neck/shoulder straps */}
        <path d="M 84 96 L 82 82 M 124 96 L 126 82" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        {/* Apron pocket with wooden belan (rolling pin) / ladle peeking out! */}
        <path
          d="M 87 132 H 121 V 150 Q 104 155 87 150 Z"
          fill={apronPocket}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Wooden belan handle sticking cheerfully out of apron pocket */}
        <g transform="translate(109, 117) rotate(18)">
          <rect x="0" y="0" width="7" height="19" rx="3" fill={wood} stroke={ink} strokeWidth="1.8" />
          <rect x="1.5" y="-6" width="4" height="7" rx="2" fill={sareeBorder} stroke={ink} strokeWidth="1.5" />
        </g>
        {/* Tiny red heart / spice-leaf badge on pocket */}
        <circle cx="96" cy="141" r="3.5" fill={sareeBorder} />
      </g>

      {/* Pose-specific expressive cartoon arms & cooking/grocery props */}
      {pose === 'welcome' && (
        <g id="pose-welcome">
          {/* Cheerful open-arm wave + wooden karachi (ladle) */}
          <path d="M 67 90 Q 43 86 35 66" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 67 90 Q 43 86 35 66" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          {/* Raised hand holding wooden ladle */}
          <path d="M 35 66 L 26 43" stroke={wood} strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="24" cy="40" rx="8" ry="5" transform="rotate(-25 24 40)" fill={steel} stroke={ink} strokeWidth="2" />
          <circle cx="35" cy="65" r="6" fill={skin} stroke={ink} strokeWidth="2.2" />

          {/* Right arm cheerful wave */}
          <path d="M 141 90 Q 165 86 173 66" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 141 90 Q 165 86 173 66" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="174" cy="64" r="6" fill={skin} stroke={ink} strokeWidth="2.2" />
        </g>
      )}

      {pose === 'basket' && (
        <g id="pose-basket">
          {/* Left arm */}
          <path d="M 67 90 Q 48 112 66 130" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 67 90 Q 48 112 66 130" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          {/* Right arm */}
          <path d="M 141 90 Q 160 112 142 130" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 141 90 Q 160 112 142 130" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          {/* Overflowing colourful grocery basket */}
          <g transform="translate(64, 118)">
            <path d="M 14 12 Q 10 -8 24 4 Q 30 -8 36 10" fill={saree} stroke={ink} strokeWidth="2" />
            <circle cx="58" cy="7" r="8.5" fill={sareeBorder} stroke={ink} strokeWidth="2" />
            <rect x="34" y="-6" width="16" height="20" rx="3" fill="#FFFDF9" stroke={ink} strokeWidth="2" />
            <rect x="36" y="-10" width="12" height="5" rx="1.5" fill={goldAccent} stroke={ink} strokeWidth="1.6" />
            <path
              d="M 2 12 L 80 12 L 70 43 Q 41 48 12 43 Z"
              fill={wood}
              stroke={ink}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="0" y="8" width="82" height="7" rx="3.5" fill={goldAccent} stroke={ink} strokeWidth="2.2" />
            <line x1="8" y1="24" x2="74" y2="24" stroke={ink} strokeWidth="1.5" />
            <line x1="11" y1="34" x2="71" y2="34" stroke={ink} strokeWidth="1.5" />
          </g>
        </g>
      )}

      {pose === 'snack' && (
        <g id="pose-snack">
          {/* Comic aroma steam curls */}
          <path d="M 90 96 Q 85 88 92 82 M 106 94 Q 112 86 105 79 M 121 96 Q 126 88 120 82" fill="none" stroke={sareeBorder} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 67 90 Q 50 110 68 125" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 67 90 Q 50 110 68 125" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 141 90 Q 158 110 140 125" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 141 90 Q 158 110 140 125" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />

          {/* Steel thali stacked with funny big golden laddoos */}
          <g transform="translate(60, 110)">
            <ellipse cx="44" cy="20" rx="42" ry="11" fill={steel} stroke={ink} strokeWidth="2.4" />
            <ellipse cx="44" cy="18" rx="34" ry="7.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.5" />
            <circle cx="29" cy="12" r="7.2" fill={goldAccent} stroke={ink} strokeWidth="1.9" />
            <circle cx="44" cy="9" r="7.8" fill="#EC862F" stroke={ink} strokeWidth="1.9" />
            <circle cx="59" cy="12" r="7.2" fill={goldAccent} stroke={ink} strokeWidth="1.9" />
            <circle cx="44" cy="-1" r="6.8" fill={goldAccent} stroke={ink} strokeWidth="1.9" />
          </g>
        </g>
      )}

      {pose === 'offer' && (
        <g id="pose-offer">
          {/* Left hand holding a funny wooden belan (rolling pin) */}
          <path d="M 67 90 Q 45 96 42 74" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 67 90 Q 45 96 42 74" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(26, 40) rotate(-18)">
            <rect x="6" y="8" width="11" height="32" rx="4" fill={wood} stroke={ink} strokeWidth="2.2" />
            <rect x="9" y="0" width="5" height="9" rx="2" fill={sareeBorder} stroke={ink} strokeWidth="1.8" />
            <rect x="9" y="39" width="5" height="9" rx="2" fill={sareeBorder} stroke={ink} strokeWidth="1.8" />
          </g>
          <circle cx="42" cy="74" r="6" fill={skin} stroke={ink} strokeWidth="2.2" />

          {/* Right hand pointing excitedly at price tag */}
          <path d="M 141 90 Q 164 82 178 71" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 141 90 Q 164 82 178 71" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(166, 43) rotate(-8)">
            <path d="M 0 8 L 10 0 L 34 0 L 34 24 L 10 24 L 0 16 Z" fill={goldAccent} stroke={ink} strokeWidth="2.2" />
            <circle cx="8" cy="12" r="2.5" fill={ink} />
            <text x="17" y="17" fontSize="14" fontWeight="800" fill={ink}>₹</text>
          </g>
        </g>
      )}

      {pose === 'packing' && (
        <g id="pose-packing">
          <path d="M 67 90 Q 52 110 74 126" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 67 90 Q 52 110 74 126" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 141 90 Q 156 110 134 126" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 141 90 Q 156 110 134 126" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(76, 112)">
            <path d="M 18 10 C 18 -6, 40 -6, 40 10" fill="none" stroke={ink} strokeWidth="2.6" />
            <rect x="4" y="10" width="50" height="50" rx="5" fill={goldAccent} stroke={ink} strokeWidth="2.5" />
            <path d="M 12 28 H 46" stroke={sareeBorder} strokeWidth="3" strokeDasharray="4 3" />
            <circle cx="29" cy="43" r="6" fill={saree} stroke={ink} strokeWidth="1.8" />
          </g>
        </g>
      )}

      {pose === 'delivery' && (
        <g id="pose-delivery">
          {/* Holding steel tiffin dabba + cloth bag */}
          <path d="M 67 90 Q 48 112 56 134" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 67 90 Q 48 112 56 134" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(30, 128)">
            <path d="M 13 5 C 13 -5, 29 -5, 29 5" fill="none" stroke={ink} strokeWidth="2.4" />
            <rect x="2" y="5" width="38" height="40" rx="4" fill={steel} stroke={ink} strokeWidth="2.3" />
            <line x1="2" y1="18" x2="40" y2="18" stroke={ink} strokeWidth="1.8" />
            <line x1="2" y1="31" x2="40" y2="31" stroke={ink} strokeWidth="1.8" />
          </g>
          {/* Cheerful big wave */}
          <path d="M 141 90 Q 168 78 175 56" fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" />
          <path d="M 141 90 Q 168 78 175 56" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="176" cy="53" r="6.5" fill={skin} stroke={ink} strokeWidth="2.3" />
        </g>
      )}

      {/* Colourful glass bangles on sleeves */}
      <g strokeWidth="2.6">
        <line x1="59" y1="98" x2="68" y2="103" stroke={sareeBorder} />
        <line x1="62" y1="95" x2="71" y2="100" stroke={goldAccent} />
        <line x1="140" y1="98" x2="149" y2="103" stroke={sareeBorder} />
        <line x1="137" y1="95" x2="146" y2="100" stroke={goldAccent} />
      </g>

      {/* Big expressive tilted cartoon Dadi head */}
      {renderCartoonHead(104, 54, pose === 'offer' ? 4 : -4)}
    </svg>
  );
};
