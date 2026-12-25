import { ArrowUpRight } from "lucide-react";
import { getNews } from "../api";
import { formatDate, plainText } from "../utils";
import { EmptyState, Section } from "./Section";

/** Latest official announcements and patch notes. */
export async function NewsSection({ appid }: { appid: number }) {
  const news = await getNews(appid, 6);

  return (
    <Section id="news" title="News & updates" aside="Official announcements">
      {news.length === 0 ? (
        <EmptyState>No announcements yet.</EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {news.map((post) => (
            <li key={post.gid}>
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-lg border border-border/60 bg-background/40 p-4 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <time
                  dateTime={new Date(post.date * 1000).toISOString()}
                  className="text-xs text-muted-foreground"
                >
                  {formatDate(post.date)}
                </time>
                <span className="mt-1 flex items-start justify-between gap-2 font-medium text-foreground group-hover:text-primary">
                  <span className="line-clamp-2">{post.title}</span>
                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 opacity-50 group-hover:opacity-100" aria-hidden="true" />
                </span>
                <p className="mt-2 line-clamp-3 text-sm text-foreground/70">
                  {plainText(post.contents, 240)}
                </p>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
