import React, { useState, useLayoutEffect, useMemo, useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  TextInput,
  Modal,
  Platform,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { PageThumbnail } from "@/components/PageThumbnail";
import { EmptyState } from "@/components/EmptyState";
import { ActionSheet, ActionSheetOption } from "@/components/ActionSheet";
import { useTheme } from "@/hooks/useTheme";
import { useDocuments, Page } from "@/context/DocumentContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "DocumentEditor">;

export default function DocumentEditorScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { getDocument, renameDocument, addPagesToDocument, deletePage, reorderPages } = useDocuments();

  const documentId = route.params.documentId;
  const document = getDocument(documentId);

  const [addSheetVisible, setAddSheetVisible] = useState(false);
  const [pageSheetVisible, setPageSheetVisible] = useState(false);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set());
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  useLayoutEffect(() => {
    if (document) {
      navigation.setOptions({
        headerTitle: () => (
          <Pressable
            onPress={() => {
              setNewTitle(document.title);
              setRenameModalVisible(true);
            }}
            style={({ pressed }) => [
              styles.headerTitleContainer,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <ThemedText style={styles.headerTitle} numberOfLines={1}>
              {document.title}
            </ThemedText>
            <Feather name="edit-2" size={14} color={theme.textSecondary} />
          </Pressable>
        ),
        headerRight: () => (
          <Pressable
            onPress={handleExport}
            disabled={document.pages.length === 0 || isExporting}
            style={({ pressed }) => [
              styles.exportButton,
              {
                backgroundColor: theme.primary,
                opacity: document.pages.length === 0 || isExporting ? 0.5 : pressed ? 0.8 : 1,
              },
            ]}
          >
            <ThemedText style={styles.exportButtonText}>
              {isExporting ? "..." : "Export"}
            </ThemedText>
          </Pressable>
        ),
      });
    }
  }, [navigation, document, theme, isExporting]);

  const confirmRename = () => {
    if (document && newTitle.trim()) {
      renameDocument(document.id, newTitle.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setRenameModalVisible(false);
  };

  const handleExport = async () => {
    if (!document || document.pages.length === 0) return;
    
    setIsExporting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (!isAvailable) {
        Alert.alert("Export Unavailable", "Sharing is not available on this device.");
        return;
      }

      const firstPageUri = document.pages[0].uri;

      await Sharing.shareAsync(firstPageUri, {
        mimeType: "image/jpeg",
        dialogTitle: `Share ${document.title}`,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert("Export Failed", "Unable to export the document. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleAddFromCamera = () => {
    setAddSheetVisible(false);
    navigation.navigate("CameraCapture", { documentId });
  };

  const handleAddFromGallery = async () => {
    setAddSheetVisible(false);
    
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      if (permissionResult.canAskAgain === false && Platform.OS !== "web") {
        Alert.alert(
          "Permission Required",
          "Photo library access is needed to import photos.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Open Settings",
              onPress: async () => {
                try {
                  await Linking.openSettings();
                } catch (error) {}
              },
            },
          ]
        );
      }
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const pages: Page[] = result.assets.map((asset: ImagePicker.ImagePickerAsset) => ({
        id: Math.random().toString(36).substring(2, 15),
        uri: asset.uri,
        originalUri: asset.uri,
        rotation: 0,
        filter: "original",
      }));
      
      addPagesToDocument(documentId, pages);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const addOptions: ActionSheetOption[] = [
    {
      label: "Scan with Camera",
      icon: "camera",
      onPress: handleAddFromCamera,
    },
    {
      label: "Import from Photos",
      icon: "image",
      onPress: handleAddFromGallery,
    },
  ];

  const handlePagePress = (page: Page) => {
    if (selectionMode) {
      setSelectedPages((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(page.id)) {
          newSet.delete(page.id);
        } else {
          newSet.add(page.id);
        }
        return newSet;
      });
      Haptics.selectionAsync();
    } else {
      navigation.navigate("PageEditor", { documentId, pageId: page.id });
    }
  };

  const handlePageLongPress = (page: Page) => {
    if (!selectionMode) {
      setSelectedPage(page);
      setPageSheetVisible(true);
    }
  };

  const handleDeletePage = () => {
    if (selectedPage && document) {
      Alert.alert(
        "Delete Page",
        "Are you sure you want to delete this page?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              deletePage(documentId, selectedPage.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              setSelectedPage(null);
            },
          },
        ]
      );
    }
  };

  const handleRotatePage = () => {
    if (selectedPage && document) {
      const rotations: Array<0 | 90 | 180 | 270> = [0, 90, 180, 270];
      const currentIndex = rotations.indexOf(selectedPage.rotation);
      const newRotation = rotations[(currentIndex + 1) % 4];
      
      const updatedPages = document.pages.map((p) =>
        p.id === selectedPage.id ? { ...p, rotation: newRotation } : p
      );
      reorderPages(documentId, updatedPages);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const pageOptions: ActionSheetOption[] = [
    {
      label: "Edit Page",
      icon: "edit-3",
      onPress: () => {
        if (selectedPage) {
          navigation.navigate("PageEditor", { documentId, pageId: selectedPage.id });
        }
      },
    },
    {
      label: "Rotate 90 degrees",
      icon: "rotate-cw",
      onPress: handleRotatePage,
    },
    {
      label: "Delete Page",
      icon: "trash-2",
      onPress: handleDeletePage,
      destructive: true,
    },
  ];

  if (!document) {
    return (
      <ScreenScrollView>
        <EmptyState
          icon="alert-circle"
          title="Document Not Found"
          message="This document may have been deleted."
        />
      </ScreenScrollView>
    );
  }

  return (
    <>
      <ScreenScrollView>
        <View style={styles.metaBar}>
          <ThemedText style={[styles.metaText, { color: theme.textSecondary }]}>
            {document.pages.length} {document.pages.length === 1 ? "page" : "pages"}
          </ThemedText>
          <ThemedText style={[styles.metaText, { color: theme.textSecondary }]}>
            Last edited {formatTime(document.updatedAt)}
          </ThemedText>
        </View>

        <View style={styles.actionBar}>
          <Pressable
            onPress={() => setAddSheetVisible(true)}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Feather name="plus" size={18} color={theme.text} />
            <ThemedText style={styles.actionButtonText}>Add Pages</ThemedText>
          </Pressable>
        </View>

        {document.pages.length === 0 ? (
          <EmptyState
            icon="file-plus"
            title="No Pages Yet"
            message="Add pages to get started by scanning or importing photos."
          />
        ) : (
          <View style={styles.grid}>
            {document.pages.map((page, index) => (
              <View key={page.id} style={styles.gridItem}>
                <PageThumbnail
                  page={page}
                  pageNumber={index + 1}
                  onPress={() => handlePagePress(page)}
                  onLongPress={() => handlePageLongPress(page)}
                  isSelected={selectedPages.has(page.id)}
                  selectionMode={selectionMode}
                />
              </View>
            ))}
            {document.pages.length % 2 !== 0 ? (
              <View style={styles.gridItem} />
            ) : null}
          </View>
        )}
      </ScreenScrollView>

      <ActionSheet
        visible={addSheetVisible}
        onClose={() => setAddSheetVisible(false)}
        options={addOptions}
        title="Add Pages"
      />

      <ActionSheet
        visible={pageSheetVisible}
        onClose={() => {
          setPageSheetVisible(false);
          setSelectedPage(null);
        }}
        options={pageOptions}
        title={`Page ${selectedPage ? document.pages.findIndex((p) => p.id === selectedPage.id) + 1 : ""}`}
      />

      <Modal
        visible={renameModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setRenameModalVisible(false)}
        >
          <Pressable
            style={[styles.modalContent, { backgroundColor: theme.backgroundRoot }]}
            onPress={(e) => e.stopPropagation()}
          >
            <ThemedText type="h3" style={styles.modalTitle}>
              Rename Document
            </ThemedText>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Document name"
              placeholderTextColor={theme.textSecondary}
              autoFocus
              selectTextOnFocus
            />
            <View style={styles.modalButtons}>
              <Pressable
                onPress={() => setRenameModalVisible(false)}
                style={({ pressed }) => [
                  styles.modalButton,
                  { backgroundColor: theme.backgroundDefault, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <ThemedText style={styles.modalButtonText}>Cancel</ThemedText>
              </Pressable>
              <Pressable
                onPress={confirmRename}
                style={({ pressed }) => [
                  styles.modalButton,
                  { backgroundColor: theme.primary, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <ThemedText style={[styles.modalButtonText, { color: "#FFFFFF" }]}>
                  Save
                </ThemedText>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const styles = StyleSheet.create({
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    maxWidth: 200,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  exportButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  exportButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  metaBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  metaText: {
    fontSize: 13,
  },
  actionBar: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xs,
    gap: Spacing.xs,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -Spacing.cardGap / 2,
  },
  gridItem: {
    width: "50%",
    padding: Spacing.cardGap / 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modalContent: {
    width: "100%",
    maxWidth: 340,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  modalTitle: {
    marginBottom: Spacing.lg,
  },
  modalInput: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  modalButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  modalButton: {
    flex: 1,
    height: 44,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
