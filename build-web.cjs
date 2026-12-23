const esbuild = require("esbuild");
esbuild
  .build({
    stdin: {
      contents:
        "import React from 'react';import {createRoot} from 'react-dom/client';import App from './App';createRoot(document.getElementById('root')).render(<App/>);",
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    bundle: true,
    jsx: "automatic",
    minify: true,
    outfile: "js/mobile.js",
    alias: { "react-native": "react-native-web" },
    resolveExtensions: [
      ".web.tsx",
      ".web.ts",
      ".web.js",
      ".tsx",
      ".ts",
      ".js",
      ".json",
    ],
    define: { __DEV__: "false", "process.env.NODE_ENV": '"production"' },
    plugins: [
      {
        name: "offline",
        setup(build) {
          build.onResolve({ filter: /^expo-font$/ }, () => ({
            path: "font",
            namespace: "offline",
          }));
          build.onLoad({ filter: /.*/, namespace: "offline" }, () => ({
            contents: "export const useFonts=()=>[true,null]",
          }));
          build.onLoad({ filter: /\.ttf$/ }, () => ({
            contents: "module.exports=0",
          }));
          build.onLoad({ filter: /\.(jpg|png)$/ }, (a) => ({
            contents:
              'module.exports={uri:"assets/' +
              require("path").basename(a.path) +
              '"}',
          }));
        },
      },
    ],
  })
  .catch(() => process.exit(1));
