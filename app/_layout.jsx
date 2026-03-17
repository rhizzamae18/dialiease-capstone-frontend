import { LogBox } from "react-native";

// Suppress the Firebase initialization warning
LogBox.ignoreLogs(["Default FirebaseApp is not initialized"]);

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { NotificationProvider } from "../context/NotificationContext.jsx"; // Import the provider

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "poppins-black": require("./../assets/fonts/Poppins-Black.ttf"),
    "poppins-bold": require("./../assets/fonts/Poppins-Bold.ttf"),
    "poppins-exbold": require("./../assets/fonts/Poppins-ExtraBold.ttf"),
    "poppins-reg": require("./../assets/fonts/Poppins-Regular.ttf"),
    "poppins-med": require("./../assets/fonts/Poppins-Medium.ttf"),
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NotificationProvider>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabsstaff)" options={{ headerShown: false }} />
        <Stack.Screen name="login/index" options={{ headerShown: false }} />
        <Stack.Screen name="login/splash" options={{ headerShown: false }} />
        <Stack.Screen name="signup/index" options={{ headerShown: false }} />
        <Stack.Screen
          name="homebuttons/solutionin"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="homebuttons/solutionout"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="homebuttons/checkup"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="homebuttons/queue"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="rightHeader/bell"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="rightHeader/profile"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Records/PatientRecord"
          options={{ headerShown: false }}
        />
      </Stack>
    </NotificationProvider>
  );
}
