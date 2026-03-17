import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import Header from "../../components/Checkup/Header";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";

const screenWidth = Dimensions.get("window").width;
const API_BASE_URL = "http://10.79.139.222:3000"; // your server IP

// Average time per check-up in minutes
const AVG_CHECKUP_TIME = 15;

export default function Checkup() {
  const router = useRouter();

  const [userId, setUserId] = useState(null);
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(null);
  const [queueData, setQueueData] = useState({
    currentCheckup: 4,
    waitingQueue: [5, 6, 7],
    userPosition: 10,
  });
  const [isToday, setIsToday] = useState(false);
  const [estimatedWait, setEstimatedWait] = useState(null);

  // Load userId from SecureStore
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const storedId = await SecureStore.getItemAsync("userId");
        console.log("Retrieved userId from storage:", storedId);
        if (storedId) {
          setUserId(storedId);
        } else {
          console.warn("No userId found → redirect to login");
          router.replace("/login");
        }
      } catch (err) {
        console.error("Error reading userId from SecureStore:", err);
        setError("Could not read user session");
        setLoading(false);
      }
    };

    loadUserId();
  }, []);

  // Fetch data once userId is loaded
  useEffect(() => {
    if (!userId) return;
    fetchScheduleData(userId);
    fetchQueueData(userId);
  }, [userId]);

  // Check if today is the scheduled date
  useEffect(() => {
    if (scheduleData?.appointment_date) {
      const today = new Date();
      const appointmentDate = new Date(scheduleData.appointment_date);

      // Compare only year, month, and day (ignore time)
      const isSameDay =
        today.getFullYear() === appointmentDate.getFullYear() &&
        today.getMonth() === appointmentDate.getMonth() &&
        today.getDate() === appointmentDate.getDate();

      setIsToday(isSameDay);
    }
  }, [scheduleData]);

  // Calculate estimated wait time when queue data changes
  useEffect(() => {
    if (queueData.userPosition && queueData.currentCheckup) {
      const positionDifference =
        queueData.userPosition - queueData.currentCheckup;

      if (positionDifference > 0) {
        const estimatedMinutes = positionDifference * AVG_CHECKUP_TIME;
        setEstimatedWait(estimatedMinutes);
      } else {
        setEstimatedWait(0);
      }
    }
  }, [queueData]);

  const fetchScheduleData = async (id) => {
    try {
      setLoading(true);
      setError(null);

      console.log("Fetching schedule for user:", id);
      const response = await fetch(`${API_BASE_URL}/api/schedule/${id}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      console.log("Response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.schedule) {
        console.log("Schedule data received:", data.schedule);
        setScheduleData(data.schedule);
      } else {
        console.log("No upcoming appointments found");
        setScheduleData(null);
      }
    } catch (error) {
      console.error("Error fetching schedule:", error);
      setError(error.message);
      // fallback demo data
      setScheduleData({
        appointment_date: "2025-04-17T09:00:00Z",
        confirmation_status: "Pending",
        queuing_ID: 10,
        checkup_remarks:
          "Alert: Your number will be called soon. Please be present at the CAPD Department",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchQueueData = async (id) => {
    try {
      // In a real app, you would fetch this from your API
      // For now, using mock data
      setQueueData({
        currentCheckup: 4,
        waitingQueue: [5, 6, 7],
        userPosition: scheduleData?.queuing_ID || 10,
      });
    } catch (error) {
      console.error("Error fetching queue data:", error);
      setQueueData({
        currentCheckup: 4,
        waitingQueue: [5, 6, 7],
        userPosition: 10,
      });
    }
  };

  const confirmAppointment = async (id) => {
    try {
      setConfirming(true);

      const response = await fetch(
        `${API_BASE_URL}/api/schedule/confirm/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert("Success", "Appointment confirmed successfully!");
        // Refresh the schedule data to show updated status
        fetchScheduleData(id);
      } else {
        Alert.alert("Error", data.message || "Failed to confirm appointment");
      }
    } catch (error) {
      console.error("Error confirming appointment:", error);
      Alert.alert("Error", "Failed to confirm appointment. Please try again.");
    } finally {
      setConfirming(false);
    }
  };

  const getQueueNumber = async () => {
    if (!isToday) {
      Alert.alert(
        "Not Your Check-up Day",
        "You can only get a queue number on your scheduled check-up date."
      );
      return;
    }

    try {
      // Call your API to get a queue number
      const response = await fetch(`${API_BASE_URL}/api/queue`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          appointmentDate: scheduleData?.appointment_date,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          "Queue Number Assigned",
          `Your queue number is: ${data.queueNumber}`
        );
        // Refresh data to show the new queue number
        fetchScheduleData(userId);
        fetchQueueData(userId);
      } else {
        Alert.alert("Error", data.message || "Failed to get queue number");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to get queue number. Please try again.");
    }
  };

  // format helpers
  const formatDate = (dateString) => {
    if (!dateString) return "Not scheduled";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Loading state
  if (loading) {
    return (
      <ScrollView style={{ backgroundColor: "#F5F8FC" }}>
        <Header />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
          <Text style={styles.loadingText}>
            {userId ? "Loading schedule data..." : "Checking user session..."}
          </Text>
        </View>
      </ScrollView>
    );
  }

  // Error state
  if (error) {
    return (
      <ScrollView style={{ backgroundColor: "#F5F8FC" }}>
        <Header />
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {error}. Using demo data if available.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: "#F5F8FC" }}>
      <Header />

      {/* Top Row */}
      <View style={styles.topRow}>
        <View style={styles.topBox}>
          <Text style={styles.smallLabel}>Check-up Schedule:</Text>
          {scheduleData ? (
            <>
              <Text style={styles.boldDate}>
                {formatDate(scheduleData.appointment_date)}
              </Text>
              <Text style={styles.smallLabel}>Status:</Text>
              <Text
                style={[
                  styles.boldStatus,
                  {
                    color:
                      scheduleData.confirmation_status === "confirmed"
                        ? Colors.GREEN
                        : scheduleData.confirmation_status === "pending"
                        ? Colors.ORANGE
                        : Colors.YELLOW,
                  },
                ]}
              >
                {scheduleData.confirmation_status}
              </Text>

              {/* Show confirm button if pending */}
              {scheduleData.confirmation_status === "pending" && (
                <TouchableOpacity
                  style={[
                    styles.confirmButton,
                    confirming && styles.disabledButton,
                  ]}
                  onPress={() => confirmAppointment(userId)}
                  disabled={confirming}
                >
                  {confirming ? (
                    <ActivityIndicator size="small" color={Colors.WHITE} />
                  ) : (
                    <Text style={styles.confirmText}>Confirm Appointment</Text>
                  )}
                </TouchableOpacity>
              )}
            </>
          ) : (
            <Text style={styles.noScheduleText}>No scheduled check-up</Text>
          )}
        </View>

        <View style={[styles.topBox, styles.alertBox]}>
          <Text style={styles.alertText}>
            {scheduleData?.checkup_remarks ||
              "Please be ready, if your number is close."}
          </Text>
        </View>
      </View>

      {/* Queue Section - Only show if user has a queue number or it's their check-up day */}
      {(scheduleData?.queuing_ID || isToday) && (
        <>
          {/* Section Title */}
          <Text style={styles.sectionTitle}>
            Here's your position in the Check-up Queue:
          </Text>

          {/* Big Queue Number */}
          <View style={styles.bigNumberBox}>
            <Text style={styles.label}>YOUR CHECK-UP NUMBER</Text>
            <Text style={styles.bigNumber}>
              {scheduleData?.queuing_ID || "Not assigned yet"}
            </Text>

            {/* Get Queue Button - Only show if no queue number but it's the scheduled day */}
            {isToday && !scheduleData?.queuing_ID && (
              <TouchableOpacity
                style={styles.getQueueButton}
                onPress={getQueueNumber}
              >
                <Text style={styles.getQueueText}>Get Queue Number</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Estimated Wait Time */}
          {estimatedWait !== null && scheduleData?.queuing_ID && (
            <View style={styles.estimateBox}>
              <Text style={styles.estimateLabel}>Estimated Wait Time:</Text>
              <Text style={styles.estimateTime}>
                {estimatedWait === 0
                  ? "You're next!"
                  : `Approximately ${estimatedWait} minutes`}
              </Text>
              <Text style={styles.estimateNote}>
                Based on average {AVG_CHECKUP_TIME} minutes per check-up
              </Text>
            </View>
          )}

          {/* Currently in Check-up */}
          <View style={styles.centerBoxWrapper}>
            <Text style={styles.subTitle}>Currently in Check-up</Text>
            <View style={styles.centerBox}>
              <Text style={styles.centerNumber}>
                {queueData.currentCheckup}
              </Text>
            </View>
          </View>

          {/* Waiting Queue */}
          <View style={styles.waitingSection}>
            <Text style={styles.subTitle}>
              Waiting in{" "}
              <Text style={{ fontFamily: "poppins-bold" }}>Check-up</Text> Queue
            </Text>
            <View style={styles.queueRow}>
              {queueData.waitingQueue.map((num) => (
                <View
                  style={[
                    styles.queueBox,
                    num === scheduleData?.queuing_ID && styles.userQueueBox,
                  ]}
                  key={num}
                >
                  <Text
                    style={[
                      styles.queueText,
                      num === scheduleData?.queuing_ID && styles.userQueueText,
                    ]}
                  >
                    {num}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Refresh Button */}
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => {
              fetchScheduleData(userId);
              fetchQueueData(userId);
            }}
          >
            <Text style={styles.refreshText}>Refresh Queue Status</Text>
          </TouchableOpacity>
        </>
      )}

      {/* Message if not check-up day and no queue number */}
      {!isToday && !scheduleData?.queuing_ID && (
        <View style={styles.notTodayBox}>
          <Text style={styles.notTodayText}>
            Your next check-up is on{" "}
            {formatDate(scheduleData?.appointment_date)}.{"\n\n"}You can view
            your queue number here on that day.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ... your existing styles ...
  confirmButton: {
    backgroundColor: Colors.GREEN,
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: Colors.LIGHT_GRAY,
  },
  confirmText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },
  getQueueButton: {
    backgroundColor: Colors.PRIMARY,
    padding: 10,
    borderRadius: 6,
    marginTop: 10,
    alignItems: "center",
  },
  getQueueText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },
  estimateBox: {
    backgroundColor: Colors.WHITE,
    margin: 15,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  estimateLabel: {
    fontSize: 14,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    marginBottom: 5,
  },
  estimateTime: {
    fontSize: 18,
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
    marginBottom: 5,
  },
  estimateNote: {
    fontSize: 10,
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    textAlign: "center",
  },
  notTodayBox: {
    backgroundColor: Colors.WHITE,
    margin: 20,
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 150,
  },
  notTodayText: {
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    textAlign: "center",
    lineHeight: 20,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    marginTop: 20,
    gap: 10,
  },
  topBox: {
    flex: 1,
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    padding: 12,
    justifyContent: "center",
    minHeight: 120,
  },
  smallLabel: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    textAlign: "center",
  },
  boldDate: {
    fontSize: 14,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    textAlign: "center",
    marginVertical: 4,
  },
  boldTime: {
    fontSize: 13,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    textAlign: "center",
    marginVertical: 2,
  },
  boldStatus: {
    fontSize: 13,
    fontFamily: "poppins-bold",
    textAlign: "center",
    marginTop: 2,
  },
  alertBox: {
    backgroundColor: "#FFF8E5",
    borderWidth: 1,
    borderColor: "#FFEBB2",
  },
  alertText: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: "#D9822B",
    textAlign: "center",
  },
  noScheduleText: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.GRAY,
    textAlign: "center",
    marginTop: 10,
  },
  sectionTitle: {
    fontFamily: "poppins-med",
    fontSize: 13,
    marginTop: 25,
    textAlign: "center",
    color: Colors.PRIMARY,
  },
  bigNumberBox: {
    marginTop: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 20,
    width: screenWidth * 0.6,
    alignSelf: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
  label: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.WHITE,
  },
  bigNumber: {
    fontSize: 48,
    fontFamily: "poppins-bold",
    color: Colors.WHITE,
    marginTop: 5,
  },
  centerBoxWrapper: {
    marginTop: 25,
    alignItems: "center",
  },
  subTitle: {
    fontFamily: "poppins-med",
    fontSize: 12,
    color: Colors.PRIMARY,
    marginBottom: 5,
    textAlign: "center",
  },
  centerBox: {
    width: 80,
    height: 80,
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    borderWidth: 2,
    borderColor: Colors.GREEN,
  },
  centerNumber: {
    fontSize: 28,
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
  },
  waitingSection: {
    marginTop: 25,
    paddingHorizontal: 20,
  },
  queueRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 15,
    marginTop: 10,
    flexWrap: "wrap",
  },
  queueBox: {
    width: 60,
    height: 60,
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY,
  },
  userQueueBox: {
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.PRIMARY,
  },
  queueText: {
    fontSize: 20,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  userQueueText: {
    color: Colors.WHITE,
  },
  refreshButton: {
    backgroundColor: Colors.GREEN,
    padding: 15,
    borderRadius: 10,
    margin: 20,
    alignItems: "center",
  },
  refreshText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 50,
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  errorBox: {
    backgroundColor: "#FFEBEE",
    padding: 10,
    margin: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  errorText: {
    color: "#D32F2F",
    fontFamily: "poppins-med",
    fontSize: 12,
    textAlign: "center",
  },
});
