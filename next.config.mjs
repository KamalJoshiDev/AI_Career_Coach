/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // resume PDF import sends the file to a server action (default limit is 1 MB)
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
    ],
  },
};

export default nextConfig;
