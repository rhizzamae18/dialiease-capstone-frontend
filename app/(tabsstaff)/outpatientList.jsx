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
import OutpatientHeader from "../../componentsStaff/OutpatientList/OutpatientHeader";
import Outpatientlist from "../../componentsStaff/OutpatientList/Outpatientlist";

const OutPatientList = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <OutpatientHeader />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Outpatientlist />
      </ScrollView>
    </SafeAreaView>
  );
};

export default OutPatientList;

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
