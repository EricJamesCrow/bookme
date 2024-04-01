/** @format */

import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse bg-gray-calendar-100 rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
