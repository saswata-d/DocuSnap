import React, { useState } from "react";
import { View, StyleSheet, Pressable, Image, Alert } from "react-native";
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
import { Document } from "@/context/DocumentContext";

interface DocumentCardProps {
  document: Document;
  onPress: () => void;
  onLongPress: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    return "Today";
  } else if (days === 1) {
    return "Yesterday";
  } else if (days < 7) {
    return `${days} days ago`;
  } else {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }
}

export function DocumentCard({ document, onPress, onLongPress }: DocumentCardProps) {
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

  const firstPage = document.pages[0];
  const pageCount = document.pages.length;

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={handleLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      delayLongPress={300}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.thumbnail,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        {firstPage ? (
          <Image
            source={{ uri: firstPage.uri }}
            style={styles.thumbnailImage}
            resizeMode="cover"
          />
        ) : (
          <Feather name="file-text" size={32} color={theme.textSecondary} />
        )}
        {document.isFavorite ? (
          <View
            style={[
              styles.favoriteIndicator,
              { backgroundColor: theme.warning },
            ]}
          >
            <Feather name="star" size={10} color="#FFFFFF" />
          </View>
        ) : null}
      </View>
      <View style={styles.info}>
        <ThemedText style={styles.title} numberOfLines={1}>
          {document.title}
        </ThemedText>
        <ThemedText
          style={[styles.meta, { color: theme.textSecondary }]}
        >
          {pageCount} {pageCount === 1 ? "page" : "pages"} · {formatDate(document.updatedAt)}
        </ThemedText>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    padding: Spacing.cardPadding,
    flex: 1,
  },
  thumbnail: {
    aspectRatio: 1 / 1.414,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
  favoriteIndicator: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    marginTop: Spacing.sm,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
  },
});
