/** @format */

// const { withAxiom } = require('next-axiom');
/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  },
  async redirects() {
    return [
      {
        source: "/hub",
        destination: "/hub/event-types",
        permanent: true,
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

// module.exports = withAxiom({
//   nextConfig
// });
module.exports = nextConfig;
