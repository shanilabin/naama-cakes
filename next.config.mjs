/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // מאפשר אופטימיזציה אוטומטית של תמונות מ-Vercel Blob
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
