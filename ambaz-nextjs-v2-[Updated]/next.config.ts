import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  async redirects() {
    // Ancienne page À propos supprimée : redirection permanente vers la page actuelle.
    return [{ source: '/pages/about', destination: '/pages/about-2', permanent: true }];
  },
};

export default nextConfig;
