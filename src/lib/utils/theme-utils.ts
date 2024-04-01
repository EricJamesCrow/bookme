/** @format */

const primaryColorMap: Record<ColorKey, string> = {
  RED: "#E60023",
  PINK: "#FF1493",
  VIOLET: "#7A5AF8",
  BLUE: "#4169E1",
  GREEN: "#32CD32",
};
const primary50ColorMap: Record<ColorKey, string> = {
  RED: "#fff2f4",
  PINK: "#fff3f9",
  VIOLET: "#F4F3FF",
  BLUE: "#f3f5ff",
  GREEN: "#f3fff3",
};
const primary100ColorMap: Record<ColorKey, string> = {
  RED: "#FFD6D9", // Very light pinkish-red
  PINK: "#FFE6F2", // Very light pink
  VIOLET: "#EBE9FE", // Lighter than primary50
  BLUE: "#D6E6FF", // Very light blue
  GREEN: "#D6FFD6", // Very light green
};
const primary200ColorMap: Record<ColorKey, string> = {
  RED: "#F88388",
  PINK: "#FF88B4",
  VIOLET: "#A883FF",
  BLUE: "#88A8F4",
  GREEN: "#88F488",
};
export type ColorKey = "RED" | "PINK" | "VIOLET" | "BLUE" | "GREEN";

function getEventColors(color: ColorKey | undefined): {
  primaryColor: string;
  primary50Color: string;
  primary100Color: string;
  primary200Color: string;
} {
  const defaultColor: ColorKey = "VIOLET";
  const resolvedColor = color ? color : defaultColor;

  return {
    primaryColor: primaryColorMap[resolvedColor],
    primary50Color: primary50ColorMap[resolvedColor],
    primary100Color: primary100ColorMap[resolvedColor],
    primary200Color: primary200ColorMap[resolvedColor],
  };
}

export default function applyThemeColors(
  eventColor: ColorKey | undefined,
): () => void {
  const { primaryColor, primary50Color, primary100Color, primary200Color } =
    getEventColors(eventColor);

  document.documentElement.style.setProperty("--theme-primary", primaryColor);
  document.documentElement.style.setProperty(
    "--theme-primary-50",
    primary50Color,
  );
  document.documentElement.style.setProperty(
    "--theme-primary-100",
    primary100Color,
  );
  document.documentElement.style.setProperty(
    "--theme-primary-200",
    primary200Color,
  );

  return () => {
    const {
      primaryColor: defaultPrimary,
      primary50Color: defaultPrimary50,
      primary100Color: defaultPrimary100,
      primary200Color: defaultPrimary200,
    } = getEventColors("VIOLET");
    document.documentElement.style.setProperty(
      "--theme-primary",
      defaultPrimary,
    );
    document.documentElement.style.setProperty(
      "--theme-primary-50",
      defaultPrimary50,
    );
    document.documentElement.style.setProperty(
      "--theme-primary-100",
      defaultPrimary100,
    );
    document.documentElement.style.setProperty(
      "--theme-primary-200",
      defaultPrimary200,
    );
  };
}
