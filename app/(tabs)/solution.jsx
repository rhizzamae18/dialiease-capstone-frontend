import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import HeaderStock from "../../components/Stock/HeaderStock";
import TableStock from "../../components/Stock/TableStock";

export default function solution() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderStock />
      <TableStock />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
});
