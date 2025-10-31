// import { ComponentProps } from "react";
// export default function Input(props: ComponentProps<"input">){
//   return <input {...props} className={"input " + (props.className ?? "")} />;
// }
import { ComponentProps } from "react";
export default function Input(props: ComponentProps<"input">){
  const { className, ...rest } = props;
  return (
    <input
      {...rest}
      className={"w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 " + (className ?? "")}
    />
  );
}

