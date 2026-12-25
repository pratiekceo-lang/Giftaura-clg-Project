import React from 'react';

export interface DiyaIconProps {
  size?: number;
  className?: string;
}

export const DiyaIcon: React.FC<DiyaIconProps> = ({
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <g className="diya-flame">
      <path
        className="diya-flame-fill"
        d="M12 2.6c1.9 2.2 2.8 3.8 2.8 5.3a2.8 2.8 0 0 1-5.6 0c0-1.5.9-3.1 2.8-5.3z"
      />
    </g>
    <path d="M2.8 13.2c0 3.7 4 6.2 9.2 6.2s9.2-2.5 9.2-6.2H2.8z" />
    <path d="M9.3 21.2h5.4" />
    <path d="M4.6 5.2v2.6M3.3 6.5h2.6" />
    <path d="M19.4 4.2v2.6M18.1 5.5h2.6" />
  </svg>
);
