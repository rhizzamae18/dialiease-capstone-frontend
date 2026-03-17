import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import SchedHeader from "../../componentsStaff/Schedule/SchedHeader";
import SchedTable from "../../componentsStaff/Schedule/SchedTable";

const PatientSchedule = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <SchedHeader />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SchedTable />
      </ScrollView>
    </SafeAreaView>
  );
};

export default PatientSchedule;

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
