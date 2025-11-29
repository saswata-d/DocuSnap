import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import DocumentListScreen from "@/screens/DocumentListScreen";
import DocumentEditorScreen from "@/screens/DocumentEditorScreen";
import CameraCaptureScreen from "@/screens/CameraCaptureScreen";
import PageEditorScreen from "@/screens/PageEditorScreen";
import SettingsScreen from "@/screens/SettingsScreen";

export type Document = {
  id: string;
  title: string;
  pages: Page[];
  createdAt: Date;
  updatedAt: Date;
  isFavorite: boolean;
};

export type Page = {
  id: string;
  uri: string;
  originalUri: string;
  rotation: 0 | 90 | 180 | 270;
  filter: "original" | "document" | "photo";
  cropCoordinates?: {
    topLeft: { x: number; y: number };
    topRight: { x: number; y: number };
    bottomLeft: { x: number; y: number };
    bottomRight: { x: number; y: number };
  };
};

export type RootStackParamList = {
  DocumentList: undefined;
  DocumentEditor: { documentId: string };
  CameraCapture: { documentId?: string };
  PageEditor: { documentId: string; pageId: string };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="DocumentList"
        component={DocumentListScreen}
        options={{
          headerTitle: () => <HeaderTitle title="ReDoc" />,
        }}
      />
      <Stack.Screen
        name="DocumentEditor"
        component={DocumentEditorScreen}
        options={{
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
          headerTitle: "Document",
        }}
      />
      <Stack.Screen
        name="CameraCapture"
        component={CameraCaptureScreen}
        options={{
          headerShown: false,
          presentation: "fullScreenModal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="PageEditor"
        component={PageEditorScreen}
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
          headerTitle: "Settings",
        }}
      />
    </Stack.Navigator>
  );
}
