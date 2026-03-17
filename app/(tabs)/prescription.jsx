import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import HeaderPres from "../../components/Prescription/HeaderPresc";
import TablePresc from "../../components/Prescription/TablePresc";

export default function prescription() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderPres />
      <TablePresc />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
});
