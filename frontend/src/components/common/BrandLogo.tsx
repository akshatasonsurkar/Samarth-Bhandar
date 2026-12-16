import React from 'react';
import { DadiMascot } from '../mascot/DadiMascot';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked' | 'compact' | 'monochrome';
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'horizontal',
  subtitle = 'Neighbourhood Grocery & Homemade',
}) => {
  const isMono = variant === 'monochrome';

  if (variant === 'compact') {
    return (
      <span className="brand-logo brand-logo--compact">
        <DadiMascot pose="sign" size={40} decorative />
        <span className="brand-logo__text">
          <span className="brand-logo__name">Samarth Bhandar</span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={`brand-logo brand-logo--${variant}`}
      style={{
        display: 'inline-flex',
        flexDirection: variant === 'stacked' ? 'column' : 'row',
        alignItems: 'center',
        gap: variant === 'stacked' ? '0.45rem' : '0.7rem',
        textAlign: variant === 'stacked' ? 'center' : 'left',
      }}
    >
      <DadiMascot
        pose="sign"
        size={variant === 'stacked' ? 68 : 48}
        monochrome={isMono}
        decorative
      />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontWeight: 700,
            fontSize: variant === 'stacked' ? '1.35rem' : '1.18rem',
            color: isMono ? '#2B1F1B' : 'var(--cocoa-ink)',
            letterSpacing: '-0.01em',
          }}
        >
          Samarth Bhandar
        </span>
        <span
          style={{
            fontSize: '0.74rem',
            fontWeight: 500,
            color: isMono ? '#4A3129' : 'var(--cocoa-muted)',
          }}
        >
          {subtitle}
        </span>
      </span>
    </span>
  );
};
