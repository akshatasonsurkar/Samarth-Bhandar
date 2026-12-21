import React from 'react';
import samarthLogo from '../../assets/samarth-bhandar-logo.webp';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked' | 'compact' | 'monochrome';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'horizontal' }) => {
  const size = variant === 'compact' ? '34px' : '42px';

  return (
    <span
      className="brand-logo"
      style={{
        display: 'inline-flex',
        flexDirection: variant === 'stacked' ? 'column' : 'row',
        alignItems: 'center',
        gap: variant === 'stacked' ? '6px' : '10px',
        color: 'var(--on-surface)',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          aspectRatio: '1 / 1',
          borderRadius: '8px',
          overflow: 'hidden',
          background: '#FFFFFF',
          border: '1px solid var(--outline-variant)',
          flexShrink: 0,
        }}
      >
        <img
          src={samarthLogo}
          alt="Samarth Bhandar logo"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
          }}
        />
      </span>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 600,
          fontSize: variant === 'compact' ? '18px' : '22px',
          lineHeight: 1.2,
          letterSpacing: '-0.15px',
          whiteSpace: 'nowrap',
        }}
      >
        Samarth Bhandar
      </span>
    </span>
  );
};
