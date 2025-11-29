import React, { useState } from "react";
import { View, StyleSheet, Pressable, Switch, Linking } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Constants from "expo-constants";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

type DefaultFilter = "original" | "document" | "photo";
type DefaultResolution = "standard" | "high";

export default function SettingsScreen() {
  const { theme } = useTheme();
  
  const [defaultFilter, setDefaultFilter] = useState<DefaultFilter>("original");
  const [defaultResolution, setDefaultResolution] = useState<DefaultResolution>("standard");
  const [autoEnhance, setAutoEnhance] = useState(true);

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  const handleFilterChange = () => {
    const filters: DefaultFilter[] = ["original", "document", "photo"];
    const currentIndex = filters.indexOf(defaultFilter);
    const nextFilter = filters[(currentIndex + 1) % filters.length];
    setDefaultFilter(nextFilter);
    Haptics.selectionAsync();
  };

  const handleResolutionChange = () => {
    setDefaultResolution((prev) => (prev === "standard" ? "high" : "standard"));
    Haptics.selectionAsync();
  };

  const handleAutoEnhanceToggle = (value: boolean) => {
    setAutoEnhance(value);
    Haptics.selectionAsync();
  };

  const handleOpenLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {}
  };

  const filterLabels: Record<DefaultFilter, string> = {
    original: "Original",
    document: "Document",
    photo: "Photo",
  };

  const resolutionLabels: Record<DefaultResolution, string> = {
    standard: "Standard",
    high: "High Quality",
  };

  return (
    <ScreenScrollView>
      <View style={styles.section}>
        <View
          style={[
            styles.profileSection,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: theme.primary },
            ]}
          >
            <Feather name="file-text" size={32} color="#FFFFFF" />
          </View>
          <View style={styles.profileInfo}>
            <ThemedText type="h3">ReDoc User</ThemedText>
            <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
              Local storage only
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Preferences
        </ThemedText>
        <View style={[styles.group, { backgroundColor: theme.backgroundDefault }]}>
          <Pressable
            onPress={handleFilterChange}
            style={({ pressed }) => [
              styles.row,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="sliders" size={18} color={theme.text} />
              </View>
              <ThemedText>Default Filter</ThemedText>
            </View>
            <View style={styles.rowRight}>
              <ThemedText style={[styles.value, { color: theme.textSecondary }]}>
                {filterLabels[defaultFilter]}
              </ThemedText>
              <Feather name="chevron-right" size={18} color={theme.textSecondary} />
            </View>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Pressable
            onPress={handleResolutionChange}
            style={({ pressed }) => [
              styles.row,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="maximize" size={18} color={theme.text} />
              </View>
              <ThemedText>Export Resolution</ThemedText>
            </View>
            <View style={styles.rowRight}>
              <ThemedText style={[styles.value, { color: theme.textSecondary }]}>
                {resolutionLabels[defaultResolution]}
              </ThemedText>
              <Feather name="chevron-right" size={18} color={theme.textSecondary} />
            </View>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="zap" size={18} color={theme.text} />
              </View>
              <ThemedText>Auto-Enhance</ThemedText>
            </View>
            <Switch
              value={autoEnhance}
              onValueChange={handleAutoEnhanceToggle}
              trackColor={{ false: theme.backgroundTertiary, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          About
        </ThemedText>
        <View style={[styles.group, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="info" size={18} color={theme.text} />
              </View>
              <ThemedText>Version</ThemedText>
            </View>
            <ThemedText style={[styles.value, { color: theme.textSecondary }]}>
              {appVersion}
            </ThemedText>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Pressable
            onPress={() => handleOpenLink("https://example.com/privacy")}
            style={({ pressed }) => [
              styles.row,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="shield" size={18} color={theme.text} />
              </View>
              <ThemedText>Privacy Policy</ThemedText>
            </View>
            <Feather name="external-link" size={18} color={theme.textSecondary} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Pressable
            onPress={() => handleOpenLink("https://example.com/support")}
            style={({ pressed }) => [
              styles.row,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
                <Feather name="help-circle" size={18} color={theme.text} />
              </View>
              <ThemedText>Help & Support</ThemedText>
            </View>
            <Feather name="external-link" size={18} color={theme.textSecondary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.footer}>
        <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
          All documents are stored locally on your device.
        </ThemedText>
        <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
          No data is uploaded to external servers.
        </ThemedText>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "500",
    textTransform: "uppercase",
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: {
    flex: 1,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  group: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontSize: 15,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    gap: Spacing.xs,
  },
  footerText: {
    fontSize: 13,
    textAlign: "center",
  },
});
