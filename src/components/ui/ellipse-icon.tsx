/** @format */

const colorMap: Record<ColorKey, string> = {
  RED: "text-[#E60023]",
  PINK: "text-[#FF1493]",
  VIOLET: "text-[#7A5AF8]",
  BLUE: "text-[#4169E1]",
  GREEN: "text-[#32CD32]",
};
type ColorKey = "RED" | "PINK" | "VIOLET" | "BLUE" | "GREEN";

interface EllipseIconProps {
  color?: string;
}

const EllipseIcon: React.FC<EllipseIconProps> = ({ color = "VIOLET" }) => {
  const colorClass = colorMap[color as ColorKey] || colorMap["VIOLET"];

  return (
    <svg
      className={`w-6 h-6 ${colorClass} fill-current`}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="12" />
    </svg>
  );
};

export default EllipseIcon;
