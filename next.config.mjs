/** @type {import('next').NextConfig} */
const nextConfig = {
    typescript: {
        ignoreBuildErrors: true,
    },
    images: {
        unoptimized: true,
    },
    // Required for Transformers.js (ML models in browser)
    webpack: (config, { isServer }) => {
        // Handle ONNX runtime for Transformers.js
        config.resolve.alias = {
            ...config.resolve.alias,
            'sharp$': false,
            'onnxruntime-node$': false,
        };

        // Don't bundle server-only packages on client
        if (!isServer) {
            config.resolve.fallback = {
                ...config.resolve.fallback,
                fs: false,
                path: false,
                crypto: false,
            };
        }

        return config;
    },
    // External packages for server components
    serverExternalPackages: ['@xenova/transformers'],
    // Turbopack config (empty to allow webpack to be used)
    turbopack: {},
}

export default nextConfig