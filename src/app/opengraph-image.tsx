import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";
export const alt = "SAGAR777 — Sarees, Suits, Lehengas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Branded social-share preview: the locked logo mark over the
 * magenta → deep-wine field used elsewhere for dark brand moments
 * (see --surface-magenta-band / --sagar-dark-maroon in globals.css).
 * Real product photography can replace/extend this later; for now
 * this is what WhatsApp/Instagram/etc. render instead of a blank card.
 */
export default async function OpengraphImage() {
  const logoData = await readFile(
    join(process.cwd(), "public/brand/sagar777-logo.png")
  );
  const logoSrc = `data:image/png;base64,${logoData.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #e91e8c 0%, #c91870 45%, #3A171C 100%)",
        }}
      >
        {/* next/og's ImageResponse renders via Satori, which requires a
            plain <img> — next/image isn't supported in this context. */}
        <img src={logoSrc} width={520} height={201} alt="" />
        <div
          style={{
            marginTop: 36,
            fontSize: 28,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#F7F3EC",
          }}
        >
          Sarees · Suits · Lehengas
        </div>
      </div>
    ),
    { ...size }
  );
}
