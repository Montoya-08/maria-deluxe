import type { WardrobeItem } from '../../types';

export default function WardrobeThumb({ item }: { item: WardrobeItem }) {
  const { color, secondary, category, variant } = item;
  return (
    <svg viewBox="0 0 100 100" className="wardrobe-thumb" aria-hidden="true">
      <defs>
        <linearGradient id={`thumb-${item.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor={secondary} />
        </linearGradient>
      </defs>
      {category === 'dress' ? (
        <g>
          <path d="M34 16 L44 24 H56 L66 16 L71 42 L64 44 L62 48 L67 88 H33 L38 48 L36 44 L29 42Z" fill={`url(#thumb-${item.id})`} />
          <path d="M35 22 C42 30 58 30 65 22" stroke={secondary} strokeWidth="2" fill="none" opacity="0.8" />
          <path d="M42 50 C38 62 35 76 34 86" stroke="#FFFFFF55" strokeWidth="1.5" fill="none" />
        </g>
      ) : null}
      {category === 'top' ? (
        <g>
          <path d="M31 26 L42 30 C47 36 53 36 58 30 L69 26 L73 46 L68 47 L70 80 H30 L32 47 L27 46Z" fill={`url(#thumb-${item.id})`} />
          <path d="M40 31 C46 44 54 44 60 31" stroke={secondary} strokeWidth="2" fill="none" />
        </g>
      ) : null}
      {category === 'skirt' ? (
        <g>
          <path d="M34 28 H66 L80 84 H20Z" fill={`url(#thumb-${item.id})`} />
          <path d="M34 28 H66" stroke={secondary} strokeWidth="4" />
          <path d="M40 36 L29 82 M50 36 L50 82 M60 36 L71 82" stroke={secondary} strokeWidth="1.2" opacity="0.65" />
        </g>
      ) : null}
      {category === 'shoes' ? (
        <g>
          <path d="M18 66 C30 62 37 58 43 49 L58 49 C58 60 66 68 80 74 C84 82 78 87 68 86 L20 82 C14 78 13 71 18 66Z" fill={`url(#thumb-${item.id})`} />
          <path d="M44 50 L56 50" stroke={secondary} strokeWidth="2" />
          <path d="M30 83 L30 90 M48 84 L48 91" stroke={secondary} strokeWidth="2.5" />
        </g>
      ) : null}
      {category === 'necklace' ? (
        <g fill="none">
          <path d="M22 28 C32 58 68 58 78 28" stroke={secondary} strokeWidth="1.5" />
          <path d="M22 28 C32 58 68 58 78 28" stroke={color} strokeWidth="2.4" strokeDasharray="4 3" />
          <path d="M50 54 L60 68 L50 84 L40 68Z" fill={color} stroke={secondary} strokeWidth="1.5" />
          <path d="M50 58 L56 68 L50 77 L44 68Z" fill="#FFFFFF55" stroke="none" />
        </g>
      ) : null}
      {category === 'earrings' ? (
        <g>
          <circle cx="34" cy="34" r="4" fill={secondary} />
          <circle cx="66" cy="34" r="4" fill={secondary} />
          <path d="M34 40 L26 59 L34 74 L42 59Z" fill={color} stroke={secondary} strokeWidth="1" />
          <path d="M66 40 L58 59 L66 74 L74 59Z" fill={color} stroke={secondary} strokeWidth="1" />
        </g>
      ) : null}
      {category === 'bag' ? (
        <g>
          <rect x="22" y="44" width="56" height="40" rx="8" fill={`url(#thumb-${item.id})`} />
          <path d="M36 45 C36 26 64 26 64 45" stroke={secondary} strokeWidth="4" fill="none" />
          <rect x="44" y="58" width="12" height="9" rx="2" fill={secondary} />
          <path d="M22 52 H78" stroke={secondary} strokeWidth="1.5" opacity="0.7" />
        </g>
      ) : null}
      {category === 'crown' ? (
        <g>
          {variant === 'veil' ? (
            <>
              <path d="M30 28 C20 50 20 80 30 94 H70 C80 80 80 50 70 28Z" fill={color} opacity="0.5" />
              <path d="M28 38 C38 26 62 26 72 38" stroke={secondary} strokeWidth="3" fill="none" />
            </>
          ) : variant === 'floral' ? (
            <>
              {[26, 36, 46, 56, 66, 76].map((x, index) => (
                <g key={x}>
                  <circle cx={x} cy={index % 2 ? 38 : 31} r="7" fill={color} />
                  <circle cx={x} cy={index % 2 ? 38 : 31} r="3" fill={secondary} />
                </g>
              ))}
            </>
          ) : (
            <>
              <path d="M20 68 L27 28 L40 47 L50 20 L60 47 L73 28 L80 68Z" fill={color} stroke={secondary} strokeWidth="2" />
              <path d="M20 70 C36 78 64 78 80 70 L78 80 C62 87 38 87 22 80Z" fill={secondary} />
              <circle cx="50" cy="20" r="3.5" fill="#FFFFFF" />
            </>
          )}
        </g>
      ) : null}
    </svg>
  );
}
