import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import HeaderContact from "../../components/Contacts/HeaderContact";
import PDContacts from "../../components/Contacts/PDContacts";

export default function contact() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderContact />
      <PDContacts />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
});
