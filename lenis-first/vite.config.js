import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: "index.html",
        demo1: "demo1/index.html",
        demo2: "demo2/index.html",
        demo3: "demo3/index.html",
        demo4: "demo4/index.html",
        demo5: "demo5/index.html",
        demo6: "demo6/index.html",
        demo7: "demo7/index.html",
        demo8: "demo8/index.html",
        demo9: "demo9/index.html"
      }
    }
  }
});
