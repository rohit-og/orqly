/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@orqly/shared-types", "@orqly/nodes"]
};

export default nextConfig;
