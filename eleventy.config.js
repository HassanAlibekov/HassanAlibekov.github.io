import { EleventyHtmlBasePlugin } from "@11ty/eleventy";

// Online staat de site misschien in een submap (gebruiker.github.io/repo/).
// De GitHub-workflow vult PATH_PREFIX in; lokaal is het gewoon "/".
const pathPrefix = `/${process.env.PATH_PREFIX ?? ""}/`.replace(/\/+/g, "/");

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);

  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/doto/files/doto-latin-full-normal.woff2":
      "assets/fonts/doto.woff2",
    "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2":
      "assets/fonts/jetbrains-mono.woff2",
    "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-cyrillic-wght-normal.woff2":
      "assets/fonts/jetbrains-mono-cyrillisch.woff2",
    "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-cyrillic-ext-wght-normal.woff2":
      "assets/fonts/jetbrains-mono-cyrillisch-extra.woff2",
    "node_modules/@fontsource-variable/handjet/files/handjet-latin-full-normal.woff2":
      "assets/fonts/handjet.woff2",
    "node_modules/@fontsource-variable/handjet/files/handjet-cyrillic-full-normal.woff2":
      "assets/fonts/handjet-cyrillisch.woff2",
    "node_modules/@fontsource-variable/handjet/files/handjet-cyrillic-ext-full-normal.woff2":
      "assets/fonts/handjet-cyrillisch-extra.woff2",
  });
}

export const config = {
  pathPrefix,
  dir: { input: "src", output: "_site" },
};
