/** @format */

interface Props {
  width: string;
  height: string;
  color: string;
}

const LinkIcon: React.FC<Props> = ({ width, height, color }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 17 17"
      fill="none"
    >
      <path
        d="M9.4844 7.79333C10.9844 9.29334 10.9844 11.72 9.4844 13.2133C7.9844 14.7067 5.55773 14.7133 4.0644 13.2133C2.57106 11.7133 2.5644 9.28667 4.0644 7.79333"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.83797 9.44004C6.27797 7.88004 6.27797 5.34671 7.83797 3.78005C9.39797 2.21338 11.9313 2.22005 13.498 3.78005C15.0646 5.34005 15.058 7.87338 13.498 9.44004"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default LinkIcon;
