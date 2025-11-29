import React, { useState, useRef } from "react";
import { View, StyleSheet, Pressable, Platform, Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Linking from "expo-linking";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useDocuments, Page } from "@/context/DocumentContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "CameraCapture">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function CameraCaptureScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { addPagesToDocument, getDocument, createDocument } = useDocuments();
  
  const [permission, requestPermission] = useCameraPermissions();
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [capturedPages, setCapturedPages] = useState<Page[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  
  const cameraRef = useRef<CameraView>(null);
  const shutterScale = useSharedValue(1);
  const flashOpacity = useSharedValue(0);

  const documentId = route.params?.documentId;

  const shutterAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }],
  }));

  const flashAnimatedStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const handleCapture = async () => {
    if (isCapturing || !cameraRef.current) return;
    
    setIsCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    shutterScale.value = withSequence(
      withSpring(0.9, { damping: 15 }),
      withSpring(1, { damping: 10 })
    );
    flashOpacity.value = withSequence(
      withTiming(0.8, { duration: 50 }),
      withTiming(0, { duration: 150 })
    );

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });
      
      if (photo) {
        const newPage: Page = {
          id: Math.random().toString(36).substring(2, 15),
          uri: photo.uri,
          originalUri: photo.uri,
          rotation: 0,
          filter: "original",
        };
        setCapturedPages((prev) => [...prev, newPage]);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to capture photo. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleDone = () => {
    if (capturedPages.length === 0) {
      navigation.goBack();
      return;
    }

    if (documentId) {
      addPagesToDocument(documentId, capturedPages);
      navigation.navigate("DocumentEditor", { documentId });
    } else {
      const newDoc = createDocument("Scanned Document", capturedPages);
      navigation.navigate("DocumentEditor", { documentId: newDoc.id });
    }
  };

  const handleClose = () => {
    if (capturedPages.length > 0) {
      Alert.alert(
        "Discard Pages?",
        `You have ${capturedPages.length} captured page${capturedPages.length > 1 ? "s" : ""}. Are you sure you want to discard them?`,
        [
          { text: "Keep Capturing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const toggleFlash = () => {
    setFlashEnabled((prev) => !prev);
    Haptics.selectionAsync();
  };

  if (!permission) {
    return (
      <ThemedView style={styles.permissionContainer}>
        <ThemedText>Loading camera...</ThemedText>
      </ThemedView>
    );
  }

  if (!permission.granted) {
    if (permission.status === "denied" && !permission.canAskAgain) {
      return (
        <ThemedView style={styles.permissionContainer}>
          <Feather name="camera-off" size={48} color={theme.textSecondary} />
          <ThemedText type="h3" style={styles.permissionTitle}>
            Camera Access Required
          </ThemedText>
          <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
            ReDoc needs camera access to scan document pages. Please enable it in Settings.
          </ThemedText>
          {Platform.OS !== "web" ? (
            <Button
              onPress={async () => {
                try {
                  await Linking.openSettings();
                } catch (error) {}
              }}
              style={styles.permissionButton}
            >
              Open Settings
            </Button>
          ) : null}
          <Pressable onPress={() => navigation.goBack()} style={styles.closeLink}>
            <ThemedText type="link">Go Back</ThemedText>
          </Pressable>
        </ThemedView>
      );
    }

    return (
      <ThemedView style={styles.permissionContainer}>
        <Feather name="camera" size={48} color={theme.textSecondary} />
        <ThemedText type="h3" style={styles.permissionTitle}>
          Enable Camera
        </ThemedText>
        <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
          ReDoc needs camera access to scan and capture document pages.
        </ThemedText>
        <Button onPress={requestPermission} style={styles.permissionButton}>
          Enable Camera Access
        </Button>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeLink}>
          <ThemedText type="link">Go Back</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        flash={flashEnabled ? "on" : "off"}
      >
        <Animated.View style={[styles.flashOverlay, flashAnimatedStyle]} pointerEvents="none" />
        
        <View style={styles.edgeOverlay}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>

        <View style={[styles.topBar, { paddingTop: insets.top + Spacing.sm }]}>
          <Pressable
            onPress={handleClose}
            style={({ pressed }) => [
              styles.iconButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Feather name="x" size={24} color="#FFFFFF" />
          </Pressable>
          <View style={styles.topBarRight}>
            <Pressable
              onPress={toggleFlash}
              style={({ pressed }) => [
                styles.iconButton,
                flashEnabled && styles.iconButtonActive,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Feather name={flashEnabled ? "zap" : "zap-off"} size={22} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={styles.bottomBarLeft}>
            {capturedPages.length > 0 ? (
              <View style={styles.pageCounter}>
                <ThemedText style={styles.pageCounterText}>
                  {capturedPages.length} {capturedPages.length === 1 ? "page" : "pages"}
                </ThemedText>
              </View>
            ) : null}
          </View>
          
          <AnimatedPressable
            onPress={handleCapture}
            disabled={isCapturing}
            style={[styles.shutterButton, shutterAnimatedStyle]}
          >
            <View style={styles.shutterInner} />
          </AnimatedPressable>

          <View style={styles.bottomBarRight}>
            {capturedPages.length > 0 ? (
              <Pressable
                onPress={handleDone}
                style={({ pressed }) => [
                  styles.doneButton,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <ThemedText style={styles.doneButtonText}>Done</ThemedText>
              </Pressable>
            ) : null}
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  permissionTitle: {
    textAlign: "center",
    marginTop: Spacing.md,
  },
  permissionText: {
    textAlign: "center",
    maxWidth: 300,
  },
  permissionButton: {
    paddingHorizontal: Spacing["3xl"],
    marginTop: Spacing.md,
  },
  closeLink: {
    marginTop: Spacing.md,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFFFFF",
  },
  edgeOverlay: {
    ...StyleSheet.absoluteFillObject,
    margin: Spacing["3xl"],
  },
  corner: {
    position: "absolute",
    width: 32,
    height: 32,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: Spacing.lg,
  },
  topBarRight: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonActive: {
    backgroundColor: "rgba(255, 204, 0, 0.3)",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  bottomBarLeft: {
    flex: 1,
    alignItems: "flex-start",
  },
  bottomBarRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  shutterButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  shutterInner: {
    width: "100%",
    height: "100%",
    borderRadius: 36,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  pageCounter: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  pageCounterText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  doneButton: {
    backgroundColor: "rgba(37, 99, 235, 0.9)",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  doneButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
