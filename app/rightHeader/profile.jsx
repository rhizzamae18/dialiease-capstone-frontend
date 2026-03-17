import { StyleSheet, Text, View, SafeAreaView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import Profile from "../../components/Profile/profile";
import HeaderProfile from "../../components/Profile/HeaderProfile";

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderProfile />
      <Profile />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
});
