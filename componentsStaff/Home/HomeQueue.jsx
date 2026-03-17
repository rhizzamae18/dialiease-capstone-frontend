import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { FontAwesome5, Feather } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import Header from "../../components/Checkup/Header";

const screenWidth = Dimensions.get("window").width;

export default function PDComplications() {
  return (
    <ScrollView style={{ backgroundColor: Colors.LIGHT_GRAY }}>
      {/* Patient Queue */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Queue</Text>
        <View style={styles.card}>
          {/* Schedule Confirmation */}
          <View style={styles.progressBox}>
            <Text style={styles.progressLabel}>Schedule Confirmation</Text>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBar, { width: "100%" }]} />
            </View>
            <Text style={styles.progressInfo}>
              80+ Patients Confirmed (100%)
            </Text>
          </View>

          {/* Assessment */}
          <View style={styles.progressBox}>
            <Text style={styles.progressLabel}>Assessment</Text>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBar, { width: "50%" }]} />
            </View>
            <Text style={styles.progressInfo}>
              40 out of 80 patients assessed (50%)
            </Text>
          </View>

          {/* Check-up */}
          <View style={styles.progressBox}>
            <Text style={styles.progressLabel}>Check-up</Text>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBar, { width: "6.25%" }]} />
            </View>
            <Text style={styles.progressInfo}>
              5 out of 80 patients finished (6.25%)
            </Text>
          </View>
          {/* <View>
            <Text style={styles.viewText}>View All</Text>
          </View> */}
        </View>
      </View>

      {/* Patients with Possible Complications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Patients with possible PD complications
        </Text>
        <View style={styles.card}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableText, { flex: 1, textAlign: "center" }]}>
              Patient Hospital No.
            </Text>
            <Text style={[styles.tableText, { flex: 2, textAlign: "center" }]}>
              Reason
            </Text>
            <Text style={[styles.tableText, { flex: 1, textAlign: "center" }]}>
              Actions
            </Text>
          </View>

          {/* Table Row */}
          <View style={styles.tableRow}>
            <Text
              style={[styles.tableRowText, { flex: 1, textAlign: "center" }]}
            >
              182767
            </Text>
            <Text
              style={[styles.tableRowText, { flex: 2, textAlign: "center" }]}
            >
              Persistent water retention
            </Text>
            <View style={[styles.actions, { flex: 1 }]}>
              <TouchableOpacity>
                <FontAwesome5
                  name="file-medical"
                  size={18}
                  color={Colors.PRIMARY}
                />
              </TouchableOpacity>
              <TouchableOpacity style={{ marginLeft: 15 }}>
                <Feather name="phone-call" size={18} color={Colors.PRIMARY} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  viewText: {
    fontSize: 10,
    fontFamily: "poppins",
    color: Colors.GREEN,
    textAlign: "right",
  },
  card: {
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 20,
    elevation: 2,
  },
  progressBox: {
    marginBottom: 15,
  },
  progressLabel: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  progressBarBackground: {
    width: "100%",
    height: 10,
    backgroundColor: "#e6e6e6",
    borderRadius: 10,
    marginTop: 5,
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.GREEN,
    borderRadius: 10,
  },
  progressInfo: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.GRAY,
    marginTop: 5,
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: Colors.PRIMARY,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  tableText: {
    fontSize: 12,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  tableRowText: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
