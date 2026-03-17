import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import MotivationHeader from "../../components/Motivation/MotivationHeader";
import PDBuddy from "../../components/Motivation/PDBuddy";

export default function motivation() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <MotivationHeader />
      <PDBuddy />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
});
