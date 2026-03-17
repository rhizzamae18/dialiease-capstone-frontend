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

const requests = [
  {
    hospitalNo: "161305",
    name: "Torres, Luis C.",
    originalDate: "2025-03-09",
    requestedDate: "2025-03-20",
    reason: "Conflict with dialysis schedule",
    status: "Pending",
  },
  {
    hospitalNo: "161306",
    name: "Garcia, Clara M.",
    originalDate: "2025-03-10",
    requestedDate: "2025-03-21",
    reason: "Family emergency",
    status: "Pending",
  },
];

export default function ReschedRequests() {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [activeTab, setActiveTab] = useState("Re-Schedule");
  const router = useRouter();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.subTitle}>Re-Schedule Requests</Text>
      <TextInput
        placeholder="Search Patients by name/hospital no."
        placeholderTextColor={Colors.GRAY}
        style={styles.searchBar}
      />

      {requests.map((r, idx) => (
        <View key={idx}>
          <TouchableOpacity
            style={styles.patientRow}
            onPress={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
          >
            <Text style={styles.labelText}>
              Hospital Number:{" "}
              <Text style={styles.boldText}>{r.hospitalNo}</Text>
            </Text>
            <Text style={styles.labelText}>
              Patient Name: <Text style={styles.boldText}>{r.name}</Text>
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
                Original Check-up Date:{" "}
                <Text style={styles.value}>{r.originalDate}</Text>
              </Text>
              <Text style={styles.detailRow}>
                Requested New Date:{" "}
                <Text style={styles.value}>{r.requestedDate}</Text>
              </Text>
              <Text style={styles.detailRow}>
                Reason: <Text style={styles.value}>{r.reason}</Text>
              </Text>
              <Text style={styles.detailRow}>
                Status:{" "}
                <Text style={[styles.value, { color: Colors.YELLOW }]}>
                  {r.status}
                </Text>
              </Text>

              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.acceptBtn}>
                  <Text style={styles.btnText}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn}>
                  <Text style={styles.btnText}>Reject</Text>
                </TouchableOpacity>
              </View>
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
  value: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  acceptBtn: {
    backgroundColor: Colors.GREEN,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 10,
  },
  rejectBtn: {
    backgroundColor: Colors.YELLOW,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  btnText: {
    color: Colors.WHITE,
    fontSize: 11,
    fontFamily: "poppins-bold",
  },
});
