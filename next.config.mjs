/** @type {import('next').NextConfig} */
const nextConfig = {
  // The homepage is a static page in public/home; all other routes are App Router pages.
  // Account and staff pages are hidden until real logins exist.
  async redirects() {
    return ["/account", "/staff"].map((source) => ({ source, destination: "/", permanent: false }));
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/home/index.html" }] };
  }
};
export default nextConfig;
