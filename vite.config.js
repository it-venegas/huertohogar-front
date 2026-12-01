import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        open: true
    },
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: "./src/test/setup.jsx",
        css: true,
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            include: ["src/**/*.{js,jsx}"],
            exclude: ["src/main.jsx", "src/test/**"]
        }
    }
});
