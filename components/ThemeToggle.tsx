import React from 'react';
import { ThemeMode } from '../hooks/useTheme';

interface Props {
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  className?: string;
}

const ICONS: Record<ThemeMode, React.ReactNode> = {
  system: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 3A6.75 6.75 0 1016.5 9.75h4.5A9 9 0 117.5 2.25m4 9h9m-4-4l4 4-4 4" />
    </svg>
  ),
  light: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v2.5m0 13V21m9-9h-2.5M5.5 12H3m14.364 6.364l-1.768-1.768M8.404 8.404L6.636 6.636m10.728 0l-1.768 1.768M8.404 15.596l-1.768 1.768M12 16a4 4 0 100-8 4 4 0 000 8z" />
    </svg>
  ),
  dark: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 118.646 3.646a7 7 0 1011.708 11.708z" />
    </svg>
  ),
};

const OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: 'system', label: 'Auto' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export const ThemeToggle: React.FC<Props> = ({ mode, onModeChange, className = '' }) => {
  return (
    <div className={`theme-toggle inline-flex ${className}`} role="group" aria-label="Color theme mode">
      <span className="theme-toggle-label">Theme</span>
      {OPTIONS.map(option => (
        <button
          key={option.id}
          type="button"
          onClick={() => onModeChange(option.id)}
          className={`theme-toggle-btn ${mode === option.id ? 'is-active' : ''}`}
          aria-label={`Switch to ${option.label} mode`}
          title={option.label}
        >
          {ICONS[option.id]}
        </button>
      ))}
    </div>
  );
};
