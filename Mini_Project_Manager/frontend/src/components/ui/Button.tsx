// import { ComponentProps } from "react";
// import clsx from "clsx";

// type Props = ComponentProps<"button"> & { variant?: "primary"|"ghost"|"danger" };
// export default function Button({ className, variant="primary", ...rest }: Props){
//   return (
//     <button
//       className={clsx(
//         variant==="primary" && "btn-primary px-4 py-2",
//         variant==="ghost"   && "btn-ghost px-3 py-2",
//         variant==="danger"  && "btn-danger px-3.5 py-2",
//         className
//       )}
//       {...rest}
//     />
//   );
// }
import { ComponentProps } from "react";
import clsx from "clsx";

type Props = ComponentProps<"button"> & { variant?: "primary"|"ghost"|"danger" };
export default function Button({ className, variant="primary", ...rest }: Props){
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus:outline-none focus:ring-2 disabled:opacity-50 disabled:pointer-events-none",
        variant==="primary" && "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-400",
        variant==="ghost"   && "bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-300",
        variant==="danger"  && "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-400",
        className
      )}
      {...rest}
    />
  );
}

