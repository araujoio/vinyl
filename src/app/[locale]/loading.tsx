import { Bricolage_Grotesque } from "next/font/google";

const logoFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["800"],
});

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <span
        className={`${logoFont.className} select-none text-[38px] leading-none font-extrabold tracking-[-0.065em] text-neutral-300 dark:text-neutral-700 animate-pulse [animation-duration:1500ms]`}
      >
        vinyl
      </span>
    </div>
  );
}
