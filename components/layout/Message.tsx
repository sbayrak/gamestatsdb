import Link from "next/link";
import { ReactNode } from "react";

/** A full-page notice with a way back, for missing pages and failures. */
export function Message({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
      <p className="text-muted-foreground">{children}</p>
      <Link
        href="/"
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        Back to overview
      </Link>
    </div>
  );
}
