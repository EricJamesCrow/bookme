/** @format */

interface Props {
  width: string;
  height: string;
  color: string;
}

const ForwardSquareIcon: React.FC<Props> = ({ width, height, color }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 15 17"
      fill="none"
    >
      <path
        d="M10.3333 11.6711H5.95995C4.44884 11.6711 3.22217 10.4444 3.22217 8.93334C3.22217 7.42222 4.44884 6.19556 5.95995 6.19556H11.9777"
        stroke={color}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.7153 7.57331L12.1109 6.16887L10.7153 4.77332"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ForwardSquareIcon;
