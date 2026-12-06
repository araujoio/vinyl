import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-screen flex-col overflow-y-auto bg-background text-foreground transition-colors duration-200">
      {children}
    </div>
  );
}
