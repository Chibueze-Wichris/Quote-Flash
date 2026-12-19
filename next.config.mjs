/** @type {import('next').NextConfig} */
const nextConfig = {
  // Arena preview origin. Next matches allowedDevOrigins against the
  // request's HOSTNAME only (no scheme), and configuring it switches
  // dev cross-origin checks from "warn" to "block" — so the value must
  // be exactly right or /_next/* assets get 403'd.
  allowedDevOrigins: ["3000-ibt968an9q7q7fyd4h6vp.e2b.app"],
};

export default nextConfig;
