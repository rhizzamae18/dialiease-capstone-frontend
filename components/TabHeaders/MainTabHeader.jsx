import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Colors from "../../constants/Colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import TabHeaderHome from "../TabHeaders/TabHeaderHome";

const { width, height } = Dimensions.get("window");

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function MainTabHeader({ userId }) {
  const router = useRouter();
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [patientStatus, setPatientStatus] = useState("");
  const [fluidAlert, setFluidAlert] = useState(false);
  const hasCheckedFluidBalance = useRef(false);

  // Always use Asia/Manila time zone for date and time
  const today = new Date();
  const day = today.toLocaleString("en-US", {
    weekday: "long",
    timeZone: "Asia/Manila",
  });
  const date = today.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
  const time = today.toLocaleTimeString("en-US", {
    timeZone: "Asia/Manila",
    hour12: true,
    hour: "2-digit",
    minute: "2-digit",
  });

  // Load saved patient status on component mount
  useEffect(() => {
    fetchPatientStatus();
  }, []);

  // Fetch patient's current status
  const fetchPatientStatus = async () => {
    try {
      const response = await fetch(
        `http://10.79.139.222:3000/api/patients/status/${userId}`
      );
      const data = await response.json();

      if (data.success) {
        setPatientStatus(data.status);
      }
    } catch (error) {
      console.error("Error fetching patient status:", error);
    }
  };

  // Check for positive fluid balances
  const checkFluidBalance = async () => {
    if (!userId || hasCheckedFluidBalance.current) return;

    try {
      const response = await fetch(
        `http://10.79.139.222:3000/api/treatments/balance/${userId}`
      );
      const data = await response.json();

      if (data.success && data.allPositive) {
        setFluidAlert(true);
      } else {
        setFluidAlert(false);
      }

      hasCheckedFluidBalance.current = true;
    } catch (error) {
      console.error("Error checking fluid balance:", error);
    }
  };

  // Update patient status
  const updatePatientStatus = async (newStatus) => {
    try {
      const response = await fetch(
        `http://10.79.139.222:3000/api/patients/status/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setPatientStatus(newStatus);
        setShowStatusModal(false);
      }
    } catch (error) {
      console.error("Error updating patient status:", error);
      Alert.alert("Error", "Failed to update status");
    }
  };

  // Check fluid balance regularly
  useEffect(() => {
    checkFluidBalance();

    // Check every 6 hours
    const intervalId = setInterval(() => {
      hasCheckedFluidBalance.current = false;
      checkFluidBalance();
    }, 6 * 60 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [userId]);

  const handleProfilePress = () => {
    router.push("rightHeader/profile");
  };

  const handleStatusPress = () => {
    Alert.alert(
      "Current Status",
      `Your current status is: ${
        patientStatus === "InEmergency"
          ? "Emergency"
          : patientStatus === "AtHome"
          ? "At Home"
          : "Unknown"
      }`,
      [
        {
          text: "Change Status",
          onPress: () => setShowStatusModal(true),
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  const handleFluidAlertPress = () => {
    Alert.alert(
      "Fluid Retention/Infection Alert",
      "Possible infection and fluid retention detected. Recommended to go to emergency department.",
      [
        {
          text: "OK",
          style: "default",
        },
      ]
    );
  };

  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <View style={styles.headerLogoRow}>
          <Image
            source={require("../../assets/images/dialieaseLogo.png")}
            style={styles.logoImage}
          />
          <Text style={styles.appTitle}>DialiEase</Text>
        </View>
        <TabHeaderHome />
      </View>

      <View style={styles.rightIcons}>
        {/* Fluid Alert Icon */}
        {fluidAlert && (
          <TouchableOpacity
            onPress={handleFluidAlertPress}
            style={styles.alertIcon}
          >
            <MaterialIcons name="warning" size={20} color={Colors.RED} />
          </TouchableOpacity>
        )}

        {/* Emergency Status Icon */}
        <TouchableOpacity onPress={handleStatusPress} style={styles.statusIcon}>
          <MaterialIcons
            name="medical-services"
            size={20}
            color={patientStatus === "InEmergency" ? Colors.RED : Colors.GREEN}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleProfilePress}>
          {/* Placeholder profile image */}
          <Image
            source={require("../../assets/images/default-profile.jpg")}
            style={styles.profileImage}
          />
        </TouchableOpacity>
      </View>

      {/* Status Update Modal */}
      <Modal
        visible={showStatusModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.statusModal}>
            <Text style={styles.modalTitle}>Update Your Status</Text>

            <TouchableOpacity
              style={[
                styles.statusOption,
                patientStatus === "AtHome" && styles.selectedStatus,
              ]}
              onPress={() => updatePatientStatus("AtHome")}
            >
              <MaterialIcons
                name="home"
                size={24}
                color={
                  patientStatus === "AtHome" ? Colors.PRIMARY : Colors.DARK_GRAY
                }
              />
              <Text style={styles.statusOptionText}>At Home</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusOption,
                patientStatus === "InEmergency" && styles.selectedStatus,
              ]}
              onPress={() => updatePatientStatus("InEmergency")}
            >
              <MaterialIcons
                name="emergency"
                size={24}
                color={
                  patientStatus === "InEmergency"
                    ? Colors.RED
                    : Colors.DARK_GRAY
                }
              />
              <Text style={styles.statusOptionText}>In Emergency</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowStatusModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 10,
    width: "100%",
    backgroundColor: Colors.BGWHITE,
  },
  headerLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoImage: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  appTitle: {
    fontFamily: "poppins-exbold",
    fontSize: 12,
    color: Colors.PRIMARY,
  },
  headerDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 5,
    marginLeft: 5,
    flexWrap: "wrap",
  },
  headerText: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    fontSize: 14,
    paddingTop: 5,
  },
  headerDate: {
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
    fontSize: 10,
    marginLeft: 15,
    marginTop: 5,
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 10,
  },
  alertIcon: {
    padding: 5,
  },
  statusIcon: {
    padding: 5,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 99,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  statusModal: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    width: "80%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.PRIMARY,
    marginBottom: 20,
    textAlign: "center",
  },
  statusOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY,
    borderRadius: 8,
    marginBottom: 10,
  },
  selectedStatus: {
    backgroundColor: Colors.LIGHT_BLUE,
    borderColor: Colors.PRIMARY,
  },
  statusOptionText: {
    marginLeft: 15,
    fontSize: 16,
    color: Colors.DARK_GRAY,
  },
  closeButton: {
    backgroundColor: Colors.PRIMARY,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  closeButtonText: {
    color: Colors.WHITE,
    fontSize: 16,
    fontWeight: "bold",
  },
});
