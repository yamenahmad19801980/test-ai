
import React from 'react';

export const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 16.5V9.75m0 0l-3.75 3.75M12 9.75l3.75 3.75M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 17.25a.75.75 0 01-1.06-1.06l12-12a.75.75 0 011.06 0l4.5 4.5a.75.75 0 010 1.06l-12 12a.75.75 0 01-1.06 0l-4.5-4.5zM19.5 6.75l-3.75-3.75"
    />
  </svg>
);
