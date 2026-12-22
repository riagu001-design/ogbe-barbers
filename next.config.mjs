/** @type {import('next').NextConfig} */
const nextConfig = {
  // The homepage is a static page in public/home; all other routes are App Router pages.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/home/index.html" }] };
  }
};
export default nextConfig;
