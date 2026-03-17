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
import Colors from "../../constants/Colors";
import Header from "../../componentsStaff/Home/Header";
import HomeHeader from "../../componentsStaff/Home/HomeHeader";
import HomeQueue from "../../componentsStaff/Home/HomeQueue";

const Home = () => {
  const params = useLocalSearchParams();
  const userName = params.userName || "User";

  return (
    <SafeAreaView style={styles.safeArea}>
      <HomeHeader />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Header userName={userName} />
        <HomeQueue />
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
