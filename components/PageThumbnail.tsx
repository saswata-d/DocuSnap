import React from "react";
import { View, StyleSheet, Pressable, Image } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Page } from "@/context/DocumentContext";

interface PageThumbnailProps {
  page: Page;
  pageNumber: number;
  onPress: () => void;
  onLongPress: () => void;
  isSelected?: boolean;
  selectionMode?: boolean;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PageThumbnail({
  page,
  pageNumber,
  onPress,
  onLongPress,
  isSelected = false,
  selectionMode = false,
}: PageThumbnailProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLongPress();
  };

  const rotationStyle = {
    transform: [{ rotate: `${page.rotation}deg` }],
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={handleLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      delayLongPress={300}
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: isSelected ? theme.primary : theme.border,
          borderWidth: isSelected ? 2 : 1,
        },
        animatedStyle,
      ]}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: page.uri }}
          style={[styles.image, rotationStyle]}
          resizeMode="cover"
        />
      </View>
      <View
        style={[
          styles.pageNumber,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        <ThemedText style={styles.pageNumberText}>{pageNumber}</ThemedText>
      </View>
      {selectionMode ? (
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: isSelected ? theme.primary : "transparent",
              borderColor: isSelected ? theme.primary : theme.textSecondary,
            },
          ]}
        >
          {isSelected ? (
            <Feather name="check" size={14} color="#FFFFFF" />
          ) : null}
        </View>
      ) : null}
      <View style={styles.filterBadge}>
        {page.filter === "document" ? (
          <Feather name="file-text" size={12} color={theme.textSecondary} />
        ) : page.filter === "photo" ? (
          <Feather name="image" size={12} color={theme.textSecondary} />
        ) : null}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: BorderRadius.xs,
    overflow: "hidden",
    aspectRatio: 1 / 1.414,
  },
  imageContainer: {
    flex: 1,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  pageNumber: {
    position: "absolute",
    bottom: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pageNumberText: {
    fontSize: 11,
    fontWeight: "600",
  },
  checkbox: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadge: {
    position: "absolute",
    top: 6,
    left: 6,
  },
});
