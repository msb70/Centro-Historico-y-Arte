/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // El chequeo de tipos se ejecuta por separado (`npx tsc --noEmit`)
  // para acelerar los builds; ver README.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
