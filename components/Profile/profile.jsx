import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Colors from "../../constants/Colors";
import * as SecureStore from "expo-secure-store";

export default function Profile() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [debugInfo, setDebugInfo] = useState("");

  useEffect(() => {
    // Debug storage on component mount
    // In your Profile component, change the debugStorage function:
    const debugStorage = async () => {
      try {
        const userId = await SecureStore.getItemAsync("userId");
        console.log("Debug - Stored userId:", userId);
        setDebugInfo(`UserID: ${userId}`); // Removed token reference
      } catch (error) {
        console.error("Debug storage error:", error);
      }
    };

    debugStorage();
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      // Get the user ID from SecureStore (assuming you stored it during login)
      const userId = await SecureStore.getItemAsync("userId");
      console.log("Fetching data for user ID:", userId);

      if (!userId) {
        Alert.alert("Error", "User not found. Please login again.");
        router.replace("/login");
        return;
      }

      // For testing, use a placeholder API or your actual backend URL
      const API_BASE_URL = "http://10.79.139.222:3000";

      try {
        console.log("Calling API:", `${API_BASE_URL}/api/user/${userId}`);
        const response = await fetch(`${API_BASE_URL}/api/user/${userId}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("API Response:", data);

        if (data.success) {
          setUser(data.user);
        } else {
          // If API fails, use mock data for demonstration
          console.log("API returned failure, using mock data");
          setUser({
            id: userId,
            fullName: "John Doe",
            email: "john@example.com",
            age: 25,
            address: "123 Sampaguita St, QC",
            imageUrl:
              "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
            createdAt: new Date().toISOString(),
            userLevel: "patient",
          });
        }
      } catch (apiError) {
        console.error("API Error:", apiError);
        // Fallback to mock data if API is not available
        setUser({
          id: userId || "1",
          fullName: "John Doe",
          email: "john@example.com",
          age: 25,
          address: "123 Sampaguita St, QC",
          imageUrl:
            "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
          createdAt: new Date().toISOString(),
          userLevel: "patient",
        });
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      // Fallback to mock data if everything fails
      setUser({
        id: "1",
        fullName: "John Doe",
        email: "john@example.com",
        age: 25,
        address: "123 Sampaguita St, QC",
        imageUrl:
          "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
        createdAt: new Date().toISOString(),
        userLevel: "patient",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Clear stored user data
      await SecureStore.deleteItemAsync("userId");
      await SecureStore.deleteItemAsync("userToken");
      console.log("Logging out...");
      router.replace("/login");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const handleEditProfile = () => {
    router.push("/edit-profile");
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
        <Text style={{ marginTop: 10 }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.LIGHT }}>
      {/* Debug info - you can remove this later */}
      <Text
        style={{
          fontSize: 10,
          color: "gray",
          padding: 10,
          backgroundColor: "#f0f0f0",
        }}
      >
        {/* Debug: {debugInfo} */}
      </Text>

      <View style={styles.container}>
        {/* <Image source={{ uri: user?.imageUrl }} style={styles.profileImage} /> */}
        <Text style={styles.userName}>{user?.fullName}</Text>
        <Text style={styles.userLevel}>
          {user?.userLevel
            ? user.userLevel.charAt(0).toUpperCase() + user.userLevel.slice(1)
            : "User"}
        </Text>

        <TouchableOpacity
          onPress={handleEditProfile}
          style={styles.editProfileBtn}
        >
          <Ionicons name="create-outline" size={16} color={Colors.PRIMARY} />
          <Text style={styles.editProfileText}>Edit Profile</Text>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>
          <View style={styles.infoRow}>
            <FontAwesome name="envelope" size={16} color={Colors.GREEN} />
            <Text style={styles.infoText}>{user?.email}</Text>
          </View>
          {user?.age && (
            <View style={styles.infoRow}>
              <FontAwesome name="calendar" size={16} color={Colors.GREEN} />
              <Text style={styles.infoText}>{user.age} years old</Text>
            </View>
          )}
          {/* <View style={styles.infoRow}>
            <FontAwesome name="map-marker" size={16} color={Colors.GREEN} />
            <Text style={styles.infoText}>{user?.address}</Text>
          </View> */}
          <View style={styles.infoRow}>
            <FontAwesome name="clock-o" size={16} color={Colors.GREEN} />
            <Text style={styles.infoText}>
              Joined on {new Date(user?.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <TouchableOpacity style={styles.settingsRow}>
            <Ionicons name="key-outline" size={16} color={Colors.PRIMARY} />
            <Text style={styles.settingsText}>Change Password</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsRow}>
            <Ionicons
              name="notifications-outline"
              size={16}
              color={Colors.PRIMARY}
            />
            <Text style={styles.settingsText}>Notification Preferences</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <FontAwesome name="sign-out" size={16} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Debug button to check API connection */}
        <TouchableOpacity
          style={[
            styles.logoutButton,
            { backgroundColor: Colors.GREEN, marginTop: 10 },
          ]}
          onPress={fetchUserData}
        >
          <Ionicons name="refresh" size={16} color="#fff" />
          <Text style={styles.logoutText}>Refresh Data</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: Colors.PRIMARY,
    marginTop: -40,
  },
  userName: {
    marginTop: 10,
    fontSize: 18,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  userLevel: {
    marginTop: 5,
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.GREEN,
  },
  editProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  editProfileText: {
    marginLeft: 5,
    fontSize: 14,
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
  },
  section: {
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    width: "100%",
    padding: 20,
    marginTop: 20,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "poppins-semi",
    color: Colors.GREEN,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  infoText: {
    marginLeft: 10,
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  settingsText: {
    marginLeft: 10,
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  logoutButton: {
    marginTop: 30,
    backgroundColor: Colors.DANGER || "#d9534f",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    marginLeft: 10,
    fontSize: 14,
    fontFamily: "poppins-med",
  },
});
