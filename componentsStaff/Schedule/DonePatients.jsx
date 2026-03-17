import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextInput,
} from "react-native";
import Colors from "../../constants/Colors";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useRouter } from "expo-router";
import SchedHeader from "../../componentsStaff/Schedule/SchedHeader";

const screenWidth = Dimensions.get("window").width;

const donePatients = [
  {
    hospitalNo: "161301",
    name: "Dela Cruz, Juan A.",
    checkupDate: "2025-03-10",
    confirmationStatus: "Confirmed",
    checkupStatus: "Done",
    claimStatus: "Done",
    assessmentStatus: "Completed",
  },
  {
    hospitalNo: "161302",
    name: "Reyes, Ana B.",
    checkupDate: "2025-03-08",
    confirmationStatus: "Confirmed",
    checkupStatus: "Done",
    claimStatus: "Done",
    assessmentStatus: "Completed",
  },
];

export default function DonePatients() {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [activeTab, setActiveTab] = useState("Done");
  const router = useRouter();

  return (
    <ScrollView style={styles.container}>
      {/* Tabs */}

      {/* Title */}
      <Text style={styles.subTitle}>Completed Check-ups</Text>
      <TextInput
        placeholder="Search Patients by name/hospital no."
        placeholderTextColor={Colors.GRAY}
        style={styles.searchBar}
      />

      {/* List */}
      {donePatients.map((p, idx) => (
        <View key={idx}>
          <TouchableOpacity
            style={styles.patientRow}
            onPress={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
          >
            <Text style={styles.labelText}>
              Hospital Number:{" "}
              <Text style={styles.boldText}>{p.hospitalNo}</Text>
            </Text>
            <Text style={styles.labelText}>
              Patient Name: <Text style={styles.boldText}>{p.name}</Text>
            </Text>
            <Ionicons
              name={expandedIndex === idx ? "chevron-up" : "chevron-down"}
              size={18}
              color={Colors.PRIMARY}
            />
          </TouchableOpacity>

          {expandedIndex === idx && (
            <View style={styles.detailsCard}>
              <Text style={styles.detailRow}>
                Check-up Date:{" "}
                <Text style={styles.highlight}>{p.checkupDate}</Text>
              </Text>

              <Text style={styles.detailRow}>
                Confirmation Status:{" "}
                <Text style={styles.confirmed}>{p.confirmationStatus}</Text>
              </Text>

              <Text style={styles.detailRow}>
                Check-up Status:{" "}
                <Text style={styles.confirmed}>{p.checkupStatus}</Text>
              </Text>

              <Text style={styles.detailRow}>
                Claim Status:{" "}
                <Text style={styles.confirmed}>{p.claimStatus}</Text>
              </Text>

              <Text style={styles.detailRow}>
                Assessment Status:{" "}
                <Text style={styles.confirmed}>{p.assessmentStatus}</Text>
              </Text>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: Colors.BGWHITE,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  tab: {
    flex: 1,
    borderBottomWidth: 2,
    borderColor: "transparent",
    paddingVertical: 10,
    alignItems: "center",
  },
  activeTab: {
    borderBottomColor: Colors.PRIMARY,
  },
  tabText: {
    fontFamily: "poppins-med",
    fontSize: 11,
    color: Colors.GRAY,
  },
  activeTabText: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
  },
  subTitle: {
    fontFamily: "poppins-bold",
    fontSize: 12,
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  searchBar: {
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 10,
    fontSize: 11,
    fontFamily: "poppins-med",
    marginBottom: 20,
    color: Colors.PRIMARY,
  },
  patientRow: {
    backgroundColor: Colors.WHITE,
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    borderBottomWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  labelText: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  boldText: {
    fontFamily: "poppins-bold",
  },
  detailsCard: {
    backgroundColor: Colors.WHITE,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderColor: Colors.GRAY,
    borderWidth: 1,
  },
  detailRow: {
    fontFamily: "poppins-med",
    fontSize: 11,
    marginBottom: 8,
    color: Colors.PRIMARY,
  },
  confirmed: {
    color: Colors.GREEN,
    fontFamily: "poppins-bold",
  },
  highlight: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
});
