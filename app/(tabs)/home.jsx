// In your Home.jsx
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ScrollView,
  Local,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import Header from "../../components/Home/Header";
import Colors from "../../constants/Colors";
import Board from "../../components/Home/Board";
import Treatment from "../../components/Home/Treatment";
import Tips from "../../components/Home/Tips";
import ImageSlider from "../../components/Home/ImageSlider";
import HomeHeader from "../../components/Home/HomeHeader";

const Home = () => {
  const params = useLocalSearchParams(); // ✅ now it's valid
  const userName = params.userName || "User";
  const userId = params.userId || "1"; // Get userId from params or use a default

  const imageAssets = [
    require("./../../assets/images/slide1.png"),
    require("./../../assets/images/slide2.png"),
    require("./../../assets/images/slide3.png"),
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <HomeHeader userId={userId} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Header userName={userName} userId={userId} />
        <Tips />
        <ImageSlider images={imageAssets} />
        {/* <Board /> */}
        {/* <Treatment /> */}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
    backgroundColor: Colors.BGWHITE,
  },
});
