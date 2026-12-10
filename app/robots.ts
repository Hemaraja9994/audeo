import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/subjects";

/** Public pages may be crawled. Signed-in study routes stay out of the index. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/admin",
        "/api",
        "/dashboard",
        "/history",
        "/join",
        "/learn",
        "/mistakes",
        "/mock",
        "/practice",
        "/report",
        "/scorecard",
        "/tests",
        "/weekly",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
