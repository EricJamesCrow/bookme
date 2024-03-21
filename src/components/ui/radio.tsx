import React, { forwardRef } from "react";
import { InputProps } from "./input";

const Radio = forwardRef<HTMLInputElement, InputProps & { label?: string }>(
  ({ label, id, ...props }, ref) => {
    return (
      <label
        className="relative leading-[170%] flex items-center p-3 text-xs rounded-full cursor-pointer gap-3 -left-2 -mr-4 whitespace-nowrap"
        htmlFor={id}
      >
        <input
          type="radio"
          className="before:content[''] peer relative h-4 w-4 min-h-4 min-w-4 cursor-pointer appearance-none rounded-full border checked:border-4 border-blue-gray-200 text-[#2C67F6] transition-all before:absolute before:top-2/4 before:left-2/4 before:block before:h-7 before:w-7 before:-translate-y-2/4 before:-translate-x-2/4 before:rounded-full before:bg-blue-gray-500 before:opacity-0 before:transition-opacity checked:border-[#2C67F6] checked:before:bg-[#2C67F6] hover:before:opacity-10"
          ref={ref}
          {...props}
          id={id}
        />
        {label}
      </label>
    );
  }
);

Radio.displayName = "Radio";

export default Radio;
