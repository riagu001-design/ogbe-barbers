import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/book", "/services", "/team", "/queue", "/rewards", "/gift-cards", "/about", "/gallery", "/contact", "/careers", "/privacy", "/terms", "/cancellation"]
    .map((path) => ({ url: `https://ogbebarber.co.uk${path || "/"}` }));
}
