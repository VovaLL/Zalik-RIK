import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import themeModule from "./src/theme";

const { STORAGE_KEY, resolveThemeName, themes } = themeModule;

const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState("light");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadTheme() {
      try {
        const storedTheme = await AsyncStorage.getItem(STORAGE_KEY);
        if (isMounted) {
          setThemeName(resolveThemeName(storedTheme));
        }
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    }

    loadTheme();

    return () => {
      isMounted = false;
    };
  }, []);

  const setTheme = async (nextThemeName) => {
    const resolvedTheme = resolveThemeName(nextThemeName);
    setThemeName(resolvedTheme);
    await AsyncStorage.setItem(STORAGE_KEY, resolvedTheme);
  };

  const value = useMemo(
    () => ({
      isDark: themeName === "dark",
      isReady,
      setTheme,
      theme: themes[themeName],
      themeName
    }),
    [isReady, themeName]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}

function AppShell() {
  const { isReady, theme } = useTheme();
  const styles = useThemedStyles(theme);
  const [activeTab, setActiveTab] = useState("home");

  if (!isReady) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style={theme.statusBar} />
        <View style={styles.loading}>
          <ActivityIndicator color={theme.colors.primary} size="large" />
          <Text style={styles.mutedText}>Завантаження теми...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={theme.statusBar} />
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Theme Switcher</Text>
            <Text style={styles.subtitle}>Варіант 17</Text>
          </View>
          <ThemeBadge />
        </View>

        <View style={styles.tabs}>
          <TabButton
            isActive={activeTab === "home"}
            label="Головна"
            onPress={() => setActiveTab("home")}
          />
          <TabButton
            isActive={activeTab === "settings"}
            label="Налаштування"
            onPress={() => setActiveTab("settings")}
          />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {activeTab === "home" ? <HomeScreen /> : <SettingsScreen />}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function TabButton({ isActive, label, onPress }) {
  const { theme } = useTheme();
  const styles = useThemedStyles(theme);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={[styles.tabButton, isActive && styles.activeTabButton]}
    >
      <Text style={[styles.tabText, isActive && styles.activeTabText]}>{label}</Text>
    </TouchableOpacity>
  );
}

function ThemeBadge() {
  const { theme } = useTheme();
  const styles = useThemedStyles(theme);

  return (
    <View style={styles.themeBadge}>
      <Text style={styles.themeBadgeText}>{theme.label}</Text>
    </View>
  );
}

function HomeScreen() {
  const { theme } = useTheme();
  const styles = useThemedStyles(theme);

  return (
    <View style={styles.screen}>
      <View style={styles.heroPanel}>
        <Text style={styles.heroTitle}>Додаток підтримує дві теми інтерфейсу</Text>
        <Text style={styles.bodyText}>
          Перемикання теми застосовується до всіх елементів екрана через Context API.
          Вибір зберігається локально, тому після перезапуску додаток відкриється з
          останньою обраною темою.
        </Text>
      </View>

      <View style={styles.infoGrid}>
        <InfoCard title="Context API" value="Глобальний стан теми" />
        <InfoCard title="AsyncStorage" value="Збереження вибору" />
        <InfoCard title="Light / Dark" value="Дві повні палітри" />
      </View>
    </View>
  );
}

