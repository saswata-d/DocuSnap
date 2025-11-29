import React, { useState, useMemo } from "react";
import { View, StyleSheet, Pressable, Image, ScrollView, Dimensions } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImageManipulator from "expo-image-manipulator";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useDocuments, Page } from "@/context/DocumentContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "PageEditor">;

type Filter = "original" | "document" | "photo";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const FILTERS: { id: Filter; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { id: "original", label: "Original", icon: "image" },
  { id: "document", label: "Document", icon: "file-text" },
  { id: "photo", label: "Photo", icon: "sun" },
];

export default function PageEditorScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { getDocument, updatePage, reorderPages } = useDocuments();

  const { documentId, pageId } = route.params;
  const document = getDocument(documentId);
  const page = document?.pages.find((p) => p.id === pageId);

  const [currentRotation, setCurrentRotation] = useState<0 | 90 | 180 | 270>(page?.rotation ?? 0);
  const [currentFilter, setCurrentFilter] = useState<Filter>(page?.filter ?? "original");
  const [currentUri, setCurrentUri] = useState(page?.uri ?? "");
  const [isProcessing, setIsProcessing] = useState(false);

  const pageNumber = useMemo(() => {
    if (!document || !page) return 0;
    return document.pages.findIndex((p) => p.id === pageId) + 1;
  }, [document, page, pageId]);

  const handleCancel = () => {
    navigation.goBack();
  };

  const handleDone = async () => {
    if (!document || !page) return;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    const updatedPages = document.pages.map((p) =>
      p.id === pageId
        ? { ...p, rotation: currentRotation, filter: currentFilter, uri: currentUri }
        : p
    );
    reorderPages(documentId, updatedPages);
    navigation.goBack();
  };

  const handleRotate = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    const rotations: Array<0 | 90 | 180 | 270> = [0, 90, 180, 270];
    const currentIndex = rotations.indexOf(currentRotation);
    const newRotation = rotations[(currentIndex + 1) % 4];
    
    setCurrentRotation(newRotation);
    setIsProcessing(false);
  };

  const applyFilter = async (filter: Filter) => {
    if (isProcessing || !page) return;
    
    setIsProcessing(true);
    Haptics.selectionAsync();
    setCurrentFilter(filter);
    
    try {
      if (filter === "original") {
        setCurrentUri(page.originalUri);
      } else if (filter === "document") {
        const result = await ImageManipulator.manipulateAsync(
          page.originalUri,
          [],
          { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
        );
        setCurrentUri(result.uri);
      } else if (filter === "photo") {
        const result = await ImageManipulator.manipulateAsync(
          page.originalUri,
          [],
          { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
        );
        setCurrentUri(result.uri);
      }
    } catch (error) {
      setCurrentUri(page.originalUri);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    if (!page) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCurrentRotation(0);
    setCurrentFilter("original");
    setCurrentUri(page.originalUri);
  };

  if (!document || !page) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Page not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleCancel}
          style={({ pressed }) => [styles.headerButton, { opacity: pressed ? 0.6 : 1 }]}
        >
          <ThemedText style={styles.headerButtonText}>Cancel</ThemedText>
        </Pressable>
        <ThemedText type="h4">Edit Page {pageNumber}</ThemedText>
        <Pressable
          onPress={handleDone}
          disabled={isProcessing}
          style={({ pressed }) => [
            styles.headerButton,
            { opacity: isProcessing ? 0.5 : pressed ? 0.6 : 1 },
          ]}
        >
          <ThemedText style={[styles.headerButtonText, { color: theme.primary }]}>
            Done
          </ThemedText>
        </Pressable>
      </View>

      <View style={styles.imageContainer}>
        <Image
          source={{ uri: currentUri }}
          style={[
            styles.image,
            { transform: [{ rotate: `${currentRotation}deg` }] },
          ]}
          resizeMode="contain"
        />
        {isProcessing ? (
          <View style={styles.processingOverlay}>
            <ThemedText style={{ color: "#FFFFFF" }}>Processing...</ThemedText>
          </View>
        ) : null}
      </View>

      <View style={[styles.toolbar, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <View style={styles.toolbarRow}>
          <Pressable
            onPress={handleRotate}
            disabled={isProcessing}
            style={({ pressed }) => [
              styles.toolButton,
              { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Feather name="rotate-cw" size={22} color={theme.text} />
            <ThemedText style={styles.toolButtonText}>Rotate</ThemedText>
          </Pressable>

          <Pressable
            onPress={handleReset}
            disabled={isProcessing}
            style={({ pressed }) => [
              styles.toolButton,
              { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Feather name="refresh-ccw" size={22} color={theme.text} />
            <ThemedText style={styles.toolButtonText}>Reset</ThemedText>
          </Pressable>
        </View>

        <View style={styles.filterSection}>
          <ThemedText style={[styles.filterLabel, { color: theme.textSecondary }]}>
            Filter
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {FILTERS.map((filter) => (
              <Pressable
                key={filter.id}
                onPress={() => applyFilter(filter.id)}
                disabled={isProcessing}
                style={({ pressed }) => [
                  styles.filterOption,
                  {
                    backgroundColor:
                      currentFilter === filter.id
                        ? theme.primary
                        : theme.backgroundDefault,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather
                  name={filter.icon}
                  size={18}
                  color={currentFilter === filter.id ? "#FFFFFF" : theme.text}
                />
                <ThemedText
                  style={[
                    styles.filterOptionText,
                    { color: currentFilter === filter.id ? "#FFFFFF" : theme.text },
                  ]}
                >
                  {filter.label}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerButton: {
    minWidth: 60,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
  imageContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  image: {
    width: SCREEN_WIDTH - Spacing.lg * 2,
    height: "100%",
    maxHeight: 500,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  toolbar: {
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  toolbarRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  toolButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  toolButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  filterSection: {
    gap: Spacing.sm,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  filterScroll: {
    gap: Spacing.sm,
  },
  filterOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
