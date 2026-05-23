import themeModule from "../src/theme.js";

const { resolveThemeName, themes } = themeModule;

if (resolveThemeName("dark") !== "dark") {
  throw new Error("Dark theme should be resolved");
}

if (resolveThemeName("light") !== "light") {
  throw new Error("Light theme should be resolved");
}

if (resolveThemeName("unexpected") !== "light") {
  throw new Error("Unexpected values should fall back to light theme");
}

for (const theme of Object.values(themes)) {
  for (const key of ["background", "surface", "text", "primary"]) {
    if (!theme.colors[key]) {
      throw new Error(`${theme.name} theme is missing ${key}`);
    }
  }
}

console.log("Theme tests passed");
