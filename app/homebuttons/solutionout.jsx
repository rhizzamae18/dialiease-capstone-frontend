import React, { useState, useEffect, useContext, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  LogBox,
  Alert,
  RefreshControl,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import DropDownPicker from "react-native-dropdown-picker";
import * as SecureStore from "expo-secure-store";
import { useLocalSearchParams } from "expo-router";

import Colors from "../../constants/Colors";
import Headerin from "../../components/Solution/Headerin";
import { FontAwesome5 } from "@expo/vector-icons";
import Tips from "../../components/Home/Tips";
import Reminders from "../../components/Solution/Reminders";
import ReminderAft from "../../components/Solution/RemindersAft";
import Infection from "../../components/Solution/Infection";
import { NotificationContext } from "../../context/NotificationContext";

const screenWidth = Dimensions.get("window").width;
const API_BASE_URL = "http://10.79.139.222:3000";

export default function SolutionOut() {
  const { user } = useContext(NotificationContext);
  const params = useLocalSearchParams();

  // IoT Connection States
  const [iotDeviceStatus, setIotDeviceStatus] = useState(null);
  const [realTimeWeight, setRealTimeWeight] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [patientId, setPatientId] = useState(null);

  // Drain Tracking States
  const [drainInProgress, setDrainInProgress] = useState(false);
  const [drainCompleted, setDrainCompleted] = useState(false);
  const [drainStartTime, setDrainStartTime] = useState(null);
  const [drainEndTime, setDrainEndTime] = useState(null);
  const [drainVolume, setDrainVolume] = useState(0);
  const [initialWeight, setInitialWeight] = useState(0);

  // Timer States
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Treatment Data States
  const [latestInSolution, setLatestInSolution] = useState(null);
  const [prescriptionData, setPrescriptionData] = useState(null);
  const [todayTreatments, setTodayTreatments] = useState({
    completed: 0,
    total: 0
  });

  // Summary States
  const [showSummary, setShowSummary] = useState(false);
  const [calculatedBalance, setCalculatedBalance] = useState(0);

  // Dropdown States
  const [remarksOpen, setRemarksOpen] = useState(false);
  const [remarksValue, setRemarksValue] = useState(null);
  const [remarksItems, setRemarksItems] = useState([
    { label: "Normal drain", value: "normal" },
    { label: "Fast drain", value: "fast" },
    { label: "Slow drain", value: "slow" },
    { label: "Pain during drain", value: "pain" },
    { label: "Cloudy fluid", value: "cloudy" },
    { label: "Blood in fluid", value: "blood" },
    { label: "Fibrin in fluid", value: "fibrin" },
    { label: "No issues", value: "none" }
  ]);

  const timerRef = useRef(null);
  const iotMonitoringRef = useRef(null);

  const [image, setImage] = useState(null);
  const [customRemarks, setCustomRemarks] = useState("");

  // -------------------- HELPER FUNCTIONS --------------------
  function formatDateForMySQL(date) {
    const d = new Date(date);
    if (isNaN(d)) return null;
    const pad = (n) => (n < 10 ? "0" + n : n);
    return (
      d.getFullYear() +
      "-" +
      pad(d.getMonth() + 1) +
      "-" +
      pad(d.getDate()) +
      " " +
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes()) +
      ":" +
      pad(d.getSeconds())
    );
  }

  // Format time for display - HH:MM:SS format
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer functions
  const startTimer = () => {
    if (!timerRunning && !drainCompleted) {
      setTimerRunning(true);
      setDrainInProgress(true);
      const startTime = new Date();
      setDrainStartTime(formatDateForMySQL(startTime));
      
      // ✅ SET INITIAL VOLUME (not weight)
      setInitialWeight(realTimeWeight);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
      console.log('⏱️ Timer started at volume:', realTimeWeight, 'ml');
    }
  };

  const stopTimer = () => {
    console.log('⏹️ Stopping timer...');
    
    // ✅ STOP ALL INTERVALS
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // ✅ STOP IOT MONITORING COMPLETELY
    if (iotMonitoringRef.current) {
      clearInterval(iotMonitoringRef.current.statusInterval);
      clearInterval(iotMonitoringRef.current.weightInterval);
      iotMonitoringRef.current = null;
    }
    
    setTimerRunning(false);
    setDrainInProgress(false);
    setDrainCompleted(true);
    
    const endTime = new Date();
    setDrainEndTime(formatDateForMySQL(endTime));
    
    // ✅ CORRECT: Volume Out = current volume - initial volume
    const finalDrainVolume = realTimeWeight - initialWeight;
    setDrainVolume(finalDrainVolume > 0 ? finalDrainVolume : 0);
    
    // ✅ CORRECT: Balance = VolumeOut - VolumeIn
    const volumeIn = latestInSolution?.VolumeIn || 0;
    const balance = volumeIn - finalDrainVolume;
    setCalculatedBalance(balance);
    
    console.log('✅ Timer stopped - Drain completed');
    console.log(`Time: ${formatTime(timerSeconds)}, Volume Out: ${finalDrainVolume}ml, Balance: ${balance}ml`);
    
    setShowSummary(true);
  };

  const resetDrain = () => {
    console.log('🔄 Resetting drain...');
    
    // ✅ STOP ALL INTERVALS
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // ✅ STOP CURRENT IOT MONITORING
    if (iotMonitoringRef.current) {
      clearInterval(iotMonitoringRef.current.statusInterval);
      clearInterval(iotMonitoringRef.current.weightInterval);
      iotMonitoringRef.current = null;
    }
    
    // ✅ RESTART IOT MONITORING FOR NEW DRAIN
    startIoTMonitoring();
    
    setTimerRunning(false);
    setTimerSeconds(0);
    setDrainInProgress(false);
    setDrainCompleted(false);
    setDrainVolume(0);
    setInitialWeight(0);
    setDrainStartTime(null);
    setDrainEndTime(null);
    setShowSummary(false);
    setCalculatedBalance(0);
    setRemarksValue(null);
    setCustomRemarks("");
    setImage(null);
    
    console.log('🔄 Drain reset - IoT monitoring restarted');
  };

  // Fetch prescription data
  const fetchPrescriptionData = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/prescriptions/${userId}`);
      const data = await response.json();
      
      if (data.success && data.prescription) {
        setPrescriptionData(data.prescription);
        console.log('✅ Prescription Data:', data.prescription);
        
        const totalExchanges = data.prescription.pd_total_exchanges || 0;
        setTodayTreatments(prev => ({ ...prev, total: totalExchanges }));
      } else {
        console.log('No prescription found for user');
      }
    } catch (error) {
      console.log('Error fetching prescription:', error);
    }
  };

  // Get patient ID from user ID
  const fetchPatientId = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/patients/user/${userId}`);
      const data = await response.json();
      
      if (data.success && data.patient) {
        const patientID = data.patient.patientID;
        setPatientId(patientID);
        console.log('✅ Patient ID:', patientID);
        return patientID;
      } else {
        console.log('No patient found for user');
        return null;
      }
    } catch (error) {
      console.log('Error fetching patient ID:', error);
      return null;
    }
  };

  // ✅ ENHANCED: Fetch current IN_ID from SecureStore with fallback to latest
  const fetchCurrentIN_ID = async () => {
    try {
      console.log('🔍 Fetching current IN_ID from SecureStore...');
      const currentIN_ID = await SecureStore.getItemAsync("currentIN_ID");
      
      if (currentIN_ID) {
        console.log('✅ Found current IN_ID in SecureStore:', currentIN_ID);
        
        // Fetch the insolution data using the IN_ID
        const response = await fetch(`${API_BASE_URL}/api/insolution/${currentIN_ID}`);
        const data = await response.json();
        
        console.log('📦 In-solution API Response:', data);
        
        if (data.success && data.insolution) {
          setLatestInSolution(data.insolution);
          console.log('✅ Current In-Solution:', data.insolution);
          console.log(`✅ VolumeIn: ${data.insolution.VolumeIn}ml, IN_ID: ${data.insolution.IN_ID}`);
        } else {
          console.log('❌ No in-solution data found for IN_ID:', currentIN_ID);
          // Fallback to latest record
          await fetchLatestInSolution();
        }
      } else {
        console.log('❌ No current IN_ID found in SecureStore, fetching latest...');
        // Fallback to latest record
        await fetchLatestInSolution();
      }
    } catch (error) {
      console.log('❌ Error fetching current IN_ID:', error);
      // Fallback to latest record
      await fetchLatestInSolution();
    }
  };

  // 🆕 UPDATED FUNCTION: Fetch latest insolution record by patient ID
  const fetchLatestInSolution = async () => {
    try {
      if (!patientId) {
        console.log('❌ No patient ID available for fetching in-solution');
        return;
      }

      console.log('🔍 Fetching latest in-solution for patient:', patientId);
      const response = await fetch(`${API_BASE_URL}/api/insolution/latest/${patientId}`);
      const data = await response.json();
      
      console.log('📦 Latest In-solution API Response:', data);
      
      if (data.success && data.insolution) {
        setLatestInSolution(data.insolution);
        console.log('✅ Latest In-Solution:', data.insolution);
        console.log(`✅ VolumeIn: ${data.insolution.VolumeIn}ml, IN_ID: ${data.insolution.IN_ID}`);
        
        // Also save this as current IN_ID for future use
        await SecureStore.setItemAsync("currentIN_ID", data.insolution.IN_ID.toString());
        console.log('✅ Latest IN_ID saved to SecureStore:', data.insolution.IN_ID);
      } else {
        console.log('❌ No latest in-solution data found');
        setLatestInSolution(null);
      }
    } catch (error) {
      console.log('❌ Error fetching latest in-solution:', error);
      setLatestInSolution(null);
    }
  };

  // Fetch today's treatments
  const fetchTodayTreatments = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/treatments/today/${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setTodayTreatments({
          completed: data.completed || 0,
          total: data.total || 0
        });
        console.log('✅ Today Treatments:', data.completed, '/', data.total);
      }
    } catch (error) {
      console.log('Error fetching today treatments:', error);
    }
  };

  // IoT Connection Functions
  const checkIoTStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iot/device-status`);
      const data = await response.json();
      setIotDeviceStatus(data);
      console.log('Initial IoT Status:', data);
    } catch (error) {
      console.log('Error fetching IoT device status:', error);
      setIotDeviceStatus({ connected: false });
    }
  };

  // ✅ FIXED: IoT Weight Fetching - STOP WHEN DRAIN COMPLETED
  const fetchIoTWeight = async () => {
    try {
      // ✅ DON'T FETCH WEIGHT IF DRAIN IS COMPLETED
      if (drainCompleted) {
        console.log('⏹️ Drain completed - IoT monitoring stopped');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/iot/weight`);
      const data = await response.json();

      // ✅ DIRECT VOLUME FROM IOT CONTROLLER
      const currentVolumeML = data.volume_ml || 0;
      
      console.log(`🔍 IOT VOLUME: ${currentVolumeML}ml | TimerRunning: ${timerRunning} | DrainCompleted: ${drainCompleted}`);

      // ✅ DON'T UPDATE REAL TIME WEIGHT IF DRAIN COMPLETED
      if (!drainCompleted) {
        setRealTimeWeight(currentVolumeML);
      }

      // ✅ AUTO-START TIMER when significant volume is detected (only if not completed)
      if (!timerRunning && !drainCompleted && currentVolumeML >= 200) {
        console.log('🎯 Significant volume detected - Starting timer automatically');
        startTimer();
      }

      // ✅ CALCULATE DRAIN VOLUME when timer is running (only if not completed)
      if (timerRunning && initialWeight > 0 && !drainCompleted) {
        const currentDrainVolume = currentVolumeML - initialWeight;
        setDrainVolume(currentDrainVolume > 0 ? currentDrainVolume : 0);
        console.log(`📊 Drain Progress: ${currentDrainVolume}ml drained | Time: ${formatTime(timerSeconds)}`);
      }

    } catch (error) {
      console.log('Error fetching IoT weight:', error);
    }
  };

  // Start IoT monitoring
  const startIoTMonitoring = () => {
    // ✅ CHECK IF DRAIN IS COMPLETED BEFORE STARTING
    if (drainCompleted) {
      console.log('⏹️ Drain completed - Not starting IoT monitoring');
      return () => {}; // Return empty cleanup function
    }

    console.log('🔄 Starting IoT monitoring...');
    
    // Check device status every 5 seconds
    const statusInterval = setInterval(fetchIoTDeviceStatus, 5000);
    
    // Check weight every 2 seconds for faster response
    const weightInterval = setInterval(fetchIoTWeight, 2000);

    iotMonitoringRef.current = {
      statusInterval,
      weightInterval
    };

    return () => {
      clearInterval(statusInterval);
      clearInterval(weightInterval);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  };

  const fetchIoTDeviceStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iot/device-status`);
      const data = await response.json();
      setIotDeviceStatus(data);
    } catch (error) {
      console.log('Error fetching IoT device status:', error);
      setIotDeviceStatus({ connected: false });
    }
  };

  // Connection status helpers
  const getConnectionStatus = () => {
    if (!iotDeviceStatus) return "Checking...";
    return iotDeviceStatus.connected ? "Connected ✅" : "Disconnected ❌";
  };

  const getConnectionColor = () => {
    if (!iotDeviceStatus) return Colors.GRAY;
    return iotDeviceStatus.connected ? Colors.GREEN : Colors.RED;
  };

  const shouldShowIoTStatus = () => {
    return iotDeviceStatus && iotDeviceStatus.connected;
  };

  // Get weight status message and color
  const getWeightStatus = () => {
    if (drainCompleted) {
      return { 
        status: "Drain Complete! ✅", 
        color: Colors.GREEN,
      };
    } else if (timerRunning) {
      return { 
        status: "Draining... 💧", 
        color: Colors.BLUE,
      };
    } else if (realTimeWeight >= 200) {
      return { 
        status: "Ready to Drain! 🎯", 
        color: Colors.ORANGE,
      };
    } else if (realTimeWeight > 50) {
      return { 
        status: "Measuring... 🔄", 
        color: Colors.PRIMARY,
      };
    } else {
      return { 
        status: "Waiting... ⏳", 
        color: Colors.GRAY,
      };
    }
  };

  // ✅ CORRECTED Balance Interpretation - NEGATIVE IS GOOD, POSITIVE IS BAD
  const getBalanceInterpretation = () => {
    if (calculatedBalance < 0) {
      return { 
        text: "✅ Excellent Fluid Removal", 
        color: Colors.GREEN,
        description: "Perfect! More fluid was removed than infused. This helps prevent fluid retention and complications."
      };
    } else if (calculatedBalance > 0) {
      return { 
        text: "⚠️ Possible Fluid Retention", 
        color: Colors.RED,
        description: "Warning: Less fluid was removed than infused. Monitor for swelling, weight gain, or breathing difficulties."
      };
    } else {
      return { 
        text: "⚖️ Neutral Balance", 
        color: Colors.BLUE,
        description: "Equal fluid in and out. Continue monitoring for optimal results."
      };
    }
  };

  // Manual stop function
  const handleManualStop = () => {
    if (timerRunning) {
      stopTimer();
    } else {
      Alert.alert("Info", "No active drain to stop");
    }
  };

  // Refresh function
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await checkIoTStatus();
      if (userId && patientId) {
        await Promise.all([
          fetchPrescriptionData(userId),
          fetchTodayTreatments(userId),
          fetchLatestInSolution()
        ]);
      }
    } catch (error) {
      console.log('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Image picker functions
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Permission to access media library is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  // Get remarks text for submission
  const getRemarksText = () => {
    if (remarksValue) {
      const selectedItem = remarksItems.find(item => item.value === remarksValue);
      return selectedItem ? selectedItem.label : "";
    }
    return customRemarks;
  };

  // ✅ FIXED: Submit function with patientID in outSolutionData
  const handleSubmit = async () => {
    if (!drainCompleted || !showSummary) {
      Alert.alert(
        "Cannot Submit", 
        "Please complete the drain process and review the summary before submitting",
        [{ text: "OK" }]
      );
      return;
    }

    if (!patientId) {
      Alert.alert("Error", "Patient ID not found");
      return;
    }

    if (!latestInSolution || !latestInSolution.IN_ID) {
      Alert.alert(
        "Missing Data", 
        "No previous fill data found. Please complete a Solution In first.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      // 1. Create out-solution record - ✅ ADD patientID
      const outSolutionData = {
        patientID: patientId, // ✅ CRITICAL: Add patientID to outSolution
        DrainStarted: drainStartTime,
        DrainFinished: drainEndTime,
        VolumeOut: drainVolume,
        Notes: getRemarksText(),
        ExitSiteImage: image
      };

      console.log('📤 Creating out-solution:', outSolutionData);

      const outSolutionResponse = await fetch(`${API_BASE_URL}/api/outsolution`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(outSolutionData)
      });

      // ✅ BETTER ERROR HANDLING
      if (!outSolutionResponse.ok) {
        const errorData = await outSolutionResponse.json();
        console.error('❌ Out-solution error:', errorData);
        throw new Error(errorData.message || 'Failed to create out-solution record');
      }

      const outSolutionResult = await outSolutionResponse.json();
      const outId = outSolutionResult.outId;

      console.log(`✅ Out-solution created: OUT_ID ${outId} for patient ${patientId}`);

      // 2. Create treatment record
      const treatmentData = {
        patientID: patientId,
        IN_ID: latestInSolution.IN_ID,
        OUT_ID: outId,
        TreatmentStatus: 'Completed',
        Balances: calculatedBalance,
        treatmentDate: new Date().toISOString().split('T')[0],
        bagSerialNumber: `BAG-${Date.now()}`,
        solutionImage: image,
        dry_night: 0
      };

      console.log('📤 Creating treatment record:', treatmentData);

      const treatmentResponse = await fetch(`${API_BASE_URL}/api/treatments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(treatmentData)
      });

      if (treatmentResponse.ok) {
        const treatmentResult = await treatmentResponse.json();
        
        Alert.alert(
          "✅ Success", 
          `Drain record and treatment saved successfully!\n\nPatient ID: ${patientId}\nOUT_ID: ${outId}`,
          [{ text: "OK" }]
        );
        
        // ✅ Clear the stored IN_ID after successful submission
        await SecureStore.deleteItemAsync("currentIN_ID");
        console.log('✅ Cleared currentIN_ID from SecureStore');
        
        // Refresh data
        await fetchTodayTreatments(userId);
        await fetchLatestInSolution();
        
        resetDrain();
      } else {
        const errorText = await treatmentResponse.text();
        console.error('❌ Treatment server error:', errorText);
        Alert.alert("⚠️ Error", "Failed to save treatment record.");
      }

    } catch (err) {
      console.error("❌ Error saving records:", err);
      Alert.alert(
        "⚠️ Error", 
        `Something went wrong while saving records:\n\n${err.message}`,
        [{ text: "OK" }]
      );
    }
  };

  // ✅ CORRECTED: Initialize user data with proper sequencing
  useEffect(() => {
    const initializeUserData = async () => {
      try {
        let id = null;

        if (user) {
          id = user;
        } else if (params.userId) {
          id = params.userId;
        } else {
          id = await SecureStore.getItemAsync("userId");
        }

        if (id) {
          setUserId(id);
          console.log("User ID found:", id);
          
          // First get patient ID
          const patientId = await fetchPatientId(id);
          if (patientId) {
            setPatientId(patientId);
            
            // Then fetch other data that needs patientId
            await Promise.all([
              fetchPrescriptionData(id),
              fetchTodayTreatments(id),
              fetchLatestInSolution() // This now needs patientId
            ]);
          } else {
            console.log('❌ No patient ID found');
          }
        } else {
          Alert.alert("Error", "No user ID found. Please log in again.");
        }
      } catch (error) {
        console.error("Error initializing user data:", error);
        Alert.alert("Error", "Failed to get user information");
      } finally {
        setIsLoading(false);
      }
    };

    initializeUserData();
  }, [user, params.userId]);

  // Initialize IoT monitoring - WITH DEPENDENCY ON drainCompleted
  useEffect(() => {
    checkIoTStatus();
    
    // ✅ ONLY START MONITORING IF DRAIN IS NOT COMPLETED
    if (!drainCompleted) {
      const cleanup = startIoTMonitoring();
      return cleanup;
    }
    
    return () => {}; // Return empty cleanup if drain completed
  }, [drainCompleted]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (iotMonitoringRef.current) {
        clearInterval(iotMonitoringRef.current.statusInterval);
        clearInterval(iotMonitoringRef.current.weightInterval);
      }
    };
  }, []);

  // Debug effect to monitor latestInSolution changes
  useEffect(() => {
    if (latestInSolution) {
      console.log('🔍 LatestInSolution updated:', latestInSolution);
      console.log(`🔍 VolumeIn: ${latestInSolution.VolumeIn}ml, IN_ID: ${latestInSolution.IN_ID}`);
    }
  }, [latestInSolution]);

  LogBox.ignoreLogs([
    "VirtualizedLists should never be nested",
  ]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Headerin />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Headerin />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.PRIMARY]}
            tintColor={Colors.PRIMARY}
          />
        }
      >
        <View style={styles.formSection}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { fontFamily: "poppins-exbold" }]}>
              Peritoneal Dialysis Treatment : Solution Out (Drain)
            </Text>
            <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
              <FontAwesome5 name="sync" size={16} color={Colors.WHITE} />
            </TouchableOpacity>
          </View>

          {/* IoT Connection Status */}
          {shouldShowIoTStatus() ? (
            <View style={styles.iotSection}>
              <View style={styles.iotStatusRow}>
                <FontAwesome5 name="bluetooth" size={16} color={getConnectionColor()} />
                <Text style={[styles.iotStatus, { color: getConnectionColor() }]}>
                  IoT Scale: {getConnectionStatus()}
                </Text>
              </View>
              
              {/* Real-time Volume Display */}
              <View style={styles.weightDisplayContainer}>
                <View style={styles.weightInfo}>
                  <Text style={styles.weightLabel}>Volume Out:</Text>
                  <Text style={styles.weightValue}>
                    {drainCompleted ? `${drainVolume}ml (Final)` : `${realTimeWeight}ml`}
                  </Text>
                </View>

                {latestInSolution && (
                  <View style={styles.weightInfo}>
                    <Text style={styles.weightLabel}>Volume In (Last):</Text>
                    <Text style={styles.weightValue}>
                      {latestInSolution.VolumeIn}ml
                    </Text>
                  </View>
                )}

                <View style={[styles.statusIndicator, { backgroundColor: getWeightStatus().color }]}>
                  <Text style={styles.statusText}>
                    {getWeightStatus().status}
                  </Text>
                </View>

                {(timerRunning || drainCompleted) && (
                  <View style={styles.timerContainer}>
                    <Text style={styles.timerLabel}>Drain Timer:</Text>
                    <Text style={styles.timerDisplay}>
                      {formatTime(timerSeconds)}
                    </Text>
                    
                    {timerRunning && (
                      <TouchableOpacity 
                        style={styles.stopButton}
                        onPress={handleManualStop}
                      >
                        <Text style={styles.stopButtonText}>STOP DRAIN</Text>
                      </TouchableOpacity>
                    )}

                    {drainCompleted && (
                      <View style={styles.drainInfoContainer}>
                        <Text style={styles.drainInfo}>
                          Drain Started: {drainStartTime}
                        </Text>
                        <Text style={styles.drainInfo}>
                          Drain Finished: {drainEndTime}
                        </Text>
                        {/* <Text style={styles.drainInfo}>
                          Final Volume Out: {drainVolume}ml
                        </Text>
                        <TouchableOpacity 
                          style={styles.resetButton}
                          onPress={resetDrain}
                        >
                          <Text style={styles.resetButtonText}>START NEW DRAIN</Text>
                        </TouchableOpacity> */}
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.disconnectedSection}>
              <FontAwesome5 name="bluetooth" size={20} color={Colors.GRAY} />
              <Text style={styles.disconnectedText}>
                IoT Scale is currently offline
              </Text>
              <Text style={styles.disconnectedSubtext}>
                Turn on the scale to enable automatic drain tracking
              </Text>
            </View>
          )}

          {/* Summary Section */}
          {showSummary && (
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Dialysis Summary</Text>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Volume In:</Text>
                <Text style={styles.summaryValue}>{latestInSolution?.VolumeIn || 0} ml</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Volume Out:</Text>
                <Text style={styles.summaryValue}>{drainVolume} ml</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Balance:</Text>
                {/* <Text style={[styles.summaryValue, { color: getBalanceInterpretation().color }]}> */}
                <Text style={[styles.summaryValue, { 
                  color: calculatedBalance < 0 ? Colors.GREEN : 
                        calculatedBalance > 0 ? Colors.RED : Colors.BLUE 
                }]}>
                  {calculatedBalance} ml
                  {calculatedBalance < 0 && " ✅"}
                  {calculatedBalance > 0 && " ⚠️"}
                  {calculatedBalance === 0 && " ⚖️"}
                </Text>
              </View>
              
              <View style={styles.balanceInterpretation}>
                <Text style={[styles.interpretationText, { color: getBalanceInterpretation().color }]}>
                  {getBalanceInterpretation().text}
                </Text>
                <Text style={styles.interpretationDescription}>
                  {getBalanceInterpretation().description}
                </Text>
              </View>
              {/* <Text style={[styles.formulaText, {color: Colors.RED, fontWeight: 'bold'}]}>
                💡 Remember: Negative Balance = Good (More fluid out), Positive Balance = Warning (Less fluid out)
              </Text> */}
              <Text style={[styles.formulaText, {color: calculatedBalance < 0 ? Colors.GREEN : Colors.RED, fontWeight: 'bold'}]}>
                {calculatedBalance < 0 ? "✅ EXCELLENT: More fluid removed than infused" : 
                calculatedBalance > 0 ? "⚠️ WARNING: Fluid retention detected" : 
                "⚖️ NEUTRAL: Equal fluid in and out"}
              </Text>
            </View>
          )}

          {/* Treatment Progress Info */}
          {prescriptionData && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                Today's Progress: {todayTreatments.completed}/{todayTreatments.total} exchanges completed
              </Text>
              {latestInSolution ? (
                <Text style={styles.progressText}>
                  Last Fill Volume: {latestInSolution.VolumeIn} ml </Text>
              ) : (
                <Text style={styles.warningText}>
                  No previous fill data found. Complete Solution In first.
                </Text>
              )}
            </View>
          )}

          {/* Manual Start Button for Testing */}
          {!timerRunning && !drainCompleted && realTimeWeight >= 200 && (
            <TouchableOpacity 
              style={styles.manualStartButton}
              onPress={startTimer}
            >
              <Text style={styles.manualStartText}>START DRAIN MANUALLY</Text>
            </TouchableOpacity>
          )}

          {/* Remarks/Notes - DROPDOWN */}
          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Remarks/Notes</Text>
              <DropDownPicker
                open={remarksOpen}
                value={remarksValue}
                items={remarksItems}
                setOpen={setRemarksOpen}
                setValue={setRemarksValue}
                setItems={setRemarksItems}
                placeholder="Select Remarks/Notes"
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={styles.dropdownText}
                disabled={!drainCompleted}
                zIndex={3000}
                zIndexInverse={1000}
              />
              
              <TextInput 
                placeholder="Or enter custom notes..." 
                style={[styles.input, { marginTop: 10 }]}
                value={customRemarks}
                onChangeText={setCustomRemarks}
                editable={drainCompleted}
              />
            </View>
          </View>

          {/* Exit Site Image */}
          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Exit Site Image (optional)</Text>
              <Pressable onPress={pickImage} style={styles.button}>
                <Text style={styles.buttonText}>Upload Image</Text>
              </Pressable>

              {image && (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: image }} style={styles.imagePreview} />
                  <Pressable onPress={removeImage} style={styles.removeIcon}>
                    <Text style={styles.removeText}>×</Text>
                  </Pressable>
                </View>
              )}
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[
              styles.submitButton, 
              (!drainCompleted || !showSummary || !latestInSolution?.IN_ID) && styles.submitButtonDisabled
            ]} 
            onPress={handleSubmit}
            disabled={!drainCompleted || !showSummary || !latestInSolution?.IN_ID}
          >
            <Text style={styles.submitText}>
              {!latestInSolution?.IN_ID 
                ? "NO PREVIOUS FILL DATA" 
                : drainCompleted && showSummary 
                  ? "SUBMIT DRAIN RECORD" 
                  : "COMPLETE DRAIN TO SUBMIT"
              }
            </Text>
          </TouchableOpacity>

          {!latestInSolution?.IN_ID && (
            <Text style={styles.warningText}>
              Please complete a Solution In treatment first before draining.
            </Text>
          )}
        </View>

        <View style={{ flexWrap: "nowrap", width: "100%" }}>
          <ReminderAft />
        </View>
        <View style={{ flexWrap: "nowrap", width: "100%" }}>
          <Infection />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
  scrollContent: {
    padding: 10,
    paddingBottom: 60,
  },
  formSection: {
    backgroundColor: Colors.WHITE,
    borderRadius: 20,
    padding: 18,
    width: "100%",
    alignItems: "center",
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    color: Colors.PRIMARY,
    flex: 1,
    textAlign: "center",
  },
  refreshButton: {
    backgroundColor: Colors.PRIMARY,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    backgroundColor: Colors.LIGHT_BLUE,
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    width: '100%',
  },
  progressText: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    marginBottom: 5,
  },
  iotSection: {
    backgroundColor: Colors.LIGHT_BLUE,
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
  },
  iotStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  iotStatus: {
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
  },
  weightDisplayContainer: {
    backgroundColor: Colors.WHITE,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: Colors.PRIMARY,
    marginBottom: 15,
  },
  weightInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  weightLabel: {
    fontSize: 14,
    color: Colors.PRIMARY,
    fontWeight: '500',
  },
  weightValue: {
    fontSize: 16,
    color: Colors.PRIMARY,
    fontWeight: 'bold',
  },
  inIdText: {
    fontSize: 10,
    color: Colors.DGRAY,
    fontStyle: 'italic',
  },
  statusIndicator: {
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.WHITE,
  },
  timerContainer: {
    marginTop: 15,
    padding: 15,
    backgroundColor: Colors.LIGHT_BLUE,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.PRIMARY,
  },
  timerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.PRIMARY,
    marginBottom: 5,
  },
  timerDisplay: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.PRIMARY,
    marginBottom: 15,
  },
  stopButton: {
    backgroundColor: Colors.RED,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  stopButtonText: {
    color: Colors.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: Colors.ORANGE,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  resetButtonText: {
    color: Colors.WHITE,
    fontSize: 14,
    fontWeight: 'bold',
  },
  drainInfoContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: Colors.WHITE,
    borderRadius: 8,
    width: '100%',
  },
  drainInfo: {
    fontSize: 12,
    color: Colors.DGRAY,
    textAlign: 'center',
    marginBottom: 4,
  },
  summaryContainer: {
    backgroundColor: Colors.LIGHT_GREEN,
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: Colors.GREEN,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.PRIMARY,
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.PRIMARY,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    color: Colors.PRIMARY,
    fontWeight: 'bold',
  },
  inIdSmall: {
    fontSize: 10,
    color: Colors.DGRAY,
    fontStyle: 'italic',
    width: '100%',
    textAlign: 'center',
  },
  balanceInterpretation: {
    marginTop: 10,
    padding: 10,
    backgroundColor: Colors.WHITE,
    borderRadius: 8,
    alignItems: 'center',
  },
  interpretationText: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  interpretationDescription: {
    fontSize: 10,
    color: Colors.DGRAY,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  formulaText: {
    fontSize: 10,
    color: Colors.DGRAY,
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  disconnectedSection: {
    backgroundColor: Colors.LIGHT_GRAY,
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  disconnectedText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.DGRAY,
    marginTop: 10,
    marginBottom: 5,
  },
  disconnectedSubtext: {
    fontSize: 12,
    color: Colors.DGRAY,
    textAlign: 'center',
  },
  manualStartButton: {
    backgroundColor: Colors.ORANGE,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
    width: '100%',
  },
  manualStartText: {
    color: Colors.WHITE,
    fontSize: 14,
    fontWeight: 'bold',
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
    gap: 10,
    marginBottom: 10,
  },
  inputGroup: {
    flex: 1,
    minWidth: "45%",
    marginBottom: 10,
  },
  label: {
    fontSize: 10,
    marginBottom: 5,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  input: {
    flex: 1,
    fontSize: 11,
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    borderColor: "#A8B8DA",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 45,
    backgroundColor: Colors.WHITE,
  },
  dropdown: {
    borderColor: "#A8B8DA",
    borderWidth: 1,
    borderRadius: 10,
    height: 45,
    backgroundColor: Colors.WHITE,
  },
  dropdownContainer: {
    borderColor: "#A8B8DA",
    borderWidth: 1,
    borderRadius: 10,
  },
  dropdownText: {
    fontSize: 11,
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "poppins-med",
  },
  imageContainer: {
    position: "relative",
    width: 80,
    height: 70,
    marginTop: 10,
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  removeIcon: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: Colors.GRAY,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  removeText: {
    color: Colors.WHITE,
    fontSize: 20,
    lineHeight: 20,
  },
  submitButton: {
    marginTop: 10,
    backgroundColor: Colors.GREEN,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    alignItems: "center",
    alignSelf: "center",
  },
  submitButtonDisabled: {
    backgroundColor: Colors.GRAY,
  },
  submitText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "poppins-bold",
  },
  warningText: {
    fontSize: 12,
    color: Colors.RED,
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
  },
});