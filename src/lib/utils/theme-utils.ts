const primaryColorMap: Record<ColorKey, string> = {
    RED: '#E60023',
    PINK: '#FF1493',
    VIOLET: '#7A5AF8',
    BLUE: '#4169E1',
    GREEN: '#32CD32',
};
const primary50ColorMap: Record<ColorKey, string> = {
    RED: '#fff2f4',
    PINK: '#fff3f9',
    VIOLET: '#F4F3FF',
    BLUE: '#f3f5ff',
    GREEN: '#f3fff3',
};
export type ColorKey = 'RED' | 'PINK' | 'VIOLET' | 'BLUE' | 'GREEN';

function getEventColors(color: ColorKey | undefined): { primaryColor: string, primary50Color: string } {
    const defaultColor: ColorKey = 'VIOLET';
    const resolvedColor = color ? color : defaultColor;

    return {
        primaryColor: primaryColorMap[resolvedColor],
        primary50Color: primary50ColorMap[resolvedColor],
    };
}

export { getEventColors };