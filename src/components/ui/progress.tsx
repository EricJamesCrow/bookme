/** @format */

"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/utils";

const getPasswordStrengthText = (value: number): string => {
  if (value >= 100) {
    return "Excellent.";
  } else if (value >= 75) {
    return "Good.";
  } else if (value >= 50) {
    return "Fair.";
  } else if (value >= 25) {
    return "Low.";
  } else {
    return "";
  }
};

const getColorClass = (value: number): string => {
  if (value === 100) {
    return "bg-green-500"; // excellent
  } else if (value >= 75) {
    return "bg-blue-500"; // very strong
  } else if (value >= 50) {
    return "bg-orange-500"; // strong
  } else if (value >= 25) {
    return "bg-red-500"; // medium
  } else {
    return "bg-red-500"; // very weak
  }
};

const getColorClassError = (value: number): string => {
  if (value === 100) {
    return "text-green-500"; // excellent
  } else if (value >= 75) {
    return "text-blue-500"; // very strong
  } else if (value >= 50) {
    return "text-orange-500"; // strong
  } else if (value >= 25) {
    return "text-red-500"; // medium
  } else {
    return "text-red-500"; // very weak
  }
};

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => (
  <>
    {value != null && value >= 25 && (
      <p className={`${getColorClassError(value)} transition duration-250`}>
        Password strength: {getPasswordStrengthText(value || 0)}
      </p>
    )}
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={`h-full w-full flex-1 transition-all duration-250 ${getColorClass(value || 0)}`}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  </>
));
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
