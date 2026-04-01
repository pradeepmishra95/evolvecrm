import React from "react";

export default function PageShell({ children }: { children: React.ReactNode }) {
  return <div className="p-6">{children}</div>;
}
