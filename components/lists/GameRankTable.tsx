import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import { Panel, PanelTitle } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import { gameDetailsPath } from "@/shared/utils";

const FALLBACK_IMAGE = "/no-image.svg";

const MEDALS: Record<number, string> = {
  1: "bg-gold text-black shadow-[0_0_12px_var(--gold)]",
  2: "bg-silver text-black",
  3: "bg-bronze text-black",
};

export interface GameRankRow {
  appid: number;
  name: string;
  image?: string;
  /** Badge on the art; leave out for unranked lists. */
  rank?: number;
  /** Small line under the name (price, reviews, …). */
  meta?: ReactNode;
  /** One node per extra column, in column order. */
  cells: ReactNode[];
}

export interface GameRankColumn {
  label: string;
  /** Width class for the column, e.g. "w-[5.5rem]". */
  width: string;
  /** Hide on phones, where only the main columns fit. */
  desktopOnly?: boolean;
}

interface GameRankTableProps {
  id: string;
  title: string;
  columns: GameRankColumn[];
  rows: GameRankRow[];
}

/** Ranked game list in the same table style as the home page panels. */
export function GameRankTable({ id, title, columns, rows }: GameRankTableProps) {
  return (
    <Panel id={id}>
      <table className="w-full table-fixed border-collapse text-[0.9375rem]">
        <colgroup>
          <col className="w-[72px] sm:w-[118px]" />
          <col />
          {columns.map((column) => (
            <col
              key={column.label}
              className={cn(
                column.width,
                column.desktopOnly && "hidden sm:table-column",
              )}
            />
          ))}
        </colgroup>
        <thead>
          <tr className="align-bottom">
            <th colSpan={2} className="pb-3 text-left font-normal">
              <PanelTitle id={`${id}-heading`} title={title} />
            </th>
            {columns.map((column) => (
              <th
                key={column.label}
                className={cn(
                  "pb-3.5 pl-2 text-right text-sm font-semibold text-foreground",
                  column.desktopOnly && "hidden sm:table-cell",
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const href = gameDetailsPath(row.appid, row.name);
            return (
              <tr
                key={row.appid}
                className="rise-in border-t border-border/70 transition-colors hover:bg-foreground/[0.04]"
                style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
              >
                <td className="py-2.5">
                  <Link
                    href={href}
                    prefetch={false}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block aspect-[460/215] w-[72px] overflow-hidden rounded-md bg-muted sm:w-[107px]"
                  >
                    <Image
                      src={row.image || FALLBACK_IMAGE}
                      alt=""
                      fill
                      sizes="107px"
                      className="object-cover"
                    />
                    {row.rank !== undefined && (
                      <span
                        className={cn(
                          "num absolute top-1 left-1 flex h-5 min-w-5 items-center justify-center rounded px-1 text-[0.6875rem] font-bold",
                          MEDALS[row.rank] ?? "bg-black/70 text-white",
                        )}
                      >
                        {row.rank}
                      </span>
                    )}
                  </Link>
                </td>
                <td className="py-2.5 pr-2 pl-3">
                  <Link
                    href={href}
                    prefetch={false}
                    className="block truncate font-medium text-foreground transition-colors hover:text-primary focus-visible:text-primary"
                  >
                    {row.rank !== undefined && (
                      <span className="sr-only">#{row.rank} </span>
                    )}
                    {row.name}
                  </Link>
                  {row.meta && (
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      {row.meta}
                    </div>
                  )}
                </td>
                {row.cells.map((cell, cellIndex) => (
                  <td
                    key={columns[cellIndex]?.label ?? cellIndex}
                    className={cn(
                      "num py-2.5 pl-2 text-right",
                      columns[cellIndex]?.desktopOnly && "hidden sm:table-cell",
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </Panel>
  );
}
