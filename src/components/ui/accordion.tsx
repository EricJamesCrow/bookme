/**
 * eslint-disable react/display-name
 *
 * @format
 */

import React, { ReactNode } from "react";
import * as Accordion from "@radix-ui/react-accordion";

type AccordionType = {
  children?: ReactNode;
  className?: string;
  value?: string;
};

export const AccordionItem = React.forwardRef(
  ({ children, className, ...props }: AccordionType, forwardedRef) => (
    <Accordion.Item
      className={`!px-3 mt-px overflow-hidden first:mt-0 rounded-[8px] bg-[#F2F4F7] focus-within:relative focus-within:z-10 my-3 ${className}`}
      {...props}
      // @ts-ignore
      ref={forwardedRef}
    >
      {children}
    </Accordion.Item>
  ),
);

export const AccordionTrigger = React.forwardRef(
  ({ children, className, ...props }: AccordionType, forwardedRef) => (
    <Accordion.Header className="flex">
      <Accordion.Trigger
        className={`group cursor-pointer flex h-[42px] flex-1 items-center justify-between text-[13px] leading-none outline-none ${className}`}
        {...props}
        // @ts-ignore
        ref={forwardedRef}
      >
        {children}
        {/* <ChevronDownIcon
          className="text-violet10 ease-[cubic-bezier(0.87,_0,_0.13,_1)] transition-transform duration-300 group-data-[state=open]:rotate-180"
          aria-hidden
        /> */}
      </Accordion.Trigger>
    </Accordion.Header>
  ),
);

export const AccordionContent = React.forwardRef(
  ({ children, className, ...props }: AccordionType, forwardedRef) => (
    <Accordion.Content
      className={`data-[state=open]:animate-slideDown data-[state=closed]:animate-slideUp overflow-hidden text-[13px] ${className}`}
      {...props}
      // @ts-ignore
      ref={forwardedRef}
    >
      <div className="py-2 !px-0 pb-4">{children}</div>
    </Accordion.Content>
  ),
);

// const AccordionDemo = () => (
//   <Accordion.Root
//     className="w-full rounded-md"
//     type="single"
//     defaultValue="item-1"
//     collapsible
//   >
//     <AccordionItem className="" value="item-1">
//       <AccordionTrigger className="">
//         <p className="font-extrabold">Buffer time</p>
//         <p className="text-[#7A5AF8]">None</p>
//       </AccordionTrigger>
//       <AccordionContent>
//         Yes. It adheres to the WAI-ARIA design pattern.
//       </AccordionContent>
//     </AccordionItem>

//     <AccordionItem value="item-2">
//       <AccordionTrigger>Is it unstyled?</AccordionTrigger>
//       <AccordionContent>
//         Yes. It's unstyled by default, giving you freedom over the look and
//         feel.
//       </AccordionContent>
//     </AccordionItem>

//     <AccordionItem value="item-3">
//       <AccordionTrigger>Can it be animated?</AccordionTrigger>
//       <AccordionContent>
//         Yes! You can animate the Accordion with CSS or JavaScript.
//       </AccordionContent>
//     </AccordionItem>
//   </Accordion.Root>
// );

// export default AccordionDemo;
