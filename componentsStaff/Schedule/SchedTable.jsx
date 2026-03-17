import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Colors from "../../constants/Colors";
import DonePatients from "./DonePatients";
import ReschedRequests from "./ReSchedRequests";
import { useNavigation } from "@react-navigation/native";

// import your other tab components here
// import DonePatients from "./DonePatients";
// import ReschedRequests from "./ReschedRequests";

const screenWidth = Dimensions.get("window").width;

const patients = [
  {
    hospitalNo: "161397",
    name: "Lusuegro, Miguel A.",
    checkupDate: "2025-03-11",
    checkupStatus: "Pending",
    confirmationStatus: "Confirmed",
    claimStatus: "Pending",
    assessmentStatus: "Pending",
  },
  {
    hospitalNo: "161398",
    name: "Santos, Maria B.",
    checkupDate: "2025-03-12",
    checkupStatus: "Pending",
    confirmationStatus: "Confirmed",
    claimStatus: "Pending",
    assessmentStatus: "Pending",
  },
];

export default function SchedTable() {
  const [expanded, setExpanded] = useState(null);
  const [activeTab, setActiveTab] = useState("Scheduled");
  const navigation = useNavigation();

  const renderScheduled = () => (
    <>
      <Text style={styles.subTitle}>Today's Scheduled Patients</Text>
      <TextInput
        placeholder="Search Patients by name/hospital no."
        placeholderTextColor={Colors.GRAY}
        style={styles.searchBar}
      />

      {patients.map((p, idx) => (
        <View key={idx}>
          <TouchableOpacity
            style={styles.patientRow}
            onPress={() => setExpanded(expanded === idx ? null : idx)}
          >
            <Text style={styles.labelText}>
              Hospital Number:{" "}
              <Text style={styles.boldText}>{p.hospitalNo}</Text>
            </Text>
            <Text style={styles.labelText}>
              Patient Name: <Text style={styles.boldText}>{p.name}</Text>
            </Text>
            <Ionicons
              name={expanded === idx ? "chevron-up" : "chevron-down"}
              size={18}
              color={Colors.PRIMARY}
            />
          </TouchableOpacity>

          {expanded === idx && (
            <View style={styles.detailsCard}>
              <Text style={styles.detailRow}>
                Check-up Date:{" "}
                <Text style={styles.highlight}>{p.checkupDate}</Text>
              </Text>

              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Check-up Status: </Text>
                <Text style={styles.statusPending}>{p.checkupStatus}</Text>
                <TouchableOpacity style={styles.statusBtn}>
                  <Text style={styles.statusBtnText}>Done</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Confirmation Status: </Text>
                <Text style={styles.statusConfirmed}>
                  {p.confirmationStatus}
                </Text>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Claim Status: </Text>
                <Text style={styles.statusPending}>{p.claimStatus}</Text>
                <TouchableOpacity style={styles.statusBtn}>
                  <Text style={styles.statusBtnText}>Done</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Assessment Status: </Text>
                <Text style={styles.statusPending}>{p.assessmentStatus}</Text>
                <TouchableOpacity
                  style={styles.recordsBtn}
                  onPress={() => navigation.navigate("Records/PatientRecord")}
                >
                  <Text style={styles.statusBtnText}>View Records</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      ))}
    </>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabs}>
        {["Scheduled", "Done", "Re-Schedule"].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab === "Scheduled"
                ? "Scheduled Patients"
                : tab === "Done"
                ? "Done Patients"
                : "Re-Schedule Requests"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      {activeTab === "Scheduled" && renderScheduled()}
      {activeTab === "Done" && <DonePatients />}

      {activeTab === "Re-Schedule" && <ReschedRequests />}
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
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tab: {
    flex: 1,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    paddingVertical: 10,
    alignItems: "center",
  },
  activeTab: {
    borderBottomColor: Colors.GREEN,
  },
  tabText: {
    fontFamily: "poppins-med",
    fontSize: 11,
    color: Colors.GRAY,
  },
  activeTabText: {
    color: Colors.GREEN,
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
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  statusPending: {
    color: Colors.YELLOW,
    fontFamily: "poppins-bold",
    fontSize: 11,
  },
  statusConfirmed: {
    color: Colors.GREEN,
    fontFamily: "poppins-bold",
    fontSize: 11,
  },
  highlight: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  statusBtn: {
    marginLeft: 10,
    backgroundColor: Colors.GREEN,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  recordsBtn: {
    marginLeft: 10,
    backgroundColor: Colors.GREEN,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusBtnText: {
    color: Colors.WHITE,
    fontSize: 10,
    fontFamily: "poppins-bold",
  },
});
