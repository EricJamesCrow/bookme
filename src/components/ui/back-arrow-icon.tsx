/** @format */

const colorMap: Record<ColorKey, string> = {
  RED: "#E60023",
  PINK: "#FF1493",
  VIOLET: "#7A5AF8",
  BLUE: "#4169E1",
  GREEN: "#32CD32",
};
type ColorKey = "RED" | "PINK" | "VIOLET" | "BLUE" | "GREEN";

interface ArrowIconProps {
  color?: string;
  onClick?: React.MouseEventHandler<SVGSVGElement>;
}

const BackArrowIcon: React.FC<ArrowIconProps> = ({ color = "VIOLET" }) => {
  const colorClass = colorMap[color as ColorKey] || colorMap["VIOLET"];

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
    >
      <path
        d="M9.57031 5.93005L3.50031 12.0001L9.57031 18.0701"
        stroke={colorClass}
        strokeWidth="2"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 12H3.67"
        stroke={colorClass}
        strokeWidth="2"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BackArrowIcon;
