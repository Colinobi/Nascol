// Next.js configuration for the Break the Paywall scaffold.
const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
};

module.exports = nextConfig;
