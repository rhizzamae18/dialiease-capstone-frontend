import {
  View,
  Text,
  Image,
  Pressable,
  Dimensions,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import React from "react";
import Colors from "./../../constants/Colors";
import { Link } from "expo-router";

const { width, height } = Dimensions.get("window");

export default function Index() {
  return (
    <SafeAreaView style={styles.container}>
      <Image
        source={require("./../../assets/images/dialieaseLogo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <View style={styles.textContainer}>
        <Text style={styles.title}>DialiEase</Text>
        <Text style={styles.subtitle}>
          From Home to Health – Dialysis Made Easy.
        </Text>

        <Link href="./" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Get Started</Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    flex: 1,
  },
  logo: {
    width: width * 0.95,
    height: height * 0.35,
    marginTop: height * 0.1,
    marginRight: 20,
  },
  textContainer: {
    padding: 0.5,
    alignItems: "center",
  },
  title: {
    fontFamily: "poppins-exbold",
    fontSize: width * 0.1,
    color: Colors.PRIMARY,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "poppins-exbold",
    fontSize: width * 0.04,
    color: Colors.GREEN,
    textAlign: "center",
    marginTop: 8,
  },
  button: {
    padding: 14,
    marginTop: height * 0.1,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 20,
    width: width * 0.55,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontFamily: "poppins-bold",
    color: Colors.WHITE,
    textAlign: "center",
    fontSize: width * 0.045,
  },
});