function InfoCard({ title, value }) {
  const { theme } = useTheme();
  const styles = useThemedStyles(theme);

  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function SettingsScreen() {
  const { isDark, setTheme, theme } = useTheme();
  const styles = useThemedStyles(theme);

  return (
    <View style={styles.screen}>
      <View style={styles.settingsPanel}>
        <Text style={styles.settingsTitle}>Тема інтерфейсу</Text>
        <Text style={styles.settingsDescription}>
          Оберіть темний або світлий режим. Вибір зберігається локально після перезапуску.
        </Text>
        <ThemeToggle isDark={isDark} onChange={setTheme} />
      </View>
    </View>
  );
}

function ThemeToggle({ isDark, onChange }) {
  const { theme } = useTheme();
  const styles = useThemedStyles(theme);

  return (
    <View
      accessibilityLabel="Перемикач теми"
      accessibilityRole="switch"
      accessibilityState={{ checked: !isDark }}
      style={styles.themeToggle}
    >
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ selected: isDark }}
        onPress={() => onChange("dark")}
        style={[styles.themeToggleSide, isDark && styles.themeToggleActive]}
      >
        <Text style={[styles.themeToggleIcon, isDark && styles.themeToggleActiveText]}>☾</Text>
        <Text style={[styles.themeToggleLabel, isDark && styles.themeToggleActiveText]}>
          Темна
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ selected: !isDark }}
        onPress={() => onChange("light")}
        style={[styles.themeToggleSide, !isDark && styles.themeToggleActive]}
      >
        <Text style={[styles.themeToggleIcon, !isDark && styles.themeToggleActiveText]}>☀</Text>
        <Text style={[styles.themeToggleLabel, !isDark && styles.themeToggleActiveText]}>
          Світла
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function useThemedStyles(theme) {
  return useMemo(() => createStyles(theme), [theme]);
}

function createStyles(theme) {
  const { colors } = theme;

  return StyleSheet.create({
    safeArea: {
      backgroundColor: colors.background,
      flex: 1
    },
    container: {
      flex: 1,
      paddingHorizontal: 18,
      paddingVertical: 12
    },
    loading: {
      alignItems: "center",
      flex: 1,
      gap: 14,
      justifyContent: "center"
    },
    header: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 16
    },
    title: {
      color: colors.text,
      fontSize: 30,
      fontWeight: "700"
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: 15,
      marginTop: 3
    },
    themeBadge: {
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      paddingHorizontal: 12,
      paddingVertical: 8
    },
    themeBadgeText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "700"
    },
    tabs: {
      backgroundColor: colors.surfaceMuted,
      borderRadius: 8,
      flexDirection: "row",
      gap: 6,
      marginBottom: 16,
      padding: 5
    },
    tabButton: {
      alignItems: "center",
      borderRadius: 6,
      flex: 1,
      paddingVertical: 11
    },
    activeTabButton: {
      backgroundColor: colors.surface
    },
    tabText: {
      color: colors.textMuted,
      fontSize: 15,
      fontWeight: "700"
    },
    activeTabText: {
      color: colors.text
    },
    scrollContent: {
      paddingBottom: 24
    },
    screen: {
      gap: 14
    },
    heroPanel: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      padding: 18
    },
    heroTitle: {
      color: colors.text,
      fontSize: 24,
      fontWeight: "700",
      lineHeight: 31,
      marginBottom: 10
    },
    bodyText: {
      color: colors.textMuted,
      fontSize: 16,
      lineHeight: 24
    },
    mutedText: {
      color: colors.textMuted,
      fontSize: 16
    },
    infoGrid: {
      gap: 12
    },
    infoCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      padding: 16
    },
    infoTitle: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
      marginBottom: 6
    },
    infoValue: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "700"
    },
    settingsPanel: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      padding: 16
    },
    themeToggle: {
      alignItems: "center",
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      flexDirection: "row",
      gap: 6,
      marginTop: 16,
      padding: 6
    },
    settingsTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "700",
      marginBottom: 6
    },
    settingsDescription: {
      color: colors.textMuted,
      fontSize: 15,
      lineHeight: 22
    },
    themeToggleSide: {
      alignItems: "center",
      borderRadius: 6,
      flex: 1,
      flexDirection: "row",
      gap: 8,
      justifyContent: "center",
      minHeight: 52,
      paddingHorizontal: 10
    },
    themeToggleActive: {
      backgroundColor: colors.primary
    },
    themeToggleIcon: {
      color: colors.textMuted,
      fontSize: 22,
      fontWeight: "700",
      lineHeight: 26
    },
    themeToggleLabel: {
      color: colors.textMuted,
      fontSize: 16,
      fontWeight: "700"
    },
    themeToggleActiveText: {
      color: colors.primaryText
    },
    primaryButton: {
      alignItems: "center",
      backgroundColor: colors.primary,
      borderRadius: 8,
      marginTop: 16,
      paddingVertical: 13
    },
    primaryButtonText: {
      color: colors.primaryText,
      fontSize: 16,
      fontWeight: "700"
    }
  });
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
