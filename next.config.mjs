/** @type {import('next').NextConfig} */
// Static export: `pnpm build` writes a plain HTML/CSS/JS site to /out,
// ready for Cloudflare Pages (no server, no functions, no CPU billing).
const nextConfig = {
  output: "export",
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};
export default nextConfig;
