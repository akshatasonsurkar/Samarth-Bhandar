import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

/** Imperfect hand-drawn underline stroke for headings */
export const HandUnderline: React.FC<{ width?: number; className?: string }> = ({
  width = 180,
  className = '',
}) => (
  <svg
    width={width}
    height="12"
    viewBox="0 0 180 12"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M 3 8 Q 48 2, 92 6 T 177 5"
      stroke="#E0533C"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M 18 10 Q 95 6, 166 9"
      stroke="#F7C948"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Small botanical leaf & fruit sprig divider */
export const BotanicalSprig: React.FC<IconProps> = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M 6 26 Q 16 18 26 7" stroke="#68483D" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M 12 20 Q 8 12 16 11 Q 18 18 12 20 Z"
      fill="#929B72"
      stroke="#4A3129"
      strokeWidth="1.4"
    />
    <path
      d="M 18 15 Q 25 14 25 21 Q 18 22 18 15 Z"
      fill="#A4A77A"
      stroke="#4A3129"
      strokeWidth="1.4"
    />
    <circle cx="25" cy="7" r="3" fill="#C96F58" stroke="#4A3129" strokeWidth="1.3" />
  </svg>
);

/** Woven grocery basket with vegetables and pantry jar */
export const GroceryBasketIllustration: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 72 72"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M 22 30 C 22 14, 50 14, 50 30" stroke="#4A3129" strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M 18 30 Q 15 17 26 23 Q 31 15 36 28"
      fill="#929B72"
      stroke="#4A3129"
      strokeWidth="1.7"
    />
    <rect x="35" y="16" width="14" height="17" rx="2.5" fill="#FFF9F0" stroke="#4A3129" strokeWidth="1.8" />
    <rect x="37" y="13" width="10" height="4" rx="1" fill="#C96F58" stroke="#4A3129" strokeWidth="1.5" />
    <circle cx="24" cy="27" r="6" fill="#C96F58" stroke="#4A3129" strokeWidth="1.7" />
    <path
      d="M 10 30 L 62 30 L 55 58 Q 36 62 17 58 Z"
      fill="#C6A66A"
      stroke="#4A3129"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <rect x="8" y="27" width="56" height="6" rx="3" fill="#E8D49A" stroke="#4A3129" strokeWidth="2" />
    <path d="M 15 41 H 57 M 17 50 H 55 M 26 33 L 28 58 M 46 33 L 44 58" stroke="#68483D" strokeWidth="1.4" />
  </svg>
);

/** Stainless steel dabba & masala spice tins */
export const SteelDabbaIllustration: React.FC<IconProps> = ({ size = 56, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Tall steel dabba */}
    <rect x="11" y="20" width="24" height="33" rx="3" fill="#E9E3D8" stroke="#4A3129" strokeWidth="2" />
    <rect x="9" y="15" width="28" height="6" rx="2" fill="#FFF9F0" stroke="#4A3129" strokeWidth="2" />
    <path d="M 19 15 V 11 H 27 V 15" stroke="#4A3129" strokeWidth="1.8" />
    <line x1="11" y1="30" x2="35" y2="30" stroke="#68483D" strokeWidth="1.4" />
    <line x1="11" y1="42" x2="35" y2="42" stroke="#68483D" strokeWidth="1.4" />
    {/* Spice jar beside it */}
    <rect x="39" y="29" width="15" height="24" rx="3" fill="#F0C9A7" stroke="#4A3129" strokeWidth="2" />
    <rect x="38" y="25" width="17" height="5" rx="1.5" fill="#C96F58" stroke="#4A3129" strokeWidth="1.8" />
    <rect x="42" y="36" width="9" height="8" rx="1" fill="#FFF9F0" stroke="#4A3129" strokeWidth="1.2" />
  </svg>
);

/** Cloth/jute neighbourhood bag */
export const ClothBagIllustration: React.FC<IconProps> = ({ size = 56, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M 22 22 C 22 10, 42 10, 42 22" stroke="#4A3129" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="14" y="22" width="36" height="32" rx="4" fill="#F0C9A7" stroke="#4A3129" strokeWidth="2.1" />
    <path d="M 14 31 H 50" stroke="#C96F58" strokeWidth="3" />
    <circle cx="32" cy="42" r="5" fill="#929B72" stroke="#4A3129" strokeWidth="1.5" />
  </svg>
);

/** Grain / dal sack illustration */
export const GrainSackIllustration: React.FC<IconProps> = ({ size = 56, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M 24 14 L 40 14 L 36 22 C 46 26, 50 38, 47 52 Q 32 56 17 52 C 14 38, 18 26, 28 22 Z"
      fill="#E8D49A"
      stroke="#4A3129"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M 26 22 H 38" stroke="#C96F58" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M 26 36 Q 32 31 38 36 Q 32 43 26 36 Z" fill="#929B72" stroke="#4A3129" strokeWidth="1.4" />
  </svg>
);

/** Simple unbranded neighbourhood delivery scooter/bag */
export const DeliveryIllustration: React.FC<IconProps> = ({ size = 64, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 72 72"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <line x1="8" y1="54" x2="64" y2="54" stroke="#68483D" strokeWidth="1.8" strokeDasharray="4 3" />
    <circle cx="20" cy="48" r="7" fill="#FFF9F0" stroke="#4A3129" strokeWidth="2.2" />
    <circle cx="52" cy="48" r="7" fill="#FFF9F0" stroke="#4A3129" strokeWidth="2.2" />
    <path
      d="M 16 44 L 27 44 L 33 34 L 46 34 L 52 44"
      stroke="#66734F"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 44 24 L 47 34" stroke="#4A3129" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 41 24 H 49" stroke="#4A3129" strokeWidth="2.5" strokeLinecap="round" />
    {/* Crate on back */}
    <rect x="12" y="25" width="18" height="15" rx="2.5" fill="#E8D49A" stroke="#4A3129" strokeWidth="2" />
    <line x1="12" y1="32" x2="30" y2="32" stroke="#C96F58" strokeWidth="2" />
  </svg>
);

/** Handwritten price tag badge illustration */
export const PriceTagIllustration: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M 8 18 L 20 8 L 40 8 L 40 34 L 20 34 L 8 24 Z"
      fill="#F0C9A7"
      stroke="#4A3129"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="17" cy="21" r="2.5" fill="#4A3129" />
    <text x="24" y="26" fontSize="14" fontWeight="700" fill="#4A3129">
      ₹
    </text>
  </svg>
);

/** Small potted tulsi plant for About / Store story */
export const TulsiPlantIllustration: React.FC<IconProps> = ({ size = 56, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M 20 36 H 44 L 40 54 H 24 Z" fill="#C96F58" stroke="#4A3129" strokeWidth="2" strokeLinejoin="round" />
    <rect x="18" y="32" width="28" height="5" rx="1.5" fill="#D88952" stroke="#4A3129" strokeWidth="1.8" />
    <path d="M 32 32 V 14" stroke="#4A3129" strokeWidth="2" strokeLinecap="round" />
    <path d="M 32 24 Q 21 20 22 13 Q 30 14 32 24 Z" fill="#929B72" stroke="#4A3129" strokeWidth="1.5" />
    <path d="M 32 22 Q 43 18 42 11 Q 34 12 32 22 Z" fill="#66734F" stroke="#4A3129" strokeWidth="1.5" />
    <circle cx="32" cy="11" r="3" fill="#E8D49A" stroke="#4A3129" strokeWidth="1.3" />
  </svg>
);
