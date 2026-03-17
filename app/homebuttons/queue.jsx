import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Linking,
  Platform,
  RefreshControl,
  Modal,
  TextInput,
} from "react-native";
import React, { useState, useEffect } from "react";
import Header from "../../components/Checkup/Header";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import * as Location from "expo-location";
import Reminders from "./Reminders";

const screenWidth = Dimensions.get("window").width;
const API_BASE_URL = "http://10.79.139.222:3000";

// Define the coordinates of your designated area (hospital/clinic)
const DESIGNATED_LOCATION = {
  // EMULATOR LOC
  // latitude: 37.4219979,
  // longitude: -122.0839998,
  // radius: 0.5,

  latitude: 14.9600398,
  longitude: 120.8897068,
  radius: 0.5,
};

export default function Queue() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [isInDesignatedArea, setIsInDesignatedArea] = useState(false);
  const [queueNumber, setQueueNumber] = useState(null);
  const [gettingQueue, setGettingQueue] = useState(false);
  const [locationPermission, setLocationPermission] = useState(null);
  const [hasQueueForToday, setHasQueueForToday] = useState(false);
  const [currentNumbers, setCurrentNumbers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isAppointmentDate, setIsAppointmentDate] = useState(false);
  const [isAppointmentPast, setIsAppointmentPast] = useState(false);
  const [queueStatus, setQueueStatus] = useState(null);

  // New states for check-up completion
  const [checkupDetailsModalVisible, setCheckupDetailsModalVisible] =
    useState(false);
  const [checkupDetails, setCheckupDetails] = useState(null);
  const [completingQueue, setCompletingQueue] = useState(false);

  // New states for reschedule functionality
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [submittingReschedule, setSubmittingReschedule] = useState(false);

  // Check location permissions on component mount
  useEffect(() => {
    checkLocationPermissions();
  }, []);

  const checkLocationPermissions = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setLocationPermission(status);
    } catch (error) {
      console.log("Location permission check error:", error);
      setLocationPermission("undetermined");
    }
  };

  // Load userId from SecureStore
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const storedId = await SecureStore.getItemAsync("userId");
        if (storedId) {
          setUserId(storedId);
        } else {
          router.replace("/login");
        }
      } catch (err) {
        setError("Could not read user session");
        setLoading(false);
      }
    };
    loadUserId();
  }, []);

  // Fetch schedule
  useEffect(() => {
    if (!userId) return;
    fetchScheduleData(userId);
  }, [userId]);

  // Check if user already has a queue number for today
  useEffect(() => {
    if (userId && scheduleData) {
      checkExistingQueue();
      fetchCurrentNumbers();
      checkIfAppointmentDate();
      checkIfAppointmentPast();

      // Check if check-up is Completed to show details
      if (scheduleData?.checkup_status === "Completed") {
        fetchCheckupDetails();
        // Reset queue states when checkup is Completed
        setHasQueueForToday(false);
        setQueueNumber(null);
      }
    }
  }, [userId, scheduleData]);

  // Check if today is the appointment date
  const checkIfAppointmentDate = () => {
    if (!scheduleData?.appointment_date) return false;

    const today = new Date();
    const appointmentDate = new Date(scheduleData.appointment_date);

    const isTodayAppointmentDate =
      today.getFullYear() === appointmentDate.getFullYear() &&
      today.getMonth() === appointmentDate.getMonth() &&
      today.getDate() === appointmentDate.getDate();

    setIsAppointmentDate(isTodayAppointmentDate);
    return isTodayAppointmentDate;
  };

  // Check if appointment is in the past
  const checkIfAppointmentPast = () => {
    if (!scheduleData?.appointment_date) return false;

    const today = new Date();
    const appointmentDate = new Date(scheduleData.appointment_date);

    // Set both dates to midnight for accurate comparison
    today.setHours(0, 0, 0, 0);
    appointmentDate.setHours(0, 0, 0, 0);

    const isPast = appointmentDate < today;
    setIsAppointmentPast(isPast);
    return isPast;
  };

  const fetchScheduleData = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/schedule/${id}`);
      const data = await response.json();
      if (data.success && data.schedule) {
        setScheduleData(data.schedule);
      } else {
        setScheduleData({
          appointment_date: "2025-04-17T09:00:00Z",
          confirmation_status: "Pending",
        });
      }
    } catch (error) {
      setError(error.message);
      setScheduleData({
        appointment_date: "2025-04-17T09:00:00Z",
        confirmation_status: "Pending",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCheckupDetails = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/checkup-details/${userId}`
      );
      const data = await response.json();

      if (data.success && data.checkupDetails) {
        setCheckupDetails(data.checkupDetails);

        // If check-up is Completed, show the details modal
        if (data.checkupDetails.checkup_status === "Completed") {
          setCheckupDetailsModalVisible(true);
        }
      }
    } catch (error) {
      console.log("Error fetching checkup details:", error);
    }
  };

  const completeQueue = async () => {
    try {
      setCompletingQueue(true);
      const response = await fetch(
        `${API_BASE_URL}/api/queue/complete/${userId}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (data.success) {
        // Reset queue states when checkup is completed
        setHasQueueForToday(false);
        setQueueNumber(null);
        setQueueStatus(null); // Reset queue status

        // Refresh data to update the UI
        fetchScheduleData(userId);
        setCheckupDetailsModalVisible(false);

        Alert.alert(
          "Check-up Completed",
          "Your check-up has been marked as completed. You can now view your latest schedule."
        );
      } else {
        Alert.alert("Error", data.message || "Failed to complete queue");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to complete queue. Please try again.");
    } finally {
      setCompletingQueue(false);
    }
  };
  const fetchCurrentNumbers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/queue/current`);
      const data = await response.json();

      if (data.success) {
        setCurrentNumbers(data.currentNumbers);
      }
    } catch (error) {
      console.log("Error fetching current numbers:", error);
    }
  };

  const checkExistingQueue = async () => {
    try {
      // Don't check for queue if checkup is Completed
      if (scheduleData?.checkup_status === "Completed") {
        setHasQueueForToday(false);
        setQueueNumber(null);
        setQueueStatus(null);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/queue/check/${userId}`);
      const data = await response.json();

      if (data.success && data.hasQueue && !data.checkupCompleted) {
        setHasQueueForToday(true);
        setQueueNumber(data.queueNumber);
        setQueueStatus(data.queueStatus); // Store queue status
      } else {
        setHasQueueForToday(false);
        setQueueNumber(null);
        setQueueStatus(null);
      }
    } catch (error) {
      console.log("Error checking existing queue:", error);
    }
  };

  const confirmAppointment = async (id) => {
    try {
      setConfirming(true);
      const response = await fetch(
        `${API_BASE_URL}/api/schedule/confirm/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
        }
      );
      const data = await response.json();

      if (data.success) {
        Alert.alert(
          "Check-up Confirmed",
          `${data.message}\n\nReminder: Please bring your documents and other requirements.\nPaalala: Mangyaring dalhin ang inyong mga dokumento at iba pang kailangan.`,
          [{ text: "OK", onPress: () => fetchScheduleData(id) }]
        );
      } else {
        Alert.alert("Error", data.message || "Failed to confirm appointment");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to confirm appointment. Please try again.");
    } finally {
      setConfirming(false);
    }
  };

  // Request reschedule function
  const requestReschedule = async () => {
    if (!rescheduleReason.trim()) {
      Alert.alert("Error", "Please provide a reason for rescheduling.");
      return;
    }

    setSubmittingReschedule(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/schedule/reschedule/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason: rescheduleReason,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          "Naipasa ang Reschedule Request",
          "Ang iyong request ay naipasa na. Mangyaring maghintay ng kumpirmasyon ng iyong bagong appointment date.",
          [
            {
              text: "OK",
              onPress: () => {
                setRescheduleModalVisible(false);
                setRescheduleReason("");
                // Update local state to remove the reschedule button and show success message
                setScheduleData((prevData) => ({
                  ...prevData,
                  reschedule_requested: true, // Add a flag to track reschedule request
                }));
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Error",
          data.message || "Failed to submit reschedule request"
        );
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to submit reschedule request. Please try again."
      );
    } finally {
      setSubmittingReschedule(false);
    }
  };
  // Function to calculate distance between two coordinates
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  };

  // Check if user is in designated area
  const checkLocation = async () => {
    if (!isAppointmentDate) {
      Alert.alert(
        "Not Your Appointment Date",
        `Queue numbers are only available on your appointment date: ${formatDate(
          scheduleData?.appointment_date
        )}`
      );
      return;
    }

    setLocationLoading(true);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status);

      if (status !== "granted") {
        Alert.alert(
          "Permission denied",
          "Location permission is required to get queue number",
          [
            {
              text: "Open Settings",
              onPress: () => Linking.openSettings(),
            },
            {
              text: "Cancel",
              style: "cancel",
            },
          ]
        );
        setLocationLoading(false);
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);

      const distance = calculateDistance(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude,
        DESIGNATED_LOCATION.latitude,
        DESIGNATED_LOCATION.longitude
      );

      const isWithinRadius = distance <= DESIGNATED_LOCATION.radius;
      setIsInDesignatedArea(isWithinRadius);

      if (!isWithinRadius) {
        Alert.alert(
          "Not in designated area",
          `You need to be within ${
            DESIGNATED_LOCATION.radius
          }km of the CAPD dept. to get a queue number. \nYour distance: ${distance.toFixed(
            2
          )}km\n\nKailangan nasa loob ng ${
            DESIGNATED_LOCATION.radius
          }km ng CAPD dept. para makakuha ng queue number. Ang iyong distansya: ${distance.toFixed(
            2
          )}km`,
          [
            {
              text: "OK",
              style: "cancel",
            },
          ]
        );
      } else {
        Alert.alert(
          "Location verified",
          "You are at the CAPD dept. You can now get your check-up queue number.\n\nNasa CAPD dept. ka na. Maaari ka nang kumuha ng iyong check-up queue number."
        );
      }
    } catch (error) {
      console.log("Location error:", error);
      Alert.alert("Error", "Could not get your location. Please try again.", [
        {
          text: "Cancel",
          style: "cancel",
        },
      ]);
    } finally {
      setLocationLoading(false);
    }
  };

  // Get queue number
  const getQueueNumber = async () => {
    if (!isInDesignatedArea) {
      Alert.alert(
        "Error",
        "You must be at the CAPD dept. to get a queue number."
      );
      return;
    }

    if (!isAppointmentDate) {
      Alert.alert(
        "Not Your Appointment Date",
        `Queue numbers are only available on your appointment date: ${formatDate(
          scheduleData?.appointment_date
        )}`
      );
      return;
    }

    setGettingQueue(true);
    try {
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
        setQueueNumber(data.queueNumber);
        setQueueStatus(data.queueStatus); // Store queue status from response
        setHasQueueForToday(true);
        fetchCurrentNumbers();
        Alert.alert(
          "Queue Number Assigned",
          `Your check-up queue number is: ${data.queueNumber}\n\nPlease wait for your turn.`
        );
      } else {
        Alert.alert("Error", data.message || "Failed to get queue number");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to get queue number. Please try again.");
    } finally {
      setGettingQueue(false);
    }
  };
  const onRefresh = async () => {
    setRefreshing(true);
    if (userId) {
      await fetchScheduleData(userId);
      await fetchCurrentNumbers();
      checkIfAppointmentDate();
      checkIfAppointmentPast();
    }
    setRefreshing(false);
  };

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
    });
  };

  // Determine which status to display
  // Determine which status to display
  const getStatusToDisplay = () => {
    // If checkup is Completed, show checkup status
    if (scheduleData?.checkup_status === "Completed") {
      return scheduleData.checkup_status;
    }

    // If user has a queue number for today, show QUEUE STATUS instead of checkup status
    if (hasQueueForToday || queueNumber) {
      return queueStatus || "waiting"; // Use queue status
    }

    // If appointment is in the past, show checkup status
    if (isAppointmentPast) {
      return scheduleData?.checkup_status || "unknown";
    }

    // Otherwise show confirmation status
    return scheduleData?.confirmation_status || "Pending";
  };

  // Determine status color (update to handle queue statuses)
  const getStatusColor = () => {
    const status = getStatusToDisplay().toLowerCase();

    if (status === "confirmed") return Colors.GREEN;
    if (status === "completed") return Colors.GREEN;
    if (status === "missed") return Colors.RED;
    if (status === "reschedule_requested") return Colors.ORANGE;
    if (status === "waiting") return Colors.BLUE;
    if (status === "serving") return Colors.ORANGE;
    if (status === "in-progress") return Colors.ORANGE;
    return Colors.ORANGE; // Default for pending
  };
  // Check if we should show the reschedule button
  // Check if we should show the reschedule button
  const shouldShowRescheduleButton = () => {
    // Show reschedule button only if the latest appointment date is past current date
    return isAppointmentPast;
  };

  if (loading) {
    return (
      <ScrollView style={{ backgroundColor: "#F5F8FC" }}>
        <Header />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
          <Text style={styles.loadingText}>Loading schedule...</Text>
        </View>
      </ScrollView>
    );
  }

  const statusToDisplay = getStatusToDisplay();
  const statusColor = getStatusColor();
  const showRescheduleButton = shouldShowRescheduleButton();

  return (
    <ScrollView
      style={{ backgroundColor: "#F5F8FC" }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Header />

      {/* Schedule Card */}
      <View style={styles.scheduleCard}>
        <Text style={styles.label}>
          {hasQueueForToday || queueNumber
            ? "Check-up Date:"
            : "Schedule Date:"}
        </Text>
        <Text style={styles.scheduleDate}>
          {formatDate(scheduleData?.appointment_date)}
        </Text>

        {/* Only show status if appointment is NOT past */}
        {!isAppointmentPast && (
          <>
            <Text style={styles.label}>
              {hasQueueForToday || queueNumber
                ? "Check-up Status:"
                : "Schedule Status:"}
            </Text>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {statusToDisplay}
            </Text>
          </>
        )}

        {/* Show message and reschedule button if appointment date is past AND no reschedule requested yet in database */}
        {isAppointmentPast &&
          !scheduleData?.reschedule_requested_date &&
          !scheduleData?.reschedule_request_date && (
            <>
              <Text style={styles.missedMessage}>
                You missed your check-up appointment
              </Text>
              <Text style={styles.missedMessageTagalog}>
                Hindi ka nakarating sa iyong check-up appointment
              </Text>
              <TouchableOpacity
                style={styles.rescheduleButton}
                onPress={() => setRescheduleModalVisible(true)}
              >
                <Text style={styles.rescheduleText}>Request Reschedule</Text>
              </TouchableOpacity>
            </>
          )}

        {/* Show success message if reschedule was requested (based on database fields) */}
        {isAppointmentPast &&
          (scheduleData?.reschedule_requested_date ||
            scheduleData?.reschedule_request_date) && (
            <Text style={styles.rescheduleSuccessMessage}>
              Reschedule request sent
            </Text>
          )}

        {/* Show confirm button if pending and not past */}
        {!isAppointmentPast &&
          scheduleData?.confirmation_status?.toLowerCase() === "pending" && (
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
                <Text style={styles.confirmText}>Confirm Check-up</Text>
              )}
            </TouchableOpacity>
          )}
      </View>
      {/* Only show Queue Card if appointment is not in the past or if it's today */}
      {(!isAppointmentPast || isAppointmentDate) &&
        scheduleData?.checkup_status !== "Completed" && (
          <View
            style={[
              styles.queueCard,
              scheduleData?.checkup_status === "Completed" &&
                styles.completedQueueCard,
            ]}
          >
            {hasQueueForToday || queueNumber ? (
              <View style={styles.queueNumberContainer}>
                <Text style={styles.queueNumberLabel}>Your Queue Number:</Text>
                <Text style={styles.queueNumber}>{queueNumber}</Text>
                <Text style={styles.queueStatusText}>
                  Status: {queueStatus || "waiting"}
                </Text>
                <Text style={styles.queueHelpText}>
                  {scheduleData?.checkup_status === "Completed"
                    ? "Check-up completed. Thank you!"
                    : "Please wait for your number to be called"}
                </Text>

                {scheduleData?.checkup_status === "Completed" && (
                  <TouchableOpacity
                    style={styles.viewDetailsButton}
                    onPress={() => setCheckupDetailsModalVisible(true)}
                  >
                    <Text style={styles.viewDetailsText}>
                      View Check-up Details
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <>
                <Text style={styles.queueDescription}>
                  You need to be at the CAPD dept. on your check-up schedule to
                  get your check-up queue number{"\n\n"}
                  <Text style={styles.queueDescriptionTagalog}>
                    Kailangan nasa CAPD dept. ka sa iyong check-up schedule
                    upang makuha ang iyong check-up queue number
                  </Text>
                </Text>

                {locationPermission === "denied" && (
                  <Text style={styles.warningText}>
                    Location permission denied. Please enable it in settings.
                  </Text>
                )}

                <TouchableOpacity
                  style={[
                    styles.locationButton,
                    (locationLoading || !isAppointmentDate) &&
                      styles.disabledButton,
                  ]}
                  onPress={checkLocation}
                  disabled={locationLoading || !isAppointmentDate}
                >
                  {locationLoading ? (
                    <ActivityIndicator size="small" color={Colors.WHITE} />
                  ) : (
                    <Text style={styles.buttonText}>
                      {isAppointmentDate
                        ? "Check My Location"
                        : "Not Check-up Date"}
                    </Text>
                  )}
                </TouchableOpacity>

                {isInDesignatedArea && isAppointmentDate && (
                  <TouchableOpacity
                    style={[
                      styles.queueButton,
                      gettingQueue && styles.disabledButton,
                    ]}
                    onPress={getQueueNumber}
                    disabled={gettingQueue}
                  >
                    {gettingQueue ? (
                      <ActivityIndicator size="small" color={Colors.WHITE} />
                    ) : (
                      <Text style={styles.buttonText}>Get Queue Number</Text>
                    )}
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        )}

      {/* Only show Currently in Check-up Section if user has a queue number */}
      {(hasQueueForToday || queueNumber) &&
        scheduleData?.checkup_status !== "Completed" && (
          <View style={styles.currentNumbersCard}>
            <Text style={styles.currentNumbersTitle}>
              Currently in Check-up
            </Text>
            <Text style={styles.currentNumbersSubtitle}>
              Numbers currently being served
            </Text>

            {currentNumbers.length > 0 ? (
              <View style={styles.numbersContainer}>
                {currentNumbers.map((item, index) => (
                  <View key={index} style={styles.numberItem}>
                    <Text style={styles.numberText}>{item.queue_number}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.noNumbersText}>
                No patients currently in check-up
              </Text>
            )}

            {queueNumber && currentNumbers.length > 0 && (
              <View style={styles.yourPositionContainer}>
                <Text style={styles.yourPositionText}>
                  Your number:{" "}
                  <Text style={styles.yourNumber}>{queueNumber}</Text>
                </Text>
                <Text style={styles.positionHelpText}>
                  {queueNumber <= currentNumbers[0].queue_number + 3
                    ? "Please get ready, your turn is coming soon!"
                    : "Please wait for your turn"}
                </Text>
              </View>
            )}
          </View>
        )}
      <Reminders />

      {/* Reschedule Request Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={rescheduleModalVisible}
        onRequestClose={() => {
          setRescheduleModalVisible(!rescheduleModalVisible);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Request Reschedule</Text>
            <Text style={styles.modalSubtitle}>
              Please provide a valid reason for missing your check-up:
            </Text>

            <TextInput
              style={styles.reasonInput}
              multiline
              numberOfLines={4}
              placeholder="Enter your reason here..."
              value={rescheduleReason}
              onChangeText={setRescheduleReason}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setRescheduleModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.submitButton,
                  submittingReschedule && styles.disabledButton,
                ]}
                onPress={requestReschedule}
                disabled={submittingReschedule}
              >
                {submittingReschedule ? (
                  <ActivityIndicator size="small" color={Colors.WHITE} />
                ) : (
                  <Text style={styles.submitButtonText}>Submit Request</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Check-up Details Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={checkupDetailsModalVisible}
        onRequestClose={() => {
          setCheckupDetailsModalVisible(!checkupDetailsModalVisible);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalView, styles.checkupModalView]}>
            <Text style={styles.modalTitle}>Check-up Completed</Text>

            {checkupDetails && (
              <>
                <Text style={styles.checkupDetailLabel}>Remarks:</Text>
                <Text style={styles.checkupDetailText}>
                  {checkupDetails.remarks || "No remarks provided"}
                </Text>

                {checkupDetails.new_appointment_date && (
                  <>
                    <Text style={styles.checkupDetailLabel}>
                      Next Appointment:
                    </Text>
                    <Text style={styles.checkupDetailText}>
                      {formatDate(checkupDetails.new_appointment_date)} at{" "}
                      {formatTime(checkupDetails.new_appointment_date)}
                    </Text>
                  </>
                )}
              </>
            )}

            <Text style={styles.tagalogMessage}>
              Salamat sa iyong pagbisita! Mangyaring sundin ang mga payo ng
              doktor at bumalik sa iyong susunod na appointment. Ingat sa
              pag-uwi!
            </Text>
            <Text style={styles.englishMessage}>
              Thank you for your visit! Please follow the doctor's advice and
              return for your next appointment. Have a safe trip home!
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.completeButton,
                  completingQueue && styles.disabledButton,
                ]}
                onPress={completeQueue}
                disabled={completingQueue}
              >
                {completingQueue ? (
                  <ActivityIndicator size="small" color={Colors.WHITE} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    Confirm Completion
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  completedQueueCard: {
    backgroundColor: Colors.LIGHT_GREEN,
  },

  checkupModalView: {
    maxHeight: "80%",
  },
  checkupDetailLabel: {
    fontSize: 16,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  checkupDetailText: {
    fontSize: 14,
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  tagalogMessage: {
    fontSize: 14,
    fontFamily: "poppins-reg",
    color: Colors.PRIMARY,
    marginTop: 15,
    textAlign: "center",
    fontStyle: "italic",
  },
  englishMessage: {
    fontSize: 12,
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    marginTop: 5,
    textAlign: "center",
    marginBottom: 15,
  },
  completeButton: {
    backgroundColor: Colors.GREEN,
    width: "100%",
  },
  viewDetailsButton: {
    backgroundColor: Colors.WHITE,
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  viewDetailsText: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },

  scheduleCard: {
    backgroundColor: Colors.WHITE,
    padding: 15,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    margin: 15,
    minHeight: 100,
  },
  queueCard: {
    backgroundColor: Colors.GREEN,
    padding: 15,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    margin: 15,
    marginTop: 0,
    minHeight: 180,
    justifyContent: "center",
  },
  currentNumbersCard: {
    backgroundColor: Colors.WHITE,
    margin: 15,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  currentNumbersTitle: {
    fontSize: 18,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    textAlign: "center",
    marginBottom: 5,
  },
  currentNumbersSubtitle: {
    fontSize: 14,
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    textAlign: "center",
    marginBottom: 15,
  },
  numbersContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginBottom: 15,
  },
  numberItem: {
    backgroundColor: Colors.LIGHT_BLUE,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    minWidth: 80,
  },
  numberText: {
    fontSize: 24,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  numberTime: {
    fontSize: 10,
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    marginTop: 5,
  },
  noNumbersText: {
    textAlign: "center",
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    marginVertical: 10,
  },
  yourPositionContainer: {
    backgroundColor: Colors.LIGHT_GREEN,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  yourPositionText: {
    fontSize: 16,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  yourNumber: {
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
  },
  positionHelpText: {
    fontSize: 12,
    fontFamily: "poppins-reg",
    color: Colors.GRAY,
    marginTop: 5,
    textAlign: "center",
  },
  queueTitle: {
    fontSize: 18,
    fontFamily: "poppins-bold",
    color: Colors.WHITE,
    marginBottom: 10,
  },
  queueDescription: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.WHITE,
    textAlign: "center",
    marginBottom: 10,
  },
  queueDescriptionTagalog: {
    fontSize: 11,
    fontFamily: "poppins-reg",
    color: Colors.WHITE,
  },
  queueNumberContainer: {
    alignItems: "center",
    marginVertical: 5,
  },
  queueNumberLabel: {
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.WHITE,
  },
  queueNumber: {
    fontSize: 40,
    fontFamily: "poppins-bold",
    color: Colors.WHITE,
    marginTop: 5,
  },
  queueHelpText: {
    fontSize: 10,
    fontFamily: "poppins-reg",
    color: Colors.WHITE,
    marginTop: 5,
    textAlign: "center",
  },
  warningText: {
    fontSize: 10,
    fontFamily: "poppins-med",
    color: Colors.ORANGE,
    textAlign: "center",
    marginBottom: 10,
  },
  locationButton: {
    backgroundColor: Colors.WHITE,
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center",
    width: "70%",
  },
  queueButton: {
    backgroundColor: Colors.WHITE,
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center",
    width: "70%",
  },
  buttonText: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },
  disabledButton: {
    backgroundColor: Colors.LIGHT_GRAY,
  },
  label: {
    paddingTop: 10,
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  scheduleDate: {
    fontSize: 14,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    marginVertical: 5,
    textAlign: "center",
  },
  statusText: {
    fontSize: 14,
    fontFamily: "poppins-bold",
    marginTop: 3,
  },
  confirmButton: {
    backgroundColor: Colors.GREEN,
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
    width: "50%",
  },
  confirmText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },
  rescheduleButton: {
    backgroundColor: Colors.ORANGE,
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
    width: "50%",
  },
  rescheduleText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },
  reminderTitle: {
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  reminderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 10,
    gap: 10,
    marginBottom: 20,
  },
  reminderBox: {
    width: screenWidth * 0.42,
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    margin: 5,
    marginTop: -2,
  },
  reminderText: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    textAlign: "center",
  },
  reminderTextTagalog: {
    fontSize: 10,
    fontFamily: "poppins-med",
    color: Colors.GREEN,
    textAlign: "center",
    marginTop: 2,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 50,
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    width: "90%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "poppins-bold",
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  modalSubtitle: {
    fontSize: 14,
    fontFamily: "poppins-reg",
    marginBottom: 15,
    textAlign: "center",
    color: Colors.GRAY,
  },
  reasonInput: {
    width: "100%",
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY,
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    textAlignVertical: "top",
    minHeight: 100,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    padding: 10,
    borderRadius: 8,
    width: "48%",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: Colors.LIGHT_GRAY,
  },
  submitButton: {
    backgroundColor: Colors.GREEN,
  },
  cancelButtonText: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
  },
  submitButtonText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
  },
  missedMessage: {
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.RED,
    textAlign: "center",
    marginTop: 10,
  },
  missedMessageTagalog: {
    fontSize: 12,
    fontFamily: "poppins-reg",
    color: Colors.RED,
    textAlign: "center",
    marginBottom: 10,
  },
  rescheduleSuccessMessage: {
    fontSize: 14,
    fontFamily: "poppins-med",
    color: Colors.GREEN,
    textAlign: "center",
    marginTop: 10,
  },
  queueStatusText: {
    fontSize: 12,
    fontFamily: "poppins-med",
    color: Colors.WHITE,
    marginTop: 5,
    textAlign: "center",
  },
});
