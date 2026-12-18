import React from 'react';
import dadiMascotImage from '../../assets/dadi-mascot.png';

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
  decorative?: boolean;
  title?: string;
  description?: string;
}

/**
 * Samarth Bhandar's chibi Dadi mascot.
 * The same original 2D illustration is intentionally used for every pose
 * to keep her face, hair, glasses and sari consistent across the website.
 */
export const DadiMascot: React.FC<DadiMascotProps> = ({
  pose = 'welcome',
  size = 175,
  className = '',
  decorative = false,
  title = 'Samarth Bhandar granny mascot',
  description = 'A cheerful 2D cartoon Indian grandmother wearing a teal sari with orange borders, round glasses and a flower in her grey hair.',
}) => {
  // Keep the pose prop for compatibility with existing components.
  // All poses currently use the same master character illustration.
  void pose;

  return (
    <img
      src={dadiMascotImage}
      width={size}
      height="auto"
      className={`dadi-mascot-image ${className}`.trim()}
      alt={decorative ? '' : description}
      title={decorative ? undefined : title}
      aria-hidden={decorative ? true : undefined}
      loading="lazy"
      decoding="async"
      style={{ width: size, maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
    />
  );
};
