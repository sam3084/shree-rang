import { useState } from 'react';
import { MenuItem, SvgArtType } from '../data/menu';

interface DishVisualProps {
  item: MenuItem;
}

function SvgPlateArt({ type }: { type: SvgArtType }) {
  const isSweet =
    type === 'jam-slice' ||
    type === 'jam-slice-toast' ||
    type === 'nutella-slice' ||
    type === 'bread-butter' ||
    type === 'bread-butter-toast';

  const isGrill =
    type === 'mini-veg-grill' ||
    type === 'masala-grill' ||
    type === 'mini-masala-grill';
  const isToast =
    type === 'veg-toast' ||
    type === 'masala-tandoori' ||
    type === 'bread-butter-toast' ||
    type === 'jam-slice-toast';

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F4F1EA]">
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`plate-${type}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EDEAE2" />
          </radialGradient>
        </defs>

        {/* Stoneware plate */}
        <ellipse
          cx="160"
          cy="128"
          rx="102"
          ry="74"
          fill={`url(#plate-${type})`}
          stroke="#DCD7CB"
          strokeWidth="2"
        />
        <ellipse
          cx="160"
          cy="128"
          rx="84"
          ry="58"
          fill="none"
          stroke="#E7E3D9"
          strokeWidth="1.2"
        />

        {isSweet ? (
          <g transform="translate(88, 72)">
            {/* Crust & Slice */}
            <path
              d="M18 18 C18 8, 30 4, 72 4 C114 4, 126 8, 126 18 L120 96 C120 102, 114 106, 108 106 L36 106 C30 106, 24 102, 24 96 Z"
              fill={isToast ? '#C68B45' : '#E3B978'}
              stroke="#8A5A28"
              strokeWidth="2.5"
            />
            <path
              d="M26 22 C26 15, 36 12, 72 12 C108 12, 118 15, 118 22 L113 92 C113 96, 109 98, 104 98 L40 98 C35 98, 31 96, 31 92 Z"
              fill={isToast ? '#E6C284' : '#FAF3E3'}
            />
            {/* Spread */}
            {type === 'nutella-slice' && (
              <path
                d="M36 28 Q72 18 108 28 Q112 58 104 86 Q72 94 38 86 Q32 58 36 28 Z"
                fill="#5A3320"
              />
            )}
            {(type === 'jam-slice' || type === 'jam-slice-toast') && (
              <path
                d="M38 28 Q72 20 106 28 Q110 58 102 86 Q72 92 40 86 Q34 58 38 28 Z"
                fill="#B8323A"
                opacity="0.88"
              />
            )}
            {(type === 'bread-butter' || type === 'bread-butter-toast') && (
              <rect
                x="44"
                y="34"
                width="56"
                height="46"
                rx="8"
                fill="#F3D36B"
                opacity="0.9"
              />
            )}
            {/* Diagonal cut line */}
            <line
              x1="28"
              y1="94"
              x2="116"
              y2="20"
              stroke="#B68B52"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.6"
            />
          </g>
        ) : (
          <g transform="translate(76, 70)">
            {/* Diagonal stacked sandwich */}
            <polygon
              points="18,86 146,86 122,22 18,86"
              fill={isGrill ? '#C8843B' : isToast ? '#D79A4F' : '#E7C88D'}
              stroke="#7F4F21"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Inner bread & filling layers */}
            <polygon
              points="24,80 140,80 119,28"
              fill="#FBF6EA"
            />
            {/* Chutney layer */}
            <path
              d="M36 74 L134 74"
              stroke="#2C6E49"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Spiced potato / paneer layer */}
            <path
              d="M44 65 L130 65"
              stroke="#D99B26"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Veggie / tomato layer */}
            <path
              d="M54 56 L126 56"
              stroke="#C93B2B"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Grill stripes */}
            {isGrill && (
              <g stroke="#7A4419" strokeWidth="2.5" opacity="0.65">
                <line x1="56" y1="68" x2="72" y2="52" />
                <line x1="74" y1="68" x2="90" y2="52" />
                <line x1="92" y1="68" x2="108" y2="52" />
                <line x1="110" y1="68" x2="124" y2="54" />
              </g>
            )}
            {/* Chutney bowl */}
            <circle
              cx="148"
              cy="92"
              r="18"
              fill="#EFECE4"
              stroke="#CFC9BA"
              strokeWidth="1.5"
            />
            <circle cx="148" cy="92" r="13" fill="#2C6E49" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function DishVisual({ item }: DishVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.image && !imgFailed) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE4]">
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F1EA]">
      <SvgPlateArt type={item.svgArt || 'veg-sandwich'} />
    </div>
  );
}
