import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Minimalist ExamPhotoKit SVG Logo: camera/crop frame with an emerald checkmark badge.
 * Matches the inline data-URI favicon in index.html identically.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#0F172A" />
      <path
        d="M9 13V10.5C9 9.67 9.67 9 10.5 9H13M23 9H25.5C26.33 9 27 9.67 27 10.5V13M13 27H10.5C9.67 27 9 26.33 9 25.5V23"
        stroke="#FFFFFF"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="16.5" r="3.5" stroke="#E2E8F0" strokeWidth="2" />
      <path
        d="M13.5 23.5C14.3 21.7 16 20.75 18 20.75C19.2 20.75 20.25 21.1 21.05 21.75"
        stroke="#E2E8F0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="25.5" cy="25.5" r="7.5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
      <path
        d="M22.7 25.5L24.6 27.4L28.5 23.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
