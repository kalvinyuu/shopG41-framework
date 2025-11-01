/** @type {import('next').NextConfig} */

const nextConfig = {
  //output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "uniqueboutiquee2.s3.eu-west-2.amazonaws.com",
      },
    ],
  },
};
module.exports = nextConfig;
