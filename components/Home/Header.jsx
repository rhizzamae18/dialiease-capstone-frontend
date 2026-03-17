import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";

const { width } = Dimensions.get("window");
const API_BASE_URL = "http://10.79.139.222:3000";

export default function Header({ userName, userId }) {
  const router = useRouter();
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const isMounted = useRef(true);

  const [completedTreatments, setCompletedTreatments] = useState(0);
  const [totalTreatments, setTotalTreatments] = useState(0);
  
  // 🆕 ADD DWELL TIME STATE
  const [dwellTimeRemaining, setDwellTimeRemaining] = useState(0);
  const [dwellActive, setDwellActive] = useState(false);

  useEffect(() => {
    isMounted.current = true;

    const testConnection = async () => {
      try {
        console.log("Testing connection to:", API_BASE_URL);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const testResponse = await fetch(`${API_BASE_URL}/api/debug`, {
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        const testText = await testResponse.text();
        console.log("Connection test response:", testText);
      } catch (testError) {
        if (testError.name === "AbortError") {
          console.error("Connection timeout:", testError);
          Alert.alert(
            "Connection Timeout",
            `Server at ${API_BASE_URL} is not responding. Please check your connection.`,
            [{ text: "OK" }]
          );
        } else {
          console.error("Connection test failed:", testError);
          Alert.alert(
            "Connection Error",
            `Cannot connect to server at ${API_BASE_URL}. Make sure the server is running and accessible from your device.`,
            [{ text: "OK" }]
          );
        }
      }
    };

    testConnection();

    return () => {
      isMounted.current = false;
    };
  }, []);

  // 🆕 FETCH DWELL TIME FROM SECURE STORE
  const fetchDwellTime = async () => {
    try {
      if (!userId) return;
      
      const dwellData = await SecureStore.getItemAsync(`dwellTime-${userId}`);
      if (dwellData) {
        const { dwellSeconds, startTime } = JSON.parse(dwellData);
        const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
        const remaining = Math.max(0, dwellSeconds - elapsedSeconds);
        
        if (remaining > 0) {
          setDwellTimeRemaining(remaining);
          setDwellActive(true);
        } else {
          // Dwell time completed, clear it
          await SecureStore.deleteItemAsync(`dwellTime-${userId}`);
          setDwellActive(false);
        }
      }
    } catch (error) {
      console.error("Error fetching dwell time:", error);
    }
  };

  // 👉 Fetch treatment stats dynamically
  const fetchTreatmentStats = async () => {
    try {
      console.log("Fetching treatment stats for user", userId);
      const res = await fetch(`${API_BASE_URL}/api/treatments/today/${userId}`);
      const data = await res.json();

      if (data.success) {
        setCompletedTreatments(data.completed);
        setTotalTreatments(data.total);
      } else {
        setCompletedTreatments(0);
        setTotalTreatments(0);
      }
    } catch (err) {
      console.error("Error fetching treatments:", err);
    }
  };

  // 👉 Fetch schedule
  const fetchSchedule = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      if (!isMounted.current) return;

      setLoading(true);
      setScheduleError(null);

      console.log("Fetching schedule for user:", userId);
      const response = await fetch(`${API_BASE_URL}/api/schedule/${userId}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!isMounted.current) return;

      console.log("Response status:", response.status);

      const responseText = await response.text();
      console.log("Raw response:", responseText.substring(0, 200));

      if (!response.headers.get("content-type")?.includes("application/json")) {
        console.error("Non-JSON response received:", responseText);
        throw new Error(
          `Server returned HTML instead of JSON. Status: ${response.status}`
        );
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        throw new Error("Invalid JSON response from server");
      }

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      if (data.success) {
        console.log("Schedule data received:", data.schedule);
        setSchedule(data.schedule);
      } else {
        console.log("No upcoming appointments");
        setSchedule(null);
      }
    } catch (error) {
      if (!isMounted.current) return;

      console.error("Error fetching schedule:", error);

      if (error.name === "AbortError") {
        console.log("Request was aborted");
        return;
      }

      setScheduleError(error.message);
      Alert.alert(
        "Error",
        "Could not fetch schedule data. Please check your connection.",
        [{ text: "OK" }]
      );
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    if (userId) {
      fetchTreatmentStats();
      fetchSchedule();
      fetchDwellTime(); // 🆕 FETCH DWELL TIME ON MOUNT
    } else {
      setLoading(false);
      setSchedule(null);
    }
  }, [userId]);

  // 🆕 DWELL TIMER COUNTDOWN EFFECT
  useEffect(() => {
    let interval;
    
    if (dwellActive && dwellTimeRemaining > 0) {
      interval = setInterval(() => {
        setDwellTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setDwellActive(false);
            // Remove from storage when completed
            SecureStore.deleteItemAsync(`dwellTime-${userId}`);
            Alert.alert("⏰ Dwell Complete", "Treatment dwell time has finished!");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [dwellActive, dwellTimeRemaining, userId]);

  // Function to handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    if (userId) {
      fetchTreatmentStats();
      fetchSchedule();
      fetchDwellTime(); // 🆕 REFRESH DWELL TIME TOO
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No date set";

    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // 🆕 FORMAT DWELL TIME FOR DISPLAY
  const formatDwellTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs.toString().padStart(2, '0')}s`;
    } else {
      return `${secs}s`;
    }
  };

  const handleCheckupNavigation = () => {
    setTimeout(() => {
      router.push("homebuttons/queue");
    }, 100);
  };

  // 👉 Check if all treatments are completed
  const areAllTreatmentsCompleted = () => {
    return totalTreatments > 0 && completedTreatments >= totalTreatments;
  };

  const renderScheduleInfo = () => {
    if (loading && !refreshing) {
      return <ActivityIndicator size="small" color={Colors.PRIMARY} />;
    }

    if (scheduleError) {
      return <Text style={styles.checkupDate}>Connection issue</Text>;
    }

    if (schedule) {
      return (
        <>
          <Text style={styles.checkupDate}>
            {formatDate(schedule.appointment_date)}
          </Text>
        </>
      );
    }

    return <Text style={styles.checkupDate}>No upcoming appointments</Text>;
  };

  // 🆕 RENDER TREATMENT BOX CONTENT
  const renderTreatmentBoxContent = () => {
    if (dwellActive) {
      // WHEN DWELL IS ACTIVE - SHOW ONLY DWELL TIMER
      return (
        <>
          <Text style={styles.treatmentText}>Current Treatment Status:</Text>
          <View style={styles.dwellContainer}>
            <Ionicons name="timer" size={24} color={Colors.WHITE} />
            <Text style={styles.dwellTitle}>Dwell Time Remaining</Text>
            <Text style={styles.dwellTime}>
              {formatDwellTime(dwellTimeRemaining)}
            </Text>
            <Text style={styles.dwellSubtext}>Treatment in progress...</Text>
          </View>
        </>
      );
    }

    // WHEN NO DWELL - SHOW REGULAR TREATMENT INFO
    const renderTreatmentMessage = () => {
      if (totalTreatments === 0) {
        return "No treatments scheduled today";
      }

      if (areAllTreatmentsCompleted()) {
        return "All treatments completed today!";
      }

      const remaining = totalTreatments - completedTreatments;
      return `You Need ${remaining} more`;
    };

    return (
      <>
        <Text style={styles.treatmentText}>
          {totalTreatments === 0
            ? "You have no treatment ongoing now"
            : `Treatment progress: ${completedTreatments}/${totalTreatments}`}
        </Text>
        <Text style={styles.treatmentText}>Dialysis Treatment:</Text>
        <Text style={styles.treatmentBoldText}>
          {renderTreatmentMessage()}
        </Text>

        {/* SHOW COMPLETED OR START BUTTON */}
        {areAllTreatmentsCompleted() ? (
          <View style={styles.completedContainer}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.WHITE} />
            <Text style={styles.completedText}>All Done for Today!</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.treatmentBtn,
              totalTreatments === 0 && styles.disabledBtn,
            ]}
            onPress={() => router.push("homebuttons/solutionin")}
            disabled={totalTreatments === 0}
          >
            <Text style={styles.treatmentBtnText}>
              {totalTreatments === 0 ? "No Treatment" : "Start Treatment"}
            </Text>
          </TouchableOpacity>
        )}
      </>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* ------------ WELCOME BOX ------------ */}
      <View style={styles.box}>
        <View style={styles.textContainer}>
          <Text style={styles.text}>Welcome Back,</Text>
          <Text style={styles.name}>{userName}!</Text>
          <Text style={styles.mess}>Keep up the good health!</Text>
          <Text style={styles.tr}>
            Today's completed treatment: {completedTreatments}/{totalTreatments}
          </Text>
          {/* 🆕 SHOW DWELL STATUS IN WELCOME BOX TOO */}
          {dwellActive && (
            <Text style={styles.dwellStatus}>
              ⏰ Dwell Active: {formatDwellTime(dwellTimeRemaining)}
            </Text>
          )}
        </View>
        <Image
          source={require("../../assets/images/kidney1.png")}
          style={styles.image}
        />
      </View>

      <Text style={styles.upcomingCheckupText}>Your Upcoming Check-up</Text>

      {/* ------------ TREATMENT BOXES ------------ */}
      <View style={styles.treatmentRow}>
        {/* First Box */}
        <View style={styles.treatmentBox}>
          {/* 🆕 USE THE NEW RENDER FUNCTION */}
          {renderTreatmentBoxContent()}
        </View>

        {/* Second Box - Checkup Schedule */}
        <View style={styles.checkupBox}>
          <Text style={styles.checkupLabel}>Check-up Schedule</Text>
          {renderScheduleInfo()}
          <TouchableOpacity
            style={styles.checkupBtn}
            onPress={handleCheckupNavigation}
            disabled={loading}
          >
            <Text style={styles.checkupBtnText}>
              {loading ? "..." : "View"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Refresh Button */}
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={handleRefresh}
        disabled={refreshing}
      >
        {refreshing ? (
          <ActivityIndicator size="small" color={Colors.WHITE} />
        ) : (
          <>
            <Ionicons name="refresh" size={16} color={Colors.WHITE} />
            <Text style={styles.refreshText}>Refresh Data</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.PRIMARY,
    padding: 8,
    borderRadius: 20,
    marginTop: 10,
    alignSelf: "center",
    width: width * 0.4,
  },
  refreshText: {
    color: Colors.WHITE,
    marginLeft: 5,
    fontFamily: "poppins-med",
    fontSize: 12,
  },
  box: {
    width: width * 0.94,
    height: 125,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    alignSelf: "center",
  },
  image: {
    width: width * 0.4,
    height: 125,
    resizeMode: "contain",
    marginRight: -20,
  },
  textContainer: {
    flex: 1,
  },
  text: {
    fontSize: 13,
    color: Colors.WHITE,
    fontFamily: "poppins-reg",
  },
  name: {
    fontSize: 16,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    marginVertical: 3,
    marginTop: -5,
  },
  mess: {
    fontSize: 12,
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    marginBottom: 5,
  },
  tr: {
    fontSize: 12,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
  },
  dwellStatus: {
    fontSize: 11,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    marginTop: 3,
  },
  upcomingCheckupText: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    textAlign: "right",
    paddingTop: 10,
    paddingHorizontal: 20,
    fontSize: 12,
  },
  treatmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingHorizontal: 10,
  },
  treatmentBox: {
    width: width * 0.52,
    height: 170,
    backgroundColor: Colors.GREEN,
    borderRadius: 15,
    justifyContent: "center",
    padding: 10,
    marginTop: -30,
  },
  treatmentText: {
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    fontSize: 12,
    textAlign: "center",
    marginTop: 3,
  },
  treatmentBoldText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 13,
    textAlign: "center",
    marginVertical: 3,
  },
  treatmentBtn: {
    backgroundColor: Colors.GREEN,
    padding: 8,
    borderRadius: 10,
    borderColor: Colors.WHITE,
    borderWidth: 1,
    marginTop: 5,
    alignSelf: "center",
    width: "80%",
  },
  treatmentBtnText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 13,
    textAlign: "center",
  },
  disabledBtn: {
    backgroundColor: Colors.LIGHT_GRAY,
    borderColor: Colors.GRAY,
  },
  // 🆕 DWELL CONTAINER STYLES
  dwellContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 0,
    padding: 12,
    borderRadius: 10,
  },
  dwellTitle: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 14,
    marginTop: 10,
    marginBottom: 1,
  },
  dwellTime: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 20,
    marginVertical: 5,
  },
  dwellSubtext: {
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    fontSize: 11,
    fontStyle: "italic",
    marginTop: -10,
  },
  completedContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
    padding: 8,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 10,
  },
  completedText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
    marginLeft: 5,
  },
  checkupBox: {
    width: width * 0.41,
    height: 150,
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -7,
  },
  checkupLabel: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    fontSize: 10,
    textAlign: "center",
  },
  checkupDate: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
    marginVertical: 3,
  },
  checkupStatus: {
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
  },
  checkupBtn: {
    backgroundColor: Colors.GREEN,
    padding: 5,
    borderRadius: 10,
    borderColor: Colors.WHITE,
    borderWidth: 1,
    width: "70%",
    marginTop: 12,
  },
  checkupBtnText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
  },
});