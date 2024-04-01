/** @format */

interface Props {
  color: string;
}

const Workflows: React.FC<Props> = ({ color }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M11.3066 4.11328C12.64 5.03995 13.56 6.51328 13.7466 8.21328L11.3066 4.11328Z"
        fill={color}
      />
      <path
        d="M11.3066 4.11328C12.64 5.03995 13.56 6.51328 13.7466 8.21328"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.32715 8.24673C2.50048 6.5534 3.40715 5.08006 4.72715 4.14673L2.32715 8.24673Z"
        fill={color}
      />
      <path
        d="M2.32715 8.24673C2.50048 6.5534 3.40715 5.08006 4.72715 4.14673"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.45996 13.96C6.23329 14.3533 7.11329 14.5733 8.03996 14.5733C8.9333 14.5733 9.77329 14.3733 10.5266 14.0066"
        fill={color}
      />
      <path
        d="M5.45996 13.96C6.23329 14.3533 7.11329 14.5733 8.03996 14.5733C8.93329 14.5733 9.77329 14.3733 10.5266 14.0066"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.03986 5.1333C9.06343 5.1333 9.89319 4.30354 9.89319 3.27997C9.89319 2.2564 9.06343 1.42664 8.03986 1.42664C7.01629 1.42664 6.18652 2.2564 6.18652 3.27997C6.18652 4.30354 7.01629 5.1333 8.03986 5.1333Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.21954 13.2799C4.24311 13.2799 5.07288 12.4501 5.07288 11.4266C5.07288 10.403 4.24311 9.57324 3.21954 9.57324C2.19598 9.57324 1.36621 10.403 1.36621 11.4266C1.36621 12.4501 2.19598 13.2799 3.21954 13.2799Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.7801 13.2799C13.8037 13.2799 14.6334 12.4501 14.6334 11.4266C14.6334 10.403 13.8037 9.57324 12.7801 9.57324C11.7565 9.57324 10.9268 10.403 10.9268 11.4266C10.9268 12.4501 11.7565 13.2799 12.7801 13.2799Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Workflows;
