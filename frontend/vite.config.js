import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
// import { BASE_URL } from './src/libs/apiPaths';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // server: {
  //   proxy: {
  //     "/api": {
  //       target: BASE_URL,
  //       changeOrigin: true,
  //       // SSE needs this — without it, Vite buffers the stream
  //       ws: false,
  //       configure: (proxy) => {
  //         proxy.on("proxyRes", (proxyRes) => {
  //           proxyRes.headers["cache-control"] = "no-cache";
  //         });
  //       },
  //     },
  //   },
  // },
})
