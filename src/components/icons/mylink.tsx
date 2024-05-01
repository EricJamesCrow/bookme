/** @format */

import React from "react";

// @ts-ignore
const mylink = ({ color }) => {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9.99316 11.6666H10.9998C13.0132 11.6666 14.6665 10.0199 14.6665 7.99992C14.6665 5.98659 13.0198 4.33325 10.9998 4.33325H9.99316"
        stroke={color}
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M6.00016 4.33325H5.00016C2.98016 4.33325 1.3335 5.97992 1.3335 7.99992C1.3335 10.0133 2.98016 11.6666 5.00016 11.6666H6.00016"
        stroke={color}
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M5.3335 8H10.6668"
        stroke={color}
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
};

export default mylink;
