/** @type {import("next").NextConfig} */
const nextConfig = {
  // Webpack breaks the "ws" WebSocket library used by the Neon driver when it is bundled.
  serverExternalPackages: ["ws"],
};

export default nextConfig;
