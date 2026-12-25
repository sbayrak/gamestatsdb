/* global process -- read on the server at build time */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Built once at build time; the image never changes between deploys.
export const dynamic = "force-static";

const SIZE = { width: 1200, height: 630 };
const AMBER = "#f5b400";

/** Default 1200x630 share card for pages without their own image. */
export async function GET() {
  const logo = await readFile(join(process.cwd(), "public", "logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          backgroundColor: "#07080b",
          backgroundImage:
            "radial-gradient(circle at 18% 0%, rgba(245,180,0,0.28), transparent 55%)",
          color: "#f4f4f5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <img src={logoSrc} width={112} height={112} alt="" />
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700 }}>
            Gamestats<span style={{ color: AMBER }}>DB</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 40,
            fontSize: 48,
            fontWeight: 600,
            lineHeight: 1.2,
          }}
        >
          Live stats for every game on Steam
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 32,
            color: "#a1a1aa",
          }}
        >
          Player counts · Most played · Top sellers · Deals · Reviews
        </div>
      </div>
    ),
    SIZE,
  );
}
