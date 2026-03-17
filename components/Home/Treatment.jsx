import { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Colors from "../../constants/Colors";

// Helper to get next check-up date (every 28 days)
function getNextCheckupDate(lastDate) {
  if (!lastDate) return "No record";
  const date = new Date(lastDate);
  date.setDate(date.getDate() + 28);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

export default function Treatment({
  patientID,
  dwellHours = 0,
  summarySubmitted = false,
  completed = 0,
  total = 0,
  ongoing = false,
  lastCheckupDate = null,
  checkupStatus = "none",
}) {
  const navigation = useNavigation();
  const [dwellTime, setDwellTime] = useState(0);
  const [dwellActive, setDwellActive] = useState(false);
  const [treatmentPhase, setTreatmentPhase] = useState(ongoing ? "dwell" : "start");

  // Calculate remaining treatments
  const remaining = total - completed;

  // Get current date and time
  const now = new Date();
  const day = now.toLocaleDateString("en-US", { weekday: "long", timeZone: "Asia/Manila" });
  const date = now.toLocaleDateString("en-US", { 
    month: "long", 
    day: "numeric", 
    year: "numeric",
    timeZone: "Asia/Manila" 
  });
  const time = now.toLocaleTimeString("en-US", { 
    hour: "2-digit", 
    minute: "2-digit", 
    timeZone: "Asia/Manila" 
  });

  // Get next checkup date
  const nextCheckup = getNextCheckupDate(lastCheckupDate);

  // Determine status color
  const statusColor = checkupStatus === "completed" ? Colors.GREEN : 
                     checkupStatus === "pending" ? Colors.ORANGE : 
                     Colors.RED;

  useFocusEffect(
    useCallback(() => {
      async function loadDwell() {
        if (!patientID) return;
        try {
          const stored = await AsyncStorage.getItem(`dwellTime-${patientID}`);
          console.log("🕒 LOADING DWELL TIMER:", stored);
          
          if (stored) {
            const { dwellSeconds, startTime } = JSON.parse(stored);
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const remaining = Math.max(dwellSeconds - elapsed, 0);
            
            console.log("⏰ TIMER STATUS:", { dwellSeconds, elapsed, remaining });
            
            if (remaining > 0) {
              setDwellTime(remaining);
              setDwellActive(true);
              setTreatmentPhase("dwell");
            } else {
              // 🆕 DWELL TIME FINISHED - SHOW SOLUTION OUT
              setDwellTime(0);
              setDwellActive(false);
              setTreatmentPhase("solutionOut");
              console.log("✅ DWELL COMPLETED - READY FOR SOLUTION OUT");
            }
          }
        } catch (err) {
          console.error("Error loading dwell timer:", err);
        }
      }
      loadDwell();
    }, [patientID, summarySubmitted])
  );

  // Countdown
  useEffect(() => {
    if (!dwellActive || dwellTime <= 0) return;

    const interval = setInterval(() => {
      setDwellTime(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setDwellActive(false);
          
          // 🆕 AUTOMATICALLY SHOW SOLUTION OUT AFTER DWELL COMPLETES
          setTreatmentPhase("solutionOut");
          AsyncStorage.removeItem(`dwellTime-${patientID}`);
          
          // 🆕 SHOW ALERT AND THEN AUTOMATICALLY PROCEED TO SOLUTION OUT
          Alert.alert(
            "⏱️ Dwell Complete", 
            "Patient can now proceed with Solution Out.",
            [
              {
                text: "OK",
                onPress: () => {
                  console.log("✅ DWELL COMPLETED - PROCEEDING TO SOLUTION OUT");
                  // Automatically navigate to SolutionOut after user clicks OK
                  navigation.navigate("SolutionOut", { 
                    patientID: patientID,
                  });
                }
              }
            ]
          );
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [dwellActive, dwellTime, patientID, navigation]); // 🆕 ADDED navigation

  const formatTime = seconds => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, "0");
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const handleStartTreatment = async () => {
    console.log("Start Treatment Pressed");
    const dwellSeconds = dwellHours * 3600;
    setDwellTime(dwellSeconds);
    setDwellActive(true);
    setTreatmentPhase("dwell");

    try {
      await AsyncStorage.setItem(
        `dwellTime-${patientID}`,
        JSON.stringify({ dwellSeconds, startTime: Date.now() })
      );
    } catch (err) {
      console.error("Error saving dwell timer:", err);
    }
  };

  const handleSolutionOut = () => {
    console.log("Solution Out Pressed - Navigating to SolutionOut screen");
    
    // Navigate to SolutionOut screen
    navigation.navigate("SolutionOut", { 
      patientID: patientID,
    });
    
    // Reset for next treatment
    setTreatmentPhase("start");
  };

  // 🆕 EMERGENCY RESET BUTTON
  const handleEmergencyReset = async () => {
    try {
      await AsyncStorage.removeItem(`dwellTime-${patientID}`);
      setDwellTime(0);
      setDwellActive(false);
      setTreatmentPhase("start");
      Alert.alert("✅ EMERGENCY RESET", "Timer cleared! Back to Start Treatment.");
      console.log("🚨 EMERGENCY RESET: Timer cleared!");
    } catch (error) {
      Alert.alert("❌ ERROR", "Failed to clear timer");
    }
  };

  const renderButton = () => {
    if (treatmentPhase === "start") {
      return (
        <TouchableOpacity
          style={{
            backgroundColor: Colors.GREEN,
            padding: 10,
            borderRadius: 10,
            marginTop: 10,
            borderColor: Colors.WHITE,
            borderWidth: 1,
            width: 150,
            marginLeft: 30,
          }}
          onPress={handleStartTreatment}
        >
          <Text style={{ color: Colors.WHITE, fontFamily: "poppins-bold", textAlign: "center" }}>
            Start Treatment
          </Text>
        </TouchableOpacity>
      );
    } else if (treatmentPhase === "dwell") {
      return (
        <View>
          <View
            style={{
              backgroundColor: Colors.YELLOW,
              padding: 10,
              borderRadius: 10,
              marginTop: 10,
              width: 150,
              marginLeft: 30,
            }}
          >
            <Text style={{ color: Colors.BLACK, fontFamily: "poppins-bold", textAlign: "center" }}>
              Treatment Ongoing: {formatTime(dwellTime)}
            </Text>
          </View>
          {/* 🆕 EMERGENCY RESET BUTTON */}
          <TouchableOpacity 
            style={{
              backgroundColor: 'red', 
              padding: 5, 
              borderRadius: 10, 
              marginTop: 5,
              width: 150,
              marginLeft: 30,
            }}
            onPress={handleEmergencyReset}
          >
            <Text style={{ color: 'white', fontFamily: "poppins-bold", textAlign: "center", fontSize: 10 }}>
              🚨 Emergency Reset
            </Text>
          </TouchableOpacity>
        </View>
      );
    } else if (treatmentPhase === "solutionOut") {
      return (
        <View>
          <TouchableOpacity
            style={{
              backgroundColor: Colors.RED,
              padding: 10,
              borderRadius: 10,
              marginTop: 10,
              borderColor: Colors.WHITE,
              borderWidth: 1,
              width: 150,
              marginLeft: 30,
            }}
            onPress={handleSolutionOut}
          >
            <Text style={{ color: Colors.WHITE, fontFamily: "poppins-bold", textAlign: "center" }}>
              Solution Out
            </Text>
          </TouchableOpacity>
          <Text style={{ color: Colors.WHITE, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 12, fontSize: 10, marginTop: 5 }}>
            ✅ Ready for Solution Out
          </Text>
        </View>
      );
    }
  };

  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      {/* First Box */}
      <View style={{ width: 210, height: 180, backgroundColor: Colors.GREEN, borderRadius: 15, flexDirection: "row", alignItems: "center", marginRight: 10, marginTop: -10 }}>
        <View>
          <Text style={{ color: Colors.WHITE, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 12, fontSize: 13 }}>
            {treatmentPhase === "dwell" || treatmentPhase === "solutionOut"
              ? "You have an ongoing treatment"
              : "You have no treatment ongoing now"}
          </Text>
          <Text style={{ color: Colors.WHITE, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 12 }}>
            {total > 0 ? `Today's Treatment: ${completed} / ${total}` : "No treatment scheduled today"}
          </Text>
          {total > 0 && (
            <Text style={{ color: Colors.WHITE, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 12 }}>
              {remaining > 0 ? `You need ${remaining} more` : "All treatments completed!"}
            </Text>
          )}
          <Text style={{ color: Colors.WHITE, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 12, marginTop: 5, fontSize: 12 }}>
            {day}, {date} - {time}
          </Text>

          {renderButton()}
        </View>
      </View>

      {/* Second Box - unchanged */}
      <View style={{ width: 190, height: 130, backgroundColor: Colors.WHITE, borderRadius: 15, flexDirection: "row", alignItems: "center", marginBottom: 420, marginTop: 20 }}>
        <View>
          <Text style={{ color: Colors.PRIMARY, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 30, fontSize: 13 }}>
            Check-up Schedule
          </Text>
          <Text style={{ color: Colors.PRIMARY, fontFamily: "poppins-bold", textAlign: "center", paddingLeft: 30 }}>
            {nextCheckup !== "No record" ? `${nextCheckup} | 7:00 AM` : "No check-up scheduled"}
          </Text>
          <Text style={{ color: Colors.PRIMARY, fontFamily: "poppins-med", textAlign: "center", paddingLeft: 12, fontSize: 13 }}>
            Status:
          </Text>
          <Text style={{ color: statusColor, fontFamily: "poppins-bold", textAlign: "center", paddingLeft: 12, marginBottom: -10 }}>
            {checkupStatus.charAt(0).toUpperCase() + checkupStatus.slice(1)}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: Colors.GREEN, padding: 5, borderRadius: 10, marginTop: 10, borderColor: Colors.WHITE, borderWidth: 1, width: 100, marginLeft: 40 }}
            onPress={() => console.log("View Check-up Pressed")}
          >
            <Text style={{ color: Colors.WHITE, fontFamily: "poppins-bold", textAlign: "center" }}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}