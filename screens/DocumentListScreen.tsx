import React, { useState, useMemo } from "react";
import { View, StyleSheet, Pressable, Alert, TextInput, Modal, Platform } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import * as Haptics from "expo-haptics";

import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { FAB } from "@/components/FAB";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { DocumentCard } from "@/components/DocumentCard";
import { EmptyState } from "@/components/EmptyState";
import { ActionSheet, ActionSheetOption } from "@/components/ActionSheet";
import { useTheme } from "@/hooks/useTheme";
import { useDocuments, Document, Page } from "@/context/DocumentContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DocumentListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { documents, deleteDocument, toggleFavorite, renameDocument, duplicateDocument, createDocument, addPagesToDocument } = useDocuments();

  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites">("all");
  const [fabSheetVisible, setFabSheetVisible] = useState(false);
  const [contextSheetVisible, setContextSheetVisible] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const filteredDocuments = useMemo(() => {
    let docs = documents;
    
    if (filter === "favorites") {
      docs = docs.filter((doc) => doc.isFavorite);
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      docs = docs.filter((doc) => doc.title.toLowerCase().includes(query));
    }
    
    return docs.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [documents, filter, searchQuery]);

  const handleScanWithCamera = () => {
    setFabSheetVisible(false);
    const newDoc = createDocument("Untitled Document");
    navigation.navigate("CameraCapture", { documentId: newDoc.id });
  };

  const handleImportFromPhotos = async () => {
    setFabSheetVisible(false);
    
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      if (permissionResult.canAskAgain === false && Platform.OS !== "web") {
        Alert.alert(
          "Permission Required",
          "Photo library access is needed to import photos. Please enable it in Settings.",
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
      
      const newDoc = createDocument("Imported Document", pages);
      navigation.navigate("DocumentEditor", { documentId: newDoc.id });
    }
  };

  const fabOptions: ActionSheetOption[] = [
    {
      label: "Scan with Camera",
      icon: "camera",
      onPress: handleScanWithCamera,
    },
    {
      label: "Import from Photos",
      icon: "image",
      onPress: handleImportFromPhotos,
    },
  ];

  const handleDocumentPress = (doc: Document) => {
    navigation.navigate("DocumentEditor", { documentId: doc.id });
  };

  const handleDocumentLongPress = (doc: Document) => {
    setSelectedDocument(doc);
    setContextSheetVisible(true);
  };

  const handleRename = () => {
    if (selectedDocument) {
      setNewTitle(selectedDocument.title);
      setRenameModalVisible(true);
    }
  };

  const confirmRename = () => {
    if (selectedDocument && newTitle.trim()) {
      renameDocument(selectedDocument.id, newTitle.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setRenameModalVisible(false);
    setSelectedDocument(null);
  };

  const handleDuplicate = () => {
    if (selectedDocument) {
      duplicateDocument(selectedDocument.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleToggleFavorite = () => {
    if (selectedDocument) {
      toggleFavorite(selectedDocument.id);
      Haptics.selectionAsync();
    }
  };

  const handleDelete = () => {
    if (selectedDocument) {
      Alert.alert(
        "Delete Document",
        `Are you sure you want to delete "${selectedDocument.title}"? This action cannot be undone.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              deleteDocument(selectedDocument.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              setSelectedDocument(null);
            },
          },
        ]
      );
    }
  };

  const contextOptions: ActionSheetOption[] = selectedDocument
    ? [
        {
          label: "Rename",
          icon: "edit-3",
          onPress: handleRename,
        },
        {
          label: "Duplicate",
          icon: "copy",
          onPress: handleDuplicate,
        },
        {
          label: selectedDocument.isFavorite ? "Remove from Favorites" : "Add to Favorites",
          icon: "star",
          onPress: handleToggleFavorite,
        },
        {
          label: "Delete",
          icon: "trash-2",
          onPress: handleDelete,
          destructive: true,
        },
      ]
    : [];

  const navigateToSettings = () => {
    navigation.navigate("Settings");
  };

  return (
    <>
      <ScreenScrollView>
        <View style={styles.searchContainer}>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
        </View>
        
        <FilterChips selectedFilter={filter} onFilterChange={setFilter} />

        {filteredDocuments.length === 0 ? (
          <EmptyState
            icon={filter === "favorites" ? "star" : "file-text"}
            title={filter === "favorites" ? "No Favorites Yet" : "No Documents"}
            message={
              filter === "favorites"
                ? "Star your important documents to find them quickly here."
                : "Tap the + button to create your first document."
            }
          />
        ) : (
          <View style={styles.grid}>
            {filteredDocuments.map((doc, index) => (
              <View key={doc.id} style={styles.gridItem}>
                <DocumentCard
                  document={doc}
                  onPress={() => handleDocumentPress(doc)}
                  onLongPress={() => handleDocumentLongPress(doc)}
                />
              </View>
            ))}
            {filteredDocuments.length % 2 !== 0 ? (
              <View style={styles.gridItem} />
            ) : null}
          </View>
        )}
      </ScreenScrollView>

      <FAB
        onPress={() => setFabSheetVisible(true)}
        icon="plus"
        style={{
          right: Spacing.lg,
          bottom: insets.bottom + Spacing.xl,
        }}
      />

      <Pressable
        onPress={navigateToSettings}
        style={({ pressed }) => [
          styles.settingsButton,
          {
            top: insets.top + Spacing.sm,
            opacity: pressed ? 0.6 : 1,
          },
        ]}
        hitSlop={8}
      >
        <Feather name="settings" size={22} color={theme.text} />
      </Pressable>

      <ActionSheet
        visible={fabSheetVisible}
        onClose={() => setFabSheetVisible(false)}
        options={fabOptions}
        title="Create Document"
      />

      <ActionSheet
        visible={contextSheetVisible}
        onClose={() => {
          setContextSheetVisible(false);
          setSelectedDocument(null);
        }}
        options={contextOptions}
        title={selectedDocument?.title}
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

const styles = StyleSheet.create({
  searchContainer: {
    marginBottom: Spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -Spacing.cardGap / 2,
    marginTop: Spacing.sm,
  },
  gridItem: {
    width: "50%",
    padding: Spacing.cardGap / 2,
  },
  settingsButton: {
    position: "absolute",
    right: Spacing.lg,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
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
