import React from 'react';

export function NavHomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 10.6L12 3.5L20.5 10.6V19.2C20.5 20.1941 19.6941 21 18.7 21H14.5V15.5C14.5 14.3954 13.6046 13.5 12.5 13.5H11.5C10.3954 13.5 9.5 14.3954 9.5 15.5V21H5.3C4.30589 21 3.5 20.1941 3.5 19.2V10.6Z"
        fill={active ? 'url(#homeGradActive)' : 'url(#homeGrad)'}
      />
      <path
        d="M12 2.75L2.5 10.65C2.08 11 2.02 11.63 2.37 12.05C2.72 12.47 3.35 12.53 3.77 12.18L12 5.33L20.23 12.18C20.65 12.53 21.28 12.47 21.63 12.05C21.98 11.63 21.92 11 21.5 10.65L12 2.75Z"
        fill="#F46B3F"
      />
      <defs>
        <linearGradient id="homeGradActive" x1="12" y1="3.5" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFD86B" />
          <stop offset="1" stopColor="#EE9B2E" />
        </linearGradient>
        <linearGradient id="homeGrad" x1="12" y1="3.5" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5C45A" />
          <stop offset="1" stopColor="#C97D28" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function NavDiamondIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6.2 4.5H17.8L21.5 9.5L12 20.5L2.5 9.5L6.2 4.5Z" fill="url(#gemBody)" />
      <path d="M6.2 4.5H17.8L15.4 9.5H8.6L6.2 4.5Z" fill="#A5EAFF" />
      <path d="M8.6 9.5H15.4L12 20.5L8.6 9.5Z" fill="#46B8F6" />
      <path d="M2.5 9.5H8.6L12 20.5L2.5 9.5Z" fill="#2A8BE0" />
      <path d="M15.4 9.5H21.5L12 20.5L15.4 9.5Z" fill="#2372C2" />
      <defs>
        <linearGradient id="gemBody" x1="12" y1="4.5" x2="12" y2="20.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8CE2FF" />
          <stop offset="1" stopColor="#2176D2" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function NavRouletteIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#1D1820" stroke="#F4B740" strokeWidth="1.6" />
      <path d="M12 2.8A9.2 9.2 0 0 1 20 7.4L12 12V2.8Z" fill="#E53935" />
      <path d="M20 16.6A9.2 9.2 0 0 1 12 21.2V12L20 16.6Z" fill="#E53935" />
      <path d="M4 16.6A9.2 9.2 0 0 1 4 7.4L12 12L4 16.6Z" fill="#E53935" />
      <path d="M12 2.8A9.2 9.2 0 0 0 4 7.4L12 12V2.8Z" fill="#F8C846" />
      <path d="M20 7.4A9.2 9.2 0 0 1 20 16.6L12 12L20 7.4Z" fill="#F8C846" />
      <path d="M4 16.6A9.2 9.2 0 0 0 12 21.2V12L4 16.6Z" fill="#F8C846" />
      <circle cx="12" cy="12" r="2.7" fill="#FFF3D1" stroke="#D93829" strokeWidth="1.2" />
    </svg>
  );
}

export function NavInfoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7.5C2.8 9.2 2.5 11.7 3.6 13.8C4.4 15.2 5.7 16.1 7 16.4" stroke="#E59E3A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 7.5C21.2 9.2 21.5 11.7 20.4 13.8C19.6 15.2 18.3 16.1 17 16.4" stroke="#E59E3A" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="12" r="6.8" fill="url(#infoRed)" stroke="#F6C158" strokeWidth="1.4" />
      <rect x="11.1" y="10.4" width="1.8" height="5.2" rx="0.9" fill="#FFF8E7" />
      <circle cx="12" cy="8.1" r="1" fill="#FFF8E7" />
      <defs>
        <linearGradient id="infoRed" x1="12" y1="5" x2="12" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EF4444" />
          <stop offset="1" stopColor="#991B1B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function PlumCoinIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="url(#coinGold)" />
      <circle cx="12" cy="12" r="8.2" stroke="#FFF1B8" strokeOpacity="0.55" strokeWidth="1.2" />
      <path
        d="M12 6.8L13.5 10.1L17.1 10.5L14.4 12.9L15.2 16.5L12 14.6L8.8 16.5L9.6 12.9L6.9 10.5L10.5 10.1L12 6.8Z"
        fill="#FFF8DD"
      />
      <defs>
        <linearGradient id="coinGold" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE17D" />
          <stop offset="0.55" stopColor="#F5B83D" />
          <stop offset="1" stopColor="#C97F13" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function StarIcon({ size = 14, muted = false }: { size?: number; muted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.4L14.95 8.38L21.55 9.34L16.77 14L17.9 20.57L12 17.46L6.1 20.57L7.23 14L2.45 9.34L9.05 8.38L12 2.4Z"
        fill={muted ? '#6E6D75' : '#FFC43A'}
      />
    </svg>
  );
}

export function TagTileIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.2 5.4C4.2 4.3 5.1 3.4 6.2 3.4H11.6C12.2 3.4 12.8 3.65 13.2 4.1L20.1 11C20.9 11.8 20.9 13.1 20.1 13.9L13.9 20.1C13.1 20.9 11.8 20.9 11 20.1L4.1 13.2C3.65 12.8 3.4 12.2 3.4 11.6V6.2C3.4 5.75 3.75 5.4 4.2 5.4Z"
        fill="currentColor"
      />
      <circle cx="8.2" cy="8.2" r="1.5" fill="#181226" />
      <path d="M10.5 14.2L14.2 10.5M12.8 16.5L16.5 12.8" stroke="#181226" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function StickerSmileIcon({ size = 24, darkSmile = false }: { size?: number; darkSmile?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 3.5H17.5C19.16 3.5 20.5 4.84 20.5 6.5V14.2C20.5 14.95 20.2 15.67 19.67 16.2L16.2 19.67C15.67 20.2 14.95 20.5 14.2 20.5H6.5C4.84 20.5 3.5 19.16 3.5 17.5V6.5C3.5 4.84 4.84 3.5 6.5 3.5Z"
        fill="currentColor"
      />
      <path
        d="M14.5 20.4V16.2C14.5 15.26 15.26 14.5 16.2 14.5H20.4L14.5 20.4Z"
        fill={darkSmile ? '#9F6A14' : '#084F37'}
        fillOpacity="0.45"
      />
      <circle cx="9.2" cy="10.2" r="1.1" fill={darkSmile ? '#241806' : '#0C241B'} />
      <circle cx="14.8" cy="10.2" r="1.1" fill={darkSmile ? '#241806' : '#0C241B'} />
      <path
        d="M8.7 13.6C9.5 15.1 10.65 15.75 12 15.75C13.35 15.75 14.5 15.1 15.3 13.6"
        stroke={darkSmile ? '#241806' : '#0C241B'}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WheelLineIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.4 10.4M13.6 13.6L18 18M18 6L13.6 10.4M10.4 13.6L6 18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
