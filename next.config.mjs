/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: {
    useWasmBinary: true
  }
};

export default nextConfig;
