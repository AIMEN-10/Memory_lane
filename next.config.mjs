/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Fully static site: no server is needed, so it can be hosted anywhere and
  // every page can be cached for offline use.
  output: "export",
  // /people/ -> people/index.html works on any static host.
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    // Changes on every build; used to version the service worker.
    NEXT_PUBLIC_BUILD_ID: Date.now().toString(36),
  },
};

export default nextConfig;
