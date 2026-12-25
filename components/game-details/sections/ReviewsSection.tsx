import { ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { getReviewHistogram, getReviews } from "../api";
import { ReviewHistoryChart, ReviewPoint } from "../charts/ReviewHistoryChart";
import { StoreItem } from "../types";
import {
  formatCompact,
  formatDate,
  formatNumber,
  formatPlaytime,
  plainText,
  positivePercent,
  rollupPositivePercent,
} from "../utils";
import { scoreTone } from "./KeyStats";
import { EmptyState, Section } from "./Section";

function ScoreBlock({
  label,
  percent,
  detail,
}: {
  label: string;
  percent: number | undefined;
  detail: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "num text-3xl font-semibold",
          percent !== undefined ? scoreTone(percent) : "text-foreground",
        )}
      >
        {percent !== undefined ? `${percent}%` : "–"}
      </p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

/** Review history chart, score summary, press quotes and helpful reviews. */
export async function ReviewsSection({ item }: { item: StoreItem }) {
  const [histogram, reviews] = await Promise.all([
    getReviewHistogram(item.id),
    getReviews(item.id),
  ]);
  const summary = item.reviews?.summary_filtered;
  const recent = histogram?.recent ?? [];
  const recentPercent = positivePercent(recent);
  const recentTotal = recent.reduce(
    (sum, r) => sum + r.recommendations_up + r.recommendations_down,
    0,
  );
  const points: ReviewPoint[] = (histogram?.rollups ?? []).map((r) => ({
    date: r.date,
    up: r.recommendations_up,
    down: r.recommendations_down,
    percent: rollupPositivePercent(r) ?? null,
  }));
  const press = item.extra_details?.press_review?.slice(0, 2) ?? [];
  const lifetimeUp = summary
    ? Math.round((summary.review_count * summary.percent_positive) / 100)
    : 0;

  return (
    <Section
      id="reviews"
      title="Reviews"
      aside={summary && `${formatNumber(summary.review_count)} reviews, all languages`}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <figure className="min-w-0">
          {points.length > 1 ? (
            <>
              <ReviewHistoryChart data={points} />
              <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded bg-primary" aria-hidden="true" />
                  % positive per month
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-positive/50" aria-hidden="true" />
                  Positive
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-negative/70" aria-hidden="true" />
                  Negative
                </span>
              </figcaption>
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                  Show as table
                </summary>
                <div className="mt-2 max-h-64 overflow-y-auto rounded-md border border-border/60">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-panel-header text-muted-foreground">
                      <tr>
                        <th className="px-3 py-1.5 font-medium">Month</th>
                        <th className="px-3 py-1.5 text-right font-medium">Positive</th>
                        <th className="px-3 py-1.5 text-right font-medium">Negative</th>
                        <th className="px-3 py-1.5 text-right font-medium">% positive</th>
                      </tr>
                    </thead>
                    <tbody className="num">
                      {points.map((p) => (
                        <tr key={p.date} className="border-t border-border/50">
                          <td className="px-3 py-1">{formatDate(p.date)?.replace(/^\d+ /, "")}</td>
                          <td className="px-3 py-1 text-right">{formatNumber(p.up)}</td>
                          <td className="px-3 py-1 text-right">{formatNumber(p.down)}</td>
                          <td className="px-3 py-1 text-right">{p.percent ?? "–"}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          ) : (
            <EmptyState>Not enough reviews for a history chart yet.</EmptyState>
          )}
        </figure>

        <div className="flex flex-col gap-5 border-border/60 lg:border-l lg:pl-6">
          <ScoreBlock
            label="All time"
            percent={summary?.review_count ? summary.percent_positive : undefined}
            detail={summary?.review_score_label ?? "No reviews"}
          />
          {summary && summary.review_count > 0 && (
            <div
              className="flex h-2 overflow-hidden rounded-full bg-negative/70"
              role="img"
              aria-label={`${formatNumber(lifetimeUp)} positive, ${formatNumber(summary.review_count - lifetimeUp)} negative`}
            >
              <div className="bg-positive" style={{ width: `${summary.percent_positive}%` }} />
            </div>
          )}
          <ScoreBlock
            label="Last 30 days"
            percent={recentPercent}
            detail={recentTotal ? `${formatCompact(recentTotal)} reviews` : "No recent reviews"}
          />
          {press.map((quote) => (
            <blockquote key={quote.site} className="border-l-2 border-primary/60 pl-3 text-sm">
              <p className="text-foreground/90">“{quote.quote}”</p>
              <footer className="mt-1 text-xs text-muted-foreground">
                {quote.url ? (
                  <a href={quote.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                    {quote.site}
                  </a>
                ) : (
                  quote.site
                )}
                {quote.score && <span className="num"> · {quote.score}</span>}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>

      {reviews?.reviews?.length ? (
        <>
          <h3 className="mt-8 mb-3 text-sm font-medium text-muted-foreground">
            Helpful reviews (English)
          </h3>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {reviews.reviews.map((review) => (
              <li
                key={review.recommendationid}
                className="flex flex-col rounded-lg border border-border/60 bg-background/40 p-4"
              >
                <div className="mb-2 flex items-center gap-2 text-sm">
                  {review.voted_up ? (
                    <span className="inline-flex items-center gap-1 font-medium text-positive">
                      <ThumbsUp className="size-4" aria-hidden="true" /> Recommended
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-negative">
                      <ThumbsDown className="size-4" aria-hidden="true" /> Not recommended
                    </span>
                  )}
                </div>
                <p className="line-clamp-5 flex-1 text-sm text-foreground/85">
                  {plainText(review.review, 400)}
                </p>
                <p className="mt-3 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                  <span className="num">{formatPlaytime(review.author.playtime_at_review)} played</span>
                  <span>{formatDate(review.timestamp_created)}</span>
                  <span className="num">{formatNumber(review.votes_up)} helpful</span>
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Section>
  );
}
