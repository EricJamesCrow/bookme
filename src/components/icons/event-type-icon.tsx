interface Props {
    color: string;
}

const EventTypeIcon: React.FC<Props> = ({ color }) => {
    return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M9.99316 11.6667H10.9998C13.0132 11.6667 14.6665 10.02 14.6665 8.00004C14.6665 5.98671 13.0198 4.33337 10.9998 4.33337H9.99316" stroke={color} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M5.99967 4.33337H4.99967C2.97967 4.33337 1.33301 5.98004 1.33301 8.00004C1.33301 10.0134 2.97967 11.6667 4.99967 11.6667H5.99967" stroke={color} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M5.33301 8H10.6663" stroke={color} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    );
}

export default EventTypeIcon;