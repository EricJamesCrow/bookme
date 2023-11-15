// const { withAxiom } = require('next-axiom');
/** @type {import('next').NextConfig} */
const nextConfig = {
    env: {
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
      },
}

// module.exports = withAxiom({
//   nextConfig
// });
module.exports = nextConfig
