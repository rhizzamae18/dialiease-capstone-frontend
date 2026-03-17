import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Alert,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "./../../constants/Colors";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useContext } from "react";
import { NotificationContext } from "./../../context/NotificationContext.jsx";

const LogInScreen = () => {
  const { setUser } = useContext(NotificationContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setKeyboardVisible(true);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const handleEmailPasswordLogin = async () => {
    if (!email || !password) {
      Alert.alert("Login Failed", "Please enter email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://10.79.139.222:3000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        await SecureStore.setItemAsync("userId", data.user.id.toString());
        setUser(data.user.id.toString());
        console.log("User ID stored:", data.user.id);

        Alert.alert("Login Success", `Welcome, ${data.user.first_name}`);

        router.replace({
          pathname: data.user.level === "patient" ? "/home" : "/homeStaff",
          params: {
            userName: data.user.first_name,
            userEmail: data.user.email,
            userId: data.user.id.toString(),
          },
        });
      } else {
        Alert.alert("Login Failed", data.message || "Invalid credentials");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not connect to server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* Logo at the very top */}
      <View style={styles.logoContainer}>
        <Image
          source={require("./../../assets/images/logowhite.png")}
          style={styles.logo}
        />
      </View>

      {/* Login Panel Image with conditional opacity */}
      <View style={styles.imageContainer}>
        <Image
          source={require("./../../assets/images/logincuate.png")}
          style={[
            styles.loginPanelImage,
            { opacity: isKeyboardVisible ? 0.1 : 1 },
          ]}
        />
      </View>

      {/* Form Section */}
      <View
        style={[
          styles.formSection,
          isKeyboardVisible && styles.formSectionKeyboardActive,
        ]}
      >
        <Text style={styles.title}>Sign In</Text>

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#4a5da5" />
          <TextInput
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            style={styles.input}
            keyboardType="email-address"
            textContentType="emailAddress"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#4a5da5" />
          <TextInput
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            style={styles.input}
            textContentType="password"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#7a7a7a"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.signInButton, isLoading && styles.disabledButton]}
          onPress={handleEmailPasswordLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.WHITE} />
          ) : (
            <Text style={styles.signInText}>Sign In</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#395886",
  },
  logoContainer: {
    position: "absolute",
    top: 30,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 2,
  },
  logo: {
    width: 60,
    height: 60,
    resizeMode: "contain",
  },
  imageContainer: {
    position: "absolute",
    top: "7%",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 1,
  },
  loginPanelImage: {
    width: "80%",
    height: 320,
    resizeMode: "contain",
  },
  formSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.WHITE,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 25,
    paddingTop: 80,
    paddingBottom: 40,
    height: "70%",
  },
  formSectionKeyboardActive: {
    paddingTop: 40, // Reduce top padding when keyboard is active
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    color: Colors.PRIMARY,
    fontFamily: "poppins-exbold",
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#A8B8DA",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    width: "100%",
    height: 50,
    backgroundColor: Colors.WHITE,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    marginLeft: 10,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  signInButton: {
    backgroundColor: "#395886",
    width: "100%",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  disabledButton: {
    opacity: 0.7,
  },
  signInText: {
    color: Colors.WHITE,
    fontSize: 16,
    fontFamily: "poppins-bold",
  },
});

export default LogInScreen;
