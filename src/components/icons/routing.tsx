/** @format */

interface Props {
  color: string;
}

const Routing: React.FC<Props> = ({ color }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M1.37971 3.06667C1.91304 0.760003 5.38638 0.760003 5.91305 3.06667C6.22638 4.42 5.36638 5.56667 4.61971 6.28C4.07304 6.8 3.21304 6.79334 2.66638 6.28C1.92638 5.56667 1.06638 4.42 1.37971 3.06667Z"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M10.0467 11.0667C10.58 8.76 14.0733 8.76 14.6067 11.0667C14.92 12.42 14.06 13.5667 13.3067 14.28C12.76 14.8 11.8933 14.7933 11.3467 14.28C10.5933 13.5667 9.73333 12.42 10.0467 11.0667Z"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M8.00013 3.33325H9.78679C11.0201 3.33325 11.5935 4.85992 10.6668 5.67325L5.34013 10.3333C4.41346 11.1399 4.98679 12.6666 6.21346 12.6666H8.00013"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.65748 3.66659H3.66518"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.3245 11.6666H12.3322"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Routing;
