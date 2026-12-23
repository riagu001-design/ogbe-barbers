/** @type {import('next').NextConfig} */
const nextConfig = {
  // The homepage is a static page in public/home; all other routes are App Router pages.
  // The customer account page is hidden until real customer logins exist.
  async redirects() {
    return ["/account"].map((source) => ({ source, destination: "/", permanent: false }));
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/home/index.html" }] };
  }
};
export default nextConfig;
