/**
 * Runs before `next build`. Next keeps fetched data between builds and would
 * reuse yesterday's Steam answers; a rebuild exists to get new ones.
 */
import { rmSync } from "node:fs";

rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
