import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";

import LabHeader from "../../components/Lab/LabHeader";
import UploadResult from "../../components/Lab/UploadResult";

export default function lab() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <LabHeader />
      <UploadResult />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
});
