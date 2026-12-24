/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fonts and pictures used to draw the gift card for email.
  outputFileTracingIncludes: { "/**": ["./lib/card-assets/*"] },
  // The homepage is a static page in public/home; all other routes are App Router pages.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/home/index.html" }] };
  }
};
export default nextConfig;
