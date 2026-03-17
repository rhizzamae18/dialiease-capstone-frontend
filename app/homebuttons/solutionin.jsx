import React, { useState, useEffect, useContext, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  LogBox,
  Alert,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import * as SecureStore from "expo-secure-store";
import { useLocalSearchParams } from "expo-router";

import Colors from "../../constants/Colors";
import { FontAwesome5 } from "@expo/vector-icons";
import Reminders from "../../components/Solution/Reminders";
import HeaderIn from "../../components/Solution/Headerin";
import { NotificationContext } from "../../context/NotificationContext";
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get("window").width;
const API_BASE_URL = "http://10.79.139.222:3000";

// Ignore specific warnings
LogBox.ignoreLogs([
  "VirtualizedLists should never be nested inside plain ScrollViews",
  "VirtualizedLists should never be nested",
]);

export default function SolutionIn() {
  const { user } = useContext(NotificationContext);
  const params = useLocalSearchParams();

  // IoT Connection States
  const [iotDeviceStatus, setIotDeviceStatus] = useState(null);
  const [iotWeight, setIotWeight] = useState(null);
  const [realTimeWeight, setRealTimeWeight] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [weightReached2000, setWeightReached2000] = useState(false);

  // 🆕 REAL TIMER STATES
  const [fillingTimerVisible, setFillingTimerVisible] = useState(false);
  const [remainingVolume, setRemainingVolume] = useState(null);
  const [fillingInProgress, setFillingInProgress] = useState(false);
  const [fillingCompleted, setFillingCompleted] = useState(false);
  const [dwellInProgress, setDwellInProgress] = useState(false);
  const [treatmentReadyToSubmit, setTreatmentReadyToSubmit] = useState(false);

  // 🆕 ACTUAL TIMER VARIABLES
  const [fillingTime, setFillingTime] = useState(0); // in seconds
  const [currentVolume, setCurrentVolume] = useState(0);
  const [peakWeight, setPeakWeight] = useState(0);
  const [inStartedTime, setInStartedTime] = useState(null);
  const [inFinishedTime, setInFinishedTime] = useState(null);
  const [currentInId, setCurrentInId] = useState(null);
  const [dwellTime, setDwellTime] = useState(0); // in seconds
  const [dwellActive, setDwellActive] = useState(false);

  // 🆕 TIMER INTERVALS
  const fillingTimerRef = useRef(null);

  const [showFillingStarted, setShowFillingStarted] = useState(false);

  const [showSummary, setShowSummary] = useState(false);
  const [summaryData, setSummaryData] = useState(null);

  // Existing states
  const [openDialysate, setOpenDialysate] = useState(false);
  const [valueDialysate, setValueDialysate] = useState(null);
  const [itemsDialysate, setItemsDialysate] = useState([
    { label: "Yellow (1.5%)", value: "yellow" },
    { label: "Green (2.5%)", value: "green" },
    { label: "Red (4.25%)", value: "red" },
  ]);

  const [openDwell, setOpenDwell] = useState(false);
  const [valueDwell, setValueDwell] = useState(null);
  const [itemsDwell, setItemsDwell] = useState([
    { label: "4 hours", value: "4" },
    { label: "6 hours", value: "6" },
    { label: "8 hours", value: "8" },
  ]);

  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [prescriptionData, setPrescriptionData] = useState(null);
  const [todayTreatments, setTodayTreatments] = useState({
    completed: 0,
    total: 0,
  });

  // 🆕 FORMAT TIME FOR DISPLAY
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const prevWeightRef = useRef(null);
  const initialWeightRef = useRef(null);

  // -------------------- HELPER --------------------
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

  // Format seconds to HH:MM:SS
  function formatTimeHMS(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  }

  // -------------------- TIMER INTERVAL --------------------
  useEffect(() => {
    let interval = null;
    if (fillingInProgress) {
      interval = setInterval(() => {
        setFillingTime((prev) => prev + 1);
      }, 1000);
    } else clearInterval(interval);
    return () => clearInterval(interval);
  }, [fillingInProgress]);

  // -------------------- START FILLING DETECTION --------------------
  useEffect(() => {
    if (!prescriptionData?.pd_fill_volume || realTimeWeight <= 0) return;

    const prevWeight = prevWeightRef.current ?? realTimeWeight;

    // Show modal if bag is full
    if (realTimeWeight >= 2000 && !fillingTimerVisible) {
      setFillingTimerVisible(true);
    }

    // Start filling when weight drops below threshold
    if (prevWeight >= 2000 && realTimeWeight < 2000 && !fillingInProgress) {
      setShowFillingStarted(true);
      setFillingInProgress(true);
      initialWeightRef.current = realTimeWeight;

      const now = new Date();
      setInStartedTime(formatDateForMySQL(now));
    }

    prevWeightRef.current = realTimeWeight;
  }, [realTimeWeight, prescriptionData, fillingInProgress, fillingTimerVisible]);

  // -------------------- FILLING TRACKING + AUTO-STOP --------------------
useEffect(() => {
  if (!fillingInProgress || !prescriptionData?.pd_fill_volume) return;

  // ✅ Treat 2000ml as full bag
  const fullBagML = 2000;

  // ✅ Compute filled & remaining in kg for logic
  const filledKG = (fullBagML - realTimeWeight) / 1000; // ml → kg
  const remainingKG = prescriptionData.pd_fill_volume - filledKG;

  // ✅ Display in ML for UI
  setCurrentVolume(fullBagML - realTimeWeight); // ml
  setRemainingVolume(remainingKG > 0 ? remainingKG * 1000 : 0); // convert kg → ml

  // ✅ Auto-stop when prescribed fill volume reached
  if (filledKG >= prescriptionData.pd_fill_volume) {
    setFillingInProgress(false);

    const now = new Date();
    setInFinishedTime(formatDateForMySQL(now));

    // ✅ UPDATED: Use dropdown value OR prescription data ONLY (no hardcoded fallback)
    const dwellHours = valueDwell || 
      (prescriptionData?.pd_dwell_time ? prescriptionData.pd_dwell_time.toString() : null);

    setSummaryData({
      InStarted: inStartedTime,
      InFinished: formatDateForMySQL(now),
      VolumeIn: fullBagML - realTimeWeight, // ml
      Dialysate: valueDialysate,
      Dwell: dwellHours
    });

    setShowSummary(true);
  }
}, [realTimeWeight, fillingInProgress, prescriptionData, valueDwell]);

 // -------------------- MODAL CLOSE HANDLER --------------------
const handleCloseModal = async () => {
  setFillingTimerVisible(false);
  setFillingInProgress(false);
  setFillingTime(0);
  setRemainingVolume(null);
  initialWeightRef.current = null;

  // ✅ UPDATED: Use dropdown value OR prescription data ONLY (no hardcoded fallback)
  const dwellHours = valueDwell || 
                    (prescriptionData?.pd_dwell_time ? prescriptionData.pd_dwell_time.toString() : null);

  // Update summary panel with dwell time
  setSummaryData((prev) => ({
    ...prev,
    InStarted: inStartedTime,
    InFinished: inFinishedTime,
    VolumeIn: currentVolume,
    Dialysate: valueDialysate,
    Dwell: dwellHours
  }));

  setShowSummary(true);

  // 🆕 START DWELL TIMER AND SAVE TO SECURE STORE
  if (prescriptionData?.pd_dwell_time || valueDwell) {
    const dwellHoursValue = valueDwell ? parseFloat(valueDwell) : prescriptionData.pd_dwell_time;
    const dwellSeconds = dwellHoursValue * 60 * 60; // hours → seconds
    setDwellTime(dwellSeconds);
    setDwellActive(true);

    // Save to Secure Store so home component can access it
    try {
      await SecureStore.setItemAsync(
        `dwellTime-${userId}`,
        JSON.stringify({ 
          dwellSeconds, 
          startTime: Date.now() 
        })
      );
    } catch (err) {
      console.error("Error saving dwell timer:", err);
    }
  }
};

  // -------------------- DWELL TIMER COUNTDOWN --------------------
  useEffect(() => {
    if (!dwellActive || dwellTime <= 0) return;

    const interval = setInterval(() => {
      setDwellTime(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setDwellActive(false);
          Alert.alert("⏱️ Dwell Complete", "Patient can now proceed with next step.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [dwellActive, dwellTime]);

// -------------------- SUBMIT SUMMARY --------------------
const handleSubmitSummary = async () => {
  try {
    // First, get the patient ID for this user
    const patientId = await fetchPatientId(userId);
    
    if (!patientId) {
      Alert.alert("Error", "Patient ID not found. Please complete patient registration first.");
      return;
    }

    // Convert dwell time from hours to seconds for database storage
    const dwellHours = summaryData.Dwell || valueDwell;
    const dwellSeconds = dwellHours ? parseInt(dwellHours) * 3600 : null;

    const treatmentData = {
      InStarted: summaryData.InStarted,
      InFinished: summaryData.InFinished,
      VolumeIn: summaryData.VolumeIn,
      Dialysate: summaryData.Dialysate || valueDialysate,
      Dwell: dwellSeconds, // Save as seconds in database
      patientID: patientId // ✅ ADD PATIENT ID HERE
    };

    console.log('Submitting treatment data:', treatmentData);

    const response = await fetch("http://10.79.139.222:3000/api/insolution", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(treatmentData)
    });

    if (response.ok) {
      const result = await response.json(); // ✅ Get the response with ID
      
      console.log('✅ In-solution created with ID:', result.id);
      
      // ✅ SAVE THE IN_ID TO SECURESTORE - ADD THIS PART
      if (result.id) {
        await SecureStore.setItemAsync("currentIN_ID", result.id.toString());
        console.log('✅ Current IN_ID saved to SecureStore:', result.id);
        
        Alert.alert("✅ Success", `Treatment saved successfully! IN_ID: ${result.id}`);
      } else {
        Alert.alert("✅ Success", "Treatment saved successfully!");
      }
      
      setShowSummary(false);
      setSummaryData(null);
      setInStartedTime(null);
      setInFinishedTime(null);
      
      // Reset form for next treatment
      setValueDialysate(null);
      setValueDwell(null);
      
      // Refresh today's treatments count
      await fetchTodayTreatments();
    } else {
      const errorText = await response.text();
      console.error('Server error:', errorText);
      Alert.alert("⚠️ Error", "Failed to save treatment.");
    }
  } catch (err) {
    console.error("Error saving treatment:", err);
    Alert.alert("⚠️ Error", "Something went wrong while saving treatment.");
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

  // Monitor IoT device status and weight automatically
  const startIoTMonitoring = () => {
    // Check device status every 5 seconds
    const statusInterval = setInterval(fetchIoTDeviceStatus, 5000);
    
    // Check weight every 2 seconds for faster response
    const weightInterval = setInterval(fetchIoTWeight, 2000);

    return () => {
      clearInterval(statusInterval);
      clearInterval(weightInterval);
    };
  };

  // Add this function to your Solution In component
  const fetchPatientId = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/patients/user/${userId}`);
      const data = await response.json();
      
      if (data.success && data.patient) {
        const patientID = data.patient.patientID;
        console.log('✅ Patient ID found:', patientID);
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

  const fetchIoTWeight = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/iot/weight`);
      const data = await response.json();

      const currentWeight = data.weight * 1000;
      const currentWeightML = Math.round(currentWeight);

      console.log(`🔍 WEIGHT: ${currentWeightML}ml | Peak: ${peakWeight}ml | FillingInProgress: ${fillingInProgress} | TimerVisible: ${fillingTimerVisible}`);

      setRealTimeWeight(currentWeightML);

      // 🔼 Update Peak Weight
      if (currentWeightML > peakWeight) {
        setPeakWeight(currentWeightML);
      }

      // 1️⃣ SHOW TIMER when bag reaches 2000ml (Ready for installation)
      if (currentWeightML >= 2000 && !fillingTimerVisible && !fillingInProgress && !fillingCompleted) {
        console.log('🎯 2000ml REACHED - Showing timer (Ready for Installation)');
        setFillingTimerVisible(true);
        setWeightReached2000(true);
      }

      // 2️⃣ START FILLING when weight drops (bag installed)
      if (fillingTimerVisible && !fillingInProgress && currentWeightML < 1800 && peakWeight >= 2000) {
        console.log(`🚀 INSTALLATION DETECTED! Weight dropped from ${peakWeight}ml to ${currentWeightML}ml`);
        
        setTimeout(() => {
          console.log("🔥 DEBUG: Triggering startFillingTimer()");
          startFillingTimer();
        }, 300);
      }

      // 3️⃣ MONITOR FILLING PROGRESS
      if (fillingInProgress) {
        const targetVolume = prescriptionData?.pd_fill_volume || 2000;
        const installedVolume = peakWeight - currentWeightML;
        setCurrentVolume(installedVolume);

        console.log(`📊 Filling Progress: ${installedVolume}ml / ${targetVolume}ml | Time: ${fillingTime}s`);

        if (installedVolume >= targetVolume && !fillingCompleted) {
          console.log('✅ TARGET VOLUME REACHED! Completing filling...');
          completeFilling();
        }
      }

      // 4️⃣ RESET if bag removed before installation
      if (currentWeightML < 1500 && fillingTimerVisible && !fillingInProgress) {
        console.log('📉 Weight too low - Hiding timer');
        setFillingTimerVisible(false);
        setWeightReached2000(false);
      }

    } catch (error) {
      console.log('Error fetching IoT weight:', error);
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
    if (realTimeWeight >= 2000) {
      return { 
        status: "Target Reached! 🎯", 
        color: Colors.GREEN,
        message: "Ready to start treatment" 
      };
    } else if (realTimeWeight >= 1500) {
      return { 
        status: "Almost There! ⚡", 
        color: Colors.ORANGE,
        message: "Approaching target volume" 
      };
    } else if (realTimeWeight >= 1000) {
      return { 
        status: "Good Progress! 📈", 
        color: Colors.BLUE,
        message: "Halfway to target" 
      };
    } else if (realTimeWeight > 50) {
      return { 
        status: "Measuring... 🔄", 
        color: Colors.PRIMARY,
        message: "Fluid bag detected" 
      };
    } else {
      return { 
        status: "Waiting... ⏳", 
        color: Colors.GRAY,
        message: "Place fluid bag on scale" 
      };
    }
  };

  // Refresh function
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await checkIoTStatus();
      await fetchLatestPrescription();
    } catch (error) {
      console.log('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Get user ID from context or params
  useEffect(() => {
    const getUserId = async () => {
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
        } else {
          Alert.alert("Error", "No user ID found. Please log in again.");
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error getting user ID:", error);
        Alert.alert("Error", "Failed to get user information");
        setIsLoading(false);
      }
    };

    getUserId();
  }, [user, params.userId]);

  // Initialize IoT monitoring when component loads
  useEffect(() => {
    checkIoTStatus();
    const cleanup = startIoTMonitoring();
    return cleanup;
  }, []);

  // 🆕 DAGDAG DITO - SIMPLE WEIGHT MONITORING FOR AUTOMATION
  useEffect(() => {
    console.log(`🎯 WEIGHT CHECK: ${realTimeWeight}ml | TimerVisible: ${fillingTimerVisible} | FillingInProgress: ${fillingInProgress}`);

    // 1. KAPAG UMABOT NA SA 2000ml → IPAKITA ANG TIMER
    if (realTimeWeight >= 2000 && !fillingTimerVisible && !fillingInProgress && !fillingCompleted) {
      console.log("🎯 2000ml REACHED - Showing timer (Ready for Installation)");
      setFillingTimerVisible(true);
      setWeightReached2000(true);
    }

    // 2. KAPAG BUMABA NA ANG WEIGHT MULA 2000ml → IBSIG SABIHIN NAGSIMULA NA ANG FILLING
    if (fillingTimerVisible && realTimeWeight < 2000 && !fillingInProgress && peakWeight >= 2000) {
      console.log("💧 Filling started automatically...");
      console.log(`📉 Weight dropped from ${peakWeight}ml to ${realTimeWeight}ml`);
      
      // 🎯 AUTO-START ANG STOPWATCH
      setTimeout(() => {
        console.log("🔥 DEBUG: Auto-starting filling timer...");
        startFillingTimer();
      }, 300);
    }

  }, [realTimeWeight, fillingTimerVisible, fillingInProgress, fillingCompleted, peakWeight]);

  // Parse percentage value from string
  const parsePercentage = (percentageStr) => {
    if (!percentageStr) return null;

    // Remove any percentage signs and trim whitespace
    const cleanStr = percentageStr.toString().replace("%", "").trim();

    // Parse as float
    const percentage = parseFloat(cleanStr);

    // Return if valid number
    return isNaN(percentage) ? null : percentage;
  };

  // Calculate remaining exchanges and determine dwell time
  const calculateDwellTime = (prescription, completedTreatments) => {
    if (!prescription) return null;

    // ✅ USE PRESCRIPTION DWELL TIME IF AVAILABLE
    if (prescription.pd_dwell_time) {
      return prescription.pd_dwell_time.toString();
    }

    const totalExchanges = prescription.pd_total_exchanges || 0;
    const remainingExchanges = totalExchanges - completedTreatments;

    // Get fill volume from prescription
    const fillVolume = prescription.pd_fill_volume;

    // Determine dwell time based on remaining exchanges and fill volume
    if (remainingExchanges <= 1) {
      return "8"; // 8 hours
    } else if (fillVolume >= 2000) {
      return "6"; // 6 hours
    } else {
      return "4"; // 4 hours
    }
  };

  // Fetch today's treatment count
  const fetchTodayTreatments = async () => {
    if (!userId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/treatments/today/${userId}`
      );

      if (!response.ok) {
        console.warn('Failed to fetch today treatments, using default values');
        // Return default values if API fails
        setTodayTreatments({
          completed: 0,
          total: prescriptionData?.pd_total_exchanges || 0,
        });
        return 0;
      }

      const data = await response.json();
      console.log("Today's treatments:", data);

      if (data.success) {
        setTodayTreatments({
          completed: data.completed,
          total: data.total,
        });
        return data.completed;
      } else {
        // Handle API success but no data
        setTodayTreatments({
          completed: 0,
          total: prescriptionData?.pd_total_exchanges || 0,
        });
        return 0;
      }
    } catch (error) {
      console.error("Error fetching today's treatments:", error);
      // Use default values on error
      setTodayTreatments({
        completed: 0,
        total: prescriptionData?.pd_total_exchanges || 0,
      });
      return 0;
    }
  };

  // Fetch latest prescription data
  const fetchLatestPrescription = async () => {
    if (!userId) {
      console.log("No user ID available yet");
      return;
    }

    try {
      setIsLoading(true);

      console.log("Fetching prescription for user ID:", userId);

      // Fetch today's treatments first to get completed count
      const completedTreatments = await fetchTodayTreatments();

      const prescriptionResponse = await fetch(
        `${API_BASE_URL}/api/prescriptions/user/${userId}`
      );

      if (!prescriptionResponse.ok) {
        throw new Error(`HTTP error! status: ${prescriptionResponse.status}`);
      }

      const prescriptionData = await prescriptionResponse.json();
      console.log("Prescription API response:", prescriptionData);

      if (prescriptionData.success && prescriptionData.prescription) {
        setPrescriptionData(prescriptionData.prescription);
        populateFormFields(prescriptionData.prescription, completedTreatments);
      } else {
        Alert.alert("Info", "No prescription found for this patient");
      }
    } catch (error) {
      console.error("Error fetching prescription:", error);
      Alert.alert(
        "Error",
        "Failed to load prescription data: " + error.message
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Populate form fields with prescription data
  const populateFormFields = (prescription, completedTreatments) => {
    console.log("Populating form with prescription:", prescription);
    console.log("Completed treatments today:", completedTreatments);

    // Set dialysate based on pd_bag_percentages
    if (prescription.pd_bag_percentages) {
      let percentages = prescription.pd_bag_percentages;

      console.log("Raw pd_bag_percentages:", percentages);

      // Handle different formats
      let percentageValue = null;

      if (typeof percentages === "string") {
        // Try to parse as JSON first
        try {
          const parsed = JSON.parse(percentages);
          if (Array.isArray(parsed) && parsed.length > 0) {
            percentageValue = parsePercentage(parsed[0]);
          }
        } catch (e) {
          // If JSON parsing fails, treat as direct string
          console.log("Not JSON, treating as direct string");
          percentageValue = parsePercentage(percentages);
        }
      } else if (Array.isArray(percentages) && percentages.length > 0) {
        percentageValue = parsePercentage(percentages[0]);
      } else if (typeof percentages === "number") {
        percentageValue = percentages;
      }

      console.log("Parsed percentage value:", percentageValue);

      // Map percentage to dialysate color
      if (percentageValue !== null) {
        switch (percentageValue) {
          case 1.5:
            setValueDialysate("yellow");
            break;
          case 2.5:
            setValueDialysate("green");
            break;
          case 4.25:
            setValueDialysate("red");
            break;
          default:
            console.log("No matching percentage found, using default");
            setValueDialysate("yellow"); // Default
        }
      } else {
        console.log("No valid percentage found");
      }
    }

    // Calculate and set dwell time based on prescription and completed treatments
    const calculatedDwellTime = calculateDwellTime(
      prescription,
      completedTreatments
    );
    if (calculatedDwellTime) {
      setValueDwell(calculatedDwellTime);
      console.log("Calculated dwell time:", calculatedDwellTime, "hours");
    }

    // Display treatment progress information
    const totalExchanges = prescription.pd_total_exchanges || 0;
    const remainingExchanges = totalExchanges - completedTreatments;

    console.log(
      `Treatment progress: ${completedTreatments}/${totalExchanges} completed, ${remainingExchanges} remaining`
    );
  };

  // Fetch prescription when user ID is available
  useEffect(() => {
    if (userId) {
      fetchLatestPrescription();
    }
  }, [userId]);

  const handleSubmit = async () => {
    if (!valueDialysate || !valueDwell) {
      Alert.alert("Error", "Please ensure all fields are properly populated");
      return;
    }

    if (!userId) {
      Alert.alert("Error", "No user ID found. Please log in again.");
      return;
    }

    if (!prescriptionData) {
      Alert.alert("Error", "No prescription data found");
      return;
    }

    // Check if treatment is ready to submit
    if (!treatmentReadyToSubmit) {
      Alert.alert(
        "Not Ready", 
        "Treatment is not yet completed. Please wait for the process to finish.",
        [{ text: "OK" }]
      );
      return;
    }

    submitFinalRecord();
  };

  // 🆕 SUBMIT FINAL RECORD
  const submitFinalRecord = async () => {
    try {
      console.log('✅ SUBMITTING FINAL TREATMENT RECORD');
      
      // Refresh to get updated treatment count
      await fetchLatestPrescription();
      
      // Reset everything
      setFillingTimerVisible(false);
      setFillingInProgress(false);
      setFillingCompleted(false);
      setDwellInProgress(false);
      setTreatmentReadyToSubmit(false);
      setFillingTime(0);
      setDwellTime(0);
      setCurrentVolume(0);
      setPeakWeight(0);
      setInStartedTime(null);
      setCurrentInId(null);
      setValueDialysate(null);
      setValueDwell(null);
      
      Alert.alert(
        "Success", 
        "Treatment record submitted successfully!",
        [{ text: "OK" }]
      );
      
    } catch (error) {
      console.error('Error submitting final record:', error);
      Alert.alert("Error", "Failed to submit treatment record");
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <HeaderIn />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading prescription data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderIn />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        nestedScrollEnabled={true}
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
              Peritoneal Dialysis Treatment : Solution In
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
              
              {/* Real-time Weight Display */}
              <View style={styles.weightDisplayContainer}>
                <View style={styles.weightInfo}>
                  <Text style={styles.weightLabel}>Current Weight:</Text>
                  <Text style={styles.weightValue}>
                    {realTimeWeight > 0 ? `${realTimeWeight}ml` : "0ml"}
                  </Text>
                </View>
                
                <View style={styles.weightInfo}>
                  <Text style={styles.weightLabel}>Target to Start:</Text>
                  <Text style={styles.weightValue}>2000ml</Text>
                </View>

                {/* Progress Bar */}
                {realTimeWeight > 0 && (
                  <View style={styles.progressSection}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill,
                          { 
                            width: `${Math.min((realTimeWeight / 2000) * 100, 100)}%`,
                            backgroundColor: getWeightStatus().color
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {Math.min(realTimeWeight, 2000)} / 2000 ml
                    </Text>
                  </View>
                )}

                {/* Status Indicator */}
                <View style={[styles.statusIndicator, { backgroundColor: getWeightStatus().color }]}>
                  <Text style={styles.statusText}>
                    {getWeightStatus().status}
                  </Text>
                  <Text style={styles.statusMessage}>
                    {getWeightStatus().message}
                  </Text>
                </View>

                {weightReached2000 && (
                  <View style={styles.treatmentReadyContainer}>
                    {/* <Text style={styles.treatmentReadyText}>
                      🎯 Ready to Start Treatment!
                    </Text> */}
                  </View>
                )}
              </View>

              {/* 🆕 REAL TIMER DISPLAY SECTION */}
              {fillingTimerVisible && (
                <View style={styles.timerContainer}>
                  {/* Timer content */}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.disconnectedSection}>
              <FontAwesome5 name="bluetooth" size={20} color={Colors.GRAY} />
              <Text style={styles.disconnectedText}>
                IoT Scale is currently offline
              </Text>
              <Text style={styles.disconnectedSubtext}>
                Turn on the scale to enable automatic weight tracking
              </Text>
            </View>
          )}

          {/* DWELL TIMER */}
          {dwellActive && (
            <Text style={{ fontSize: 16, color: 'purple', marginTop: 10 }}>
               Dwell Time Remaining: {Math.floor(dwellTime / 3600)}h {Math.floor((dwellTime % 3600) / 60)}m {dwellTime % 60}s
            </Text>
          )}

          {/* Treatment Progress Info */}
          {prescriptionData && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                Today's Progress: {todayTreatments.completed}/
                {todayTreatments.total} exchanges completed
              </Text>
              {prescriptionData.pd_fill_volume && (
                <Text style={styles.progressText}>
                  Fill Volume to Complete: {prescriptionData.pd_fill_volume} ml
                </Text>
              )}
              {prescriptionData.pd_total_exchanges && (
                <Text style={styles.progressText}>
                  Total Exchanges: {prescriptionData.pd_total_exchanges} per day
                </Text>
              )}
            </View>
          )}

          {/* Dialysate Selection */}
          <View style={[styles.row, { zIndex: openDialysate ? 2000 : 1 }]}>
            <View style={styles.fullWidthInput}>
              <Text style={styles.label}>Dialysate *</Text>
              <DropDownPicker
                placeholder="Select Dialysate"
                placeholderStyle={styles.placeholderStyle}
                open={openDialysate}
                value={valueDialysate}
                items={itemsDialysate}
                setOpen={setOpenDialysate}
                setValue={setValueDialysate}
                setItems={setItemsDialysate}
                style={styles.dropdown}
                dropDownContainerStyle={[
                  styles.dropdownContainer,
                  { zIndex: openDialysate ? 2000 : 1 },
                ]}
                textStyle={styles.dropdownText}
                listMode="SCROLLVIEW"
                scrollViewProps={{
                  nestedScrollEnabled: true,
                }}
                ArrowDownIconComponent={() => (
                  <FontAwesome5
                    name="chevron-down"
                    size={11}
                    color={Colors.PRIMARY}
                  />
                )}
                ArrowUpIconComponent={() => (
                  <FontAwesome5
                    name="chevron-up"
                    size={11}
                    color={Colors.PRIMARY}
                  />
                )}
                disabled={fillingTimerVisible}
              />
            </View>
          </View>

          {/* Dwell Time Selection */}
          <View style={[styles.row, { zIndex: openDwell ? 1000 : 1 }]}>
            <View style={styles.fullWidthInput}>
              <Text style={styles.label}>Dwell Time *</Text>
              <DropDownPicker
                placeholder="Select Dwell Time"
                placeholderStyle={styles.placeholderStyle}
                open={openDwell}
                value={valueDwell}
                items={itemsDwell}
                setOpen={setOpenDwell}
                setValue={setValueDwell}
                setItems={setItemsDwell}
                style={styles.dropdown}
                dropDownContainerStyle={[
                  styles.dropdownContainer,
                  { zIndex: openDwell ? 1000 : 1 },
                ]}
                textStyle={styles.dropdownText}
                listMode="SCROLLVIEW"
                scrollViewProps={{
                  nestedScrollEnabled: true,
                }}
                ArrowDownIconComponent={() => (
                  <FontAwesome5
                    name="chevron-down"
                    size={11}
                    color={Colors.PRIMARY}
                  />
                )}
                ArrowUpIconComponent={() => (
                  <FontAwesome5
                    name="chevron-up"
                    size={11}
                    color={Colors.PRIMARY}
                  />
                )}
                disabled={fillingTimerVisible}
              />
            </View>
          </View>

          {/* 🆕 UPDATED TREATMENT SUMMARY */}
          {showSummary && summaryData && (
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Treatment Summary</Text>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Start Time:</Text>
                <Text style={styles.summaryValue}>{summaryData.InStarted}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>End Time:</Text>
                <Text style={styles.summaryValue}>{summaryData.InFinished}</Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Volume In:</Text>
                <Text style={styles.summaryValue}>{summaryData.VolumeIn} ml</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Dialysate:</Text>
                <Text style={styles.summaryValue}>
                  {summaryData.Dialysate === 'yellow' ? 'Yellow (1.5%)' : 
                  summaryData.Dialysate === 'green' ? 'Green (2.5%)' : 
                  summaryData.Dialysate === 'red' ? 'Red (4.25%)' : 'N/A'}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Dwell Time:</Text>
                <Text style={styles.summaryValue}>
                  {summaryData.Dwell ? `${summaryData.Dwell} hours` : 'Not specified'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmitSummary}
              >
                <Text style={styles.submitButtonText}>
                  Submit Treatment Record
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* 🆕 Reset Button */}
          {treatmentReadyToSubmit && (
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={() => {
                // Stop any running timers
                setFillingTimerVisible(false);
                setFillingInProgress(false);
                setFillingCompleted(false);
                setDwellInProgress(false);
                setTreatmentReadyToSubmit(false);
                setFillingTime(0);
                setDwellTime(0);
                setCurrentVolume(0);
                setPeakWeight(0);
                setInStartedTime(null);
                setCurrentInId(null);
                Alert.alert("Reset", "Ready for new treatment session");
              }}
            >
              <Text style={styles.resetButtonText}>
                START NEW TREATMENT
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flexWrap: "nowrap", width: "100%" }}>
          <Reminders />
        </View>
      </ScrollView>

      {/* 🆕 SINGLE MODAL - Filling In Progress only */}
      <Modal
        transparent={true}
        visible={fillingTimerVisible}
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0,0,0,0.5)"
        }}>
          <View style={{
            width: "80%",
            padding: 20,
            borderRadius: 12,
            backgroundColor: "white",
            alignItems: "center"
          }}>
            <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 10 }}>
              🔄 Filling In Progress
            </Text>

            {/* Stopwatch display */}
            <Text style={{ fontSize: 32, marginVertical: 20, fontWeight: 'bold' }}>
              {formatTime(fillingTime)}
            </Text>

            {/* Progress info */}
            <View style={{ alignItems: 'center' }}>
              {showFillingStarted && (
                <Text style={{ fontSize: 16, color: 'blue', marginBottom: 5 }}>
                  🚀 Filling Started!
                </Text>
              )}

              {fillingInProgress ? (
                <Text style={{ fontSize: 16, color: 'green', marginBottom: 10 }}>
                  ⏱️ Stopwatch running
                </Text>
              ) : (
                <Text style={{ fontSize: 16, color: 'orange', marginBottom: 10 }}>
                  ✅ Filling complete or standby
                </Text>
              )}

              <Text style={{ fontSize: 14, color: '#666', marginTop: 5 }}>
                Filled: {currentVolume}ml / {prescriptionData?.pd_fill_volume || 0}ml
              </Text>

              <Text style={{ fontSize: 14, color: '#666' }}>
                Remaining Balance: {remainingVolume !== null ? `${remainingVolume}ml` : "--"}
              </Text>
            </View>

            {/* Manual Close Button */}
            <TouchableOpacity
              style={{
                marginTop: 20,
                paddingVertical: 10,
                paddingHorizontal: 20,
                borderRadius: 8,
                backgroundColor: "#e74c3c"
              }}
              onPress={handleCloseModal}
            >
              <Text style={{ color: "white", fontWeight: "bold" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    marginBottom: 20,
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
  // IoT Styles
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
  // Weight Display Styles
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
  progressSection: {
    marginTop: 15,
    marginBottom: 10,
  },
  progressBar: {
    height: 12,
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressText: {
    fontSize: 12,
    color: Colors.DGRAY,
    textAlign: 'center',
    fontWeight: '500',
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
    marginBottom: 4,
  },
  statusMessage: {
    fontSize: 12,
    color: Colors.WHITE,
    textAlign: 'center',
  },
  treatmentReadyContainer: {
    backgroundColor: Colors.GREEN,
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  treatmentReadyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.WHITE,
  },
  // Summary Container Styles
  summaryContainer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: Colors.LIGHT_BLUE,
    borderRadius: 12,
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: Colors.PRIMARY,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.PRIMARY,
    marginBottom: 15,
    textAlign: 'center',
    fontFamily: 'poppins-bold',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 5,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.PRIMARY,
    fontWeight: '600',
    fontFamily: 'poppins-med',
    flex: 1,
  },
  summaryValue: {
    fontSize: 14,
    color: Colors.DARK,
    fontWeight: '500',
    fontFamily: 'poppins-med',
    flex: 1,
    textAlign: 'right',
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: Colors.GREEN,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonText: {
    color: Colors.WHITE,
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'poppins-bold',
  },
  resetButton: {
    marginTop: 10,
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: "center",
    width: "100%",
  },
  resetButtonText: {
    color: Colors.WHITE,
    fontSize: 14,
    fontWeight: 'bold',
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
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
    gap: 10,
    marginBottom: 20,
  },
  fullWidthInput: {
    width: "100%",
    marginBottom: 10,
  },
  label: {
    fontSize: 12,
    marginBottom: 8,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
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
  dropdown: {
    borderColor: "#A8B8DA",
    borderWidth: 1,
    borderRadius: 10,
    height: 50,
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 10,
  },
  dropdownContainer: {
    borderColor: "#A8B8DA",
    borderWidth: 1,
    borderRadius: 10,
    maxHeight: 120,
  },
  dropdownText: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  placeholderStyle: {
    color: Colors.DGRAY,
    fontFamily: "poppins-med",
    fontSize: 12,
  },
  timerContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});