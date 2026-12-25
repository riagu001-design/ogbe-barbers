/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fonts and pictures used to draw the gift card for email.
  outputFileTracingIncludes: { "/**": ["./lib/card-assets/*"] },
  // The homepage is a static page in public/home; all other routes are App Router pages.
  // Shop is hidden until there are real products. Remove this and restore the menu links to bring it back.
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'" }
    ] }];
  },
  async redirects() {
    return [{ source: "/shop", destination: "/", permanent: false }, { source: "/favicon.ico", destination: "/images/icon.png", permanent: false }];
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/home/index.html" }] };
  }
};
export default nextConfig;
