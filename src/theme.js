const STORAGE_KEY = "preferred-color-theme";

const themes = {
  light: {
    name: "light",
    label: "Світла",
    statusBar: "dark",
    colors: {
      background: "#F4F7F9",
      surface: "#FFFFFF",
      surfaceMuted: "#E8EEF2",
      text: "#17212B",
      textMuted: "#607180",
      border: "#CED8E0",
      primary: "#0F766E",
      primaryText: "#FFFFFF",
      accent: "#F59E0B"
    }
  },
  dark: {
    name: "dark",
    label: "Темна",
    statusBar: "light",
    colors: {
      background: "#101820",
      surface: "#17212B",
      surfaceMuted: "#24313D",
      text: "#F8FAFC",
      textMuted: "#A7B0BE",
      border: "#2D3A45",
      primary: "#2DD4BF",
      primaryText: "#10201F",
      accent: "#FBBF24"
    }
  }
};

function resolveThemeName(value) {
  return value === "dark" ? "dark" : "light";
}

module.exports = {
  STORAGE_KEY,
  resolveThemeName,
  themes
};
