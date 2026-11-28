import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:lang/manifeste",
        headers: [{
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' https://js.stripe.com",
            "frame-src https://*.stripe.com https://*.link.com",
            "connect-src 'self' https://*.stripe.com https://*.link.com",
            "img-src 'self' data: https://*.stripe.com",
            "style-src 'self' 'unsafe-inline'",
            "object-src 'none'",
            "base-uri 'self'",
            "frame-ancestors 'none'",
          ].join("; "),
        }],
      },
      {
        source: "/:lang/manifeste/confirmation",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/:lang/studio-live",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "microphone=(self), camera=()" },
        ],
      },
    ];
  },
  images: { qualities: [75, 85] },
  outputFileTracingIncludes: {
    "/*": [
      "./content/**/*.md",
      "./content/.gitkeep",
      "./node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff",
    ],
  },
};
export default config;
