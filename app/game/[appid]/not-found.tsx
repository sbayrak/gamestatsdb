import Link from "next/link";

export default function GameNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold text-foreground">Game not found</h1>
      <p className="text-muted-foreground">
        Steam doesn&apos;t have a public store page for this app id. It may be
        unreleased, delisted, or not a game.
      </p>
      <Link
        href="/"
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        Back to overview
      </Link>
    </div>
  );
}
