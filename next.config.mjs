/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'export',
    experimental: {
      esmExternals: 'loose',
    },
    env: {
        API_URL: 'http://localhost:5000/api',  // Use your backend URL
      },
    images: { unoptimized: true } ,
    //assetPrefix:'/etc/mantisGateway/out'
};

export default nextConfig;
  
