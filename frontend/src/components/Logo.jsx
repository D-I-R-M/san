import React, { useId } from "react";

// BloodCare mark: a blood drop in the brand crimson with a heartbeat line through it
// (blood + care). Same artwork as public/favicon.svg.
export default function LogoMark({ size = 40, title = "BloodCare" }) {
  const gradId = `logo-grad-${useId().replace(/:/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      style={{ flexShrink: 0, display: "block" }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E5384B" />
          <stop offset="1" stopColor="#9E1220" />
        </linearGradient>
      </defs>
      <path
        d="M24 3.5C24 3.5 8.5 20 8.5 30.5a15.5 15.5 0 0 0 31 0C39.5 20 24 3.5 24 3.5Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M15.5 24C16 20.8 18.2 17.6 20.6 15"
        fill="none"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <polyline
        points="13.5,31 19.5,31 22.5,24 26.5,38 29.5,31 34.5,31"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
