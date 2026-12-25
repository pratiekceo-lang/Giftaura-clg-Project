import React from 'react';

export const PICK_ICONS = {
  cake: (
    <>
      <path d="M4 20.5h16" />
      <path d="M5 20.5v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6" />
      <path d="M5 16.3c1.4 1.1 2.4 1.1 3.5 0s2.5-1.1 3.5 0 2.4 1.1 3.5 0 2.1-1.1 3.5 0" />
      <path d="M12 12.5V9.5" />
      <path d="M12 4.2c.8 1 1.1 1.6 1.1 2.1a1.1 1.1 0 0 1-2.2 0c0-.5.3-1.1 1.1-2.1z" />
    </>
  ),
  balloon: (
    <>
      <ellipse cx="9" cy="8.8" rx="4" ry="5" />
      <path d="M9 13.8l-.9 1.6h1.8z" />
      <path d="M9 15.4c0 2.6 1.6 3.6 3.2 4.6" />
      <ellipse cx="16" cy="8" rx="3.3" ry="4.2" />
      <path d="M16 12.2c0 2.6-1 4-2.2 5.6" />
    </>
  ),
  teddy: (
    <>
      <circle cx="12" cy="9.2" r="4.4" />
      <circle cx="7.7" cy="5.5" r="1.8" />
      <circle cx="16.3" cy="5.5" r="1.8" />
      <ellipse cx="12" cy="10.8" rx="1.6" ry="1.1" />
      <path d="M10.5 8.4h.01M13.5 8.4h.01" />
      <path d="M7.6 20.5c0-3.2 2-5.3 4.4-5.3s4.4 2.1 4.4 5.3z" />
    </>
  ),
  bouquet: (
    <>
      <circle cx="12" cy="5.8" r="2.3" />
      <circle cx="8" cy="8.8" r="2.1" />
      <circle cx="16" cy="8.8" r="2.1" />
      <path d="M6.8 12.4h10.4L12 21z" />
      <path d="M10 16.2h4" />
    </>
  ),
  frame: (
    <>
      <rect x="3.8" y="3.8" width="16.4" height="16.4" rx="2.2" />
      <rect x="7" y="7" width="10" height="10" rx="1" />
      <path d="M12 15c-2.4-1.5-3.1-2.6-3.1-3.6a1.5 1.5 0 0 1 3.1-.5 1.5 1.5 0 0 1 3.1.5c0 1-.7 2.1-3.1 3.6z" />
    </>
  ),
  heartbox: (
    <>
      <path d="M12 20.5C5 15.8 3 12.4 3 9.2A4.4 4.4 0 0 1 12 7.6 4.4 4.4 0 0 1 21 9.2c0 3.2-2 6.6-9 11.3z" />
      <path d="M12 7.6 9.4 4.8M12 7.6l2.6-2.8" />
    </>
  ),
  hamper: (
    <>
      <path d="M4 11h16l-1.6 9.5H5.6z" />
      <path d="M7.5 11c0-5 9-5 9 0" />
      <path d="M12 11v9.5" />
      <path d="M4.8 15.5h14.4" />
    </>
  ),
  ring: (
    <>
      <circle cx="12" cy="15.2" r="5.3" />
      <path d="M9 5.4 10.3 3h3.4L15 5.4 12 8.4z" />
    </>
  ),
  vase: (
    <>
      <path d="M9.2 21h5.6c1-2.1 1.4-4.2.7-6.3H8.5c-.7 2.1-.3 4.2.7 6.3z" />
      <path d="M12 14.7V9.6" />
      <circle cx="12" cy="6.6" r="2.6" />
      <circle cx="7.6" cy="10" r="2" />
      <circle cx="16.4" cy="10" r="2" />
    </>
  ),
  cloche: (
    <>
      <path d="M3 19h18" />
      <path d="M5 19a7 7 0 0 1 14 0" />
      <path d="M12 12V9.6" />
      <circle cx="12" cy="8.4" r="1.2" />
    </>
  ),
  chocbar: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2.2" />
      <path d="M6 9h12M6 15h12M12 3v18" />
    </>
  ),
  plant: (
    <>
      <path d="M7.2 21h9.6l-1.1-7H8.3z" />
      <path d="M12 14c0-4.3-1.2-6.5-5.6-7.5 0 4.2 2.2 6.7 5.6 7.5z" />
      <path d="M12 14c0-4.3 1.2-6.5 5.6-7.5 0 4.2-2.2 6.7-5.6 7.5z" />
      <path d="M12 14V4" />
    </>
  ),
} as const;

export type PickIconKey = keyof typeof PICK_ICONS;

const GENERIC_GIFT_FALLBACK = (
  <>
    <rect x="3.5" y="9" width="17" height="4" rx="1" />
    <path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
    <path d="M12 9v12" />
    <path d="M12 9H8.5a2 2 0 1 1 0-4C11 5 12 9 12 9z" />
    <path d="M12 9h3.5a2 2 0 1 0 0-4C13 5 12 9 12 9z" />
  </>
);

export interface PickIconProps {
  name?: PickIconKey;
  size?: number;
  color?: string;
  className?: string;
}

export const PickIcon: React.FC<PickIconProps> = ({
  name,
  size = 30,
  color = 'currentColor',
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {name && PICK_ICONS[name] ? PICK_ICONS[name] : GENERIC_GIFT_FALLBACK}
  </svg>
);
