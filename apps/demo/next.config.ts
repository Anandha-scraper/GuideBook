import type { NextConfig } from 'next';
const config: NextConfig = { output: 'export', trailingSlash: true, poweredByHeader: false, devIndicators: false, transpilePackages: ['@guidebook/shared', '@guidebook/demo-data'], };
export default config;
