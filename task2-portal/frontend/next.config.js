/** @type {import('next').NextConfig} */
module.exports = {
  async rewrites() {
    return [
      { source: "/api/app1/:path*", destination: `${process.env.APP1_BACKEND_URL || "http://localhost:9001"}/:path*` },
      { source: "/api/app2/:path*", destination: `${process.env.APP2_BACKEND_URL || "http://localhost:9002"}/:path*` },
    ];
  },
};
