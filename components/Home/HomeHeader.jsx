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

export default function HomeHeader({ userId }) {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [expoPushToken, setExpoPushToken] = useState("");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [patientStatus, setPatientStatus] = useState("");
  const [fluidAlert, setFluidAlert] = useState(false);
  const notificationListener = useRef();
  const responseListener = useRef();
  const hasCheckedAppointments = useRef(false);
  const hasCheckedFluidBalance = useRef(false);
  const hasCheckedMissedAppointments = useRef(false);
  const hasCheckedTreatmentReminders = useRef(false);
  const bellIconRef = useRef(null);
  const [bellPosition, setBellPosition] = useState({ x: 0, y: 0 });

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

  // Load saved notifications and patient status on component mount
  useEffect(() => {
    loadSavedNotifications();
    fetchPatientStatus();
    checkNotificationPermissions();
  }, []);

  // Function to check and request notification permissions
  const checkNotificationPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      await Notifications.requestPermissionsAsync();
    }
  };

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
  // Add this function to your component, right after the fetchPatientStatus function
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

        // Show success message
        Alert.alert(
          "Status Updated",
          `Your status has been updated to: ${
            newStatus === "InEmergency" ? "Emergency" : "At Home"
          }`
        );

        // Send notification about status change
        const statusNotification = {
          id: `status-update-${Date.now()}`,
          type: "status_update",
          title: "Status Updated",
          message: `Your status has been changed to: ${
            newStatus === "InEmergency" ? "Emergency" : "At Home"
          }`,
          date: new Date().toISOString(),
          read: false,
        };

        setNotifications((prev) => {
          const updatedNotifications = [statusNotification, ...prev];
          saveNotifications(updatedNotifications);
          return updatedNotifications;
        });

        // Send push notification
        schedulePushNotification(
          "Status Updated",
          `Your status has been changed to: ${
            newStatus === "InEmergency" ? "Emergency" : "At Home"
          }`,
          { type: "status_update" }
        );
      } else {
        Alert.alert("Error", "Failed to update status");
      }
    } catch (error) {
      console.error("Error updating patient status:", error);
      Alert.alert("Error", "Failed to update status");
    }
  };
  // Check for positive fluid balances
  // Check for positive fluid balances (updated for monthly analysis)
  const checkFluidBalance = async () => {
    if (!userId || hasCheckedFluidBalance.current) return;

    try {
      const response = await fetch(
        `http://10.79.139.222:3000/api/treatments/balance/${userId}`
      );
      const data = await response.json();

      if (data.success && data.allPositive) {
        setFluidAlert(true);

        // Check if we've already sent this notification this month
        const lastFluidAlertMonth = await AsyncStorage.getItem(
          "lastFluidAlertMonth"
        );
        const currentMonth = new Date().getMonth(); // 0-11
        const currentYear = new Date().getFullYear();
        const currentMonthYear = `${currentYear}-${currentMonth}`;

        // For testing, remove the month check or add a debug mode
        const shouldSendNotification = true; // For testing, always send
        // const shouldSendNotification = lastFluidAlertMonth !== currentMonthYear; // For production

        if (shouldSendNotification) {
          console.log(
            "Sending monthly fluid retention/infection alert notification"
          );

          const positivePercentage = data.monthlyStats?.positivePercentage || 0;
          const totalTreatments = data.monthlyStats?.totalTreatments || 0;

          // Send notification
          const notificationData = {
            id: `fluid-alert-${Date.now()}`,
            type: "fluid_alert",
            title: "Monthly Fluid Balance Alert",
            message: `Based on ${totalTreatments} treatments this month, ${positivePercentage}% showed positive fluid balance. Possible ongoing fluid retention/infection. If symptoms persist, consult your healthcare provider.`,
            date: new Date().toISOString(),
            read: false,
            monthlyStats: data.monthlyStats,
          };

          setNotifications((prev) => {
            const updatedNotifications = [notificationData, ...prev];
            saveNotifications(updatedNotifications);
            return updatedNotifications;
          });

          // Send push notification - add a delay to ensure it shows
          setTimeout(() => {
            schedulePushNotification(
              "Monthly Fluid Balance Alert",
              `${positivePercentage}% of your treatments this month show positive fluid balance. Consult your healthcare provider if concerned.`,
              {
                type: "fluid_alert",
                monthly: true,
              }
            );
          }, 1000);

          // Save that we sent the alert this month
          await AsyncStorage.setItem("lastFluidAlertMonth", currentMonthYear);
        }
      } else {
        setFluidAlert(false);

        // Optional: Send positive notification if balance is good
        if (
          data.success &&
          data.monthlyStats &&
          data.monthlyStats.totalTreatments > 0
        ) {
          const positivePercentage = data.monthlyStats.positivePercentage || 0;

          if (positivePercentage <= 30) {
            // Good balance - less than 30% positive
            const lastGoodBalanceMonth = await AsyncStorage.getItem(
              "lastGoodBalanceMonth"
            );
            const currentMonthYear = `${new Date().getFullYear()}-${new Date().getMonth()}`;

            const shouldSendGoodNotification = true; // For testing
            // const shouldSendGoodNotification = lastGoodBalanceMonth !== currentMonthYear;

            if (shouldSendGoodNotification) {
              const notificationData = {
                id: `good-balance-${Date.now()}`,
                type: "good_balance",
                title: "Good Fluid Balance This Month!",
                message: `Excellent! Only ${positivePercentage}% of your treatments showed positive fluid balance this month. Keep up the good work!`,
                date: new Date().toISOString(),
                read: false,
                monthlyStats: data.monthlyStats,
              };

              setNotifications((prev) => {
                const updatedNotifications = [notificationData, ...prev];
                saveNotifications(updatedNotifications);
                return updatedNotifications;
              });

              await AsyncStorage.setItem(
                "lastGoodBalanceMonth",
                currentMonthYear
              );
            }
          }
        }
      }

      hasCheckedFluidBalance.current = true;
    } catch (error) {
      console.error("Error checking fluid balance:", error);
    }
  };

  // Update the useEffect for fluid balance checking to monthly intervals
  useEffect(() => {
    checkFluidBalance();

    // Check monthly instead of every 6 hours
    const intervalId = setInterval(() => {
      hasCheckedFluidBalance.current = false;
      checkFluidBalance();
    }, 30 * 24 * 60 * 60 * 1000); // Check every 30 days

    return () => clearInterval(intervalId);
  }, [userId]);

  // Function to save notifications to AsyncStorage
  const saveNotifications = async (notifications) => {
    try {
      await AsyncStorage.setItem(
        "userNotifications",
        JSON.stringify(notifications)
      );
    } catch (error) {
      console.error("Error saving notifications:", error);
    }
  };

  // Function to load saved notifications from AsyncStorage
  const loadSavedNotifications = async () => {
    try {
      const savedNotifications = await AsyncStorage.getItem(
        "userNotifications"
      );
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications));
      }
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  };

  // Function to save push token to backend
  const savePushTokenToBackend = async (userId, token) => {
    try {
      const response = await fetch(
        "http://10.79.139.222:3000/api/users/push-token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            pushToken: token,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        console.log("Push token saved successfully");
      }
    } catch (error) {
      console.error("Error saving push token:", error);
    }
  };

  // Function to schedule a local push notification with sound
  const schedulePushNotification = async (title, body, data = {}) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: { ...data, local: true },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null,
      });
      console.log("Notification scheduled successfully:", title);
    } catch (error) {
      console.error("Error scheduling notification:", error);
    }
  };

  // Function to check if a notification for this appointment already exists
  // Improved function to check if a notification already exists
  // Function to check if a notification for this appointment already exists - IMPROVED
  // Add this ref for reschedule checking
  const hasCheckedRescheduledAppointments = useRef(false);

  // Add this function to check for rescheduled appointments
  const checkRescheduledAppointments = async () => {
    if (!userId || hasCheckedRescheduledAppointments.current) return;

    try {
      console.log("Checking for rescheduled appointments for user:", userId);

      const response = await fetch(
        `http://10.79.139.222:3000/api/notifications/rescheduled-appointments/${userId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        console.error(
          "Failed to fetch rescheduled appointments:",
          data.message
        );
        return;
      }

      const rescheduledAppointments = data.rescheduledAppointments || [];
      console.log(
        "Rescheduled appointments found:",
        rescheduledAppointments.length
      );

      const newNotifications = [];

      rescheduledAppointments.forEach((appointment) => {
        // Check if reschedule notification already exists
        if (!notificationExists(appointment.queuing_ID, "reschedule")) {
          console.log(
            "Creating reschedule notification for:",
            appointment.queuing_ID
          );

          const originalDate = new Date(appointment.appointment_date);
          const newDate = new Date(appointment.new_appointment_date);

          const notificationData = {
            id: `reschedule-${appointment.queuing_ID}-${Date.now()}`,
            queuing_ID: appointment.queuing_ID,
            type: "reschedule",
            title: "Appointment Rescheduled",
            message: `Your appointment has been rescheduled from ${originalDate.toLocaleDateString()} to ${newDate.toLocaleDateString()}. ${
              appointment.reschedule_reason
                ? `Reason: ${appointment.reschedule_reason}`
                : ""
            }`,
            date: new Date().toISOString(),
            read: false,
            originalDate: appointment.appointment_date,
            newDate: appointment.new_appointment_date,
            reason: appointment.reschedule_reason,
          };

          newNotifications.push(notificationData);

          // Send push notification
          schedulePushNotification(
            "Appointment Rescheduled",
            `Your appointment has been rescheduled to ${newDate.toLocaleDateString()}`,
            {
              appointmentId: appointment.queuing_ID,
              type: "reschedule",
            }
          );
        }
      });

      if (newNotifications.length > 0) {
        setNotifications((prev) => {
          const updatedNotifications = [...newNotifications, ...prev];
          saveNotifications(updatedNotifications);
          return updatedNotifications;
        });
      }

      hasCheckedRescheduledAppointments.current = true;
    } catch (error) {
      console.error("Error checking rescheduled appointments:", error);
    }
  };

  // Also update the notificationExists function to include reschedule type
  const notificationExists = (appointmentId, type, days = null) => {
    const exists = notifications.some((notification) => {
      // For reschedule notifications
      if (type === "reschedule") {
        return (
          notification.queuing_ID === appointmentId &&
          notification.type === "reschedule"
        );
      }

      // For today notifications
      if (type === "today") {
        return (
          notification.queuing_ID === appointmentId &&
          notification.type === "today"
        );
      }

      // For reminder notifications
      if (type === "reminder") {
        return (
          notification.queuing_ID === appointmentId &&
          notification.type === "reminder" &&
          notification.days === days
        );
      }

      // For missed notifications
      if (type === "missed") {
        return (
          notification.queuing_ID === appointmentId &&
          notification.type === "missed"
        );
      }

      // For other types
      if (type === "treatment_reminder") {
        return notification.type === "treatment_reminder";
      }

      if (type === "evening_reminder") {
        return notification.type === "evening_reminder";
      }

      return false;
    });

    console.log(
      `Notification exists check: appointmentId=${appointmentId}, type=${type}, days=${days}, exists=${exists}`
    );
    return exists;
  };
  // Function to check for newly rescheduled appointments
  const checkNewReschedules = async () => {
    if (!userId) return;

    try {
      // Get appointments that were rescheduled very recently (last hour)
      const response = await fetch(
        `http://10.79.139.222:3000/api/notifications/recent-reschedules/${userId}`
      );

      if (!response.ok) return;

      const data = await response.json();

      if (
        data.success &&
        data.recentReschedules &&
        data.recentReschedules.length > 0
      ) {
        const newNotifications = [];

        data.recentReschedules.forEach((appointment) => {
          if (!notificationExists(appointment.queuing_ID, "reschedule")) {
            const originalDate = new Date(appointment.appointment_date);
            const newDate = new Date(appointment.new_appointment_date);

            const notificationData = {
              id: `reschedule-${appointment.queuing_ID}-${Date.now()}`,
              queuing_ID: appointment.queuing_ID,
              type: "reschedule",
              title: "Appointment Rescheduled",
              message: `Your appointment has been rescheduled from ${originalDate.toLocaleDateString()} to ${newDate.toLocaleDateString()}.`,
              date: new Date().toISOString(),
              read: false,
            };

            newNotifications.push(notificationData);

            schedulePushNotification(
              "Appointment Rescheduled",
              `Your appointment has been rescheduled to ${newDate.toLocaleDateString()}`,
              {
                appointmentId: appointment.queuing_ID,
                type: "reschedule",
              }
            );
          }
        });

        if (newNotifications.length > 0) {
          setNotifications((prev) => {
            const updatedNotifications = [...newNotifications, ...prev];
            saveNotifications(updatedNotifications);
            return updatedNotifications;
          });
        }
      }
    } catch (error) {
      console.error("Error checking new reschedules:", error);
    }
  };

  // Function to check for missed appointments
  // Function to check for missed appointments - IMPROVED
  // Function to check for missed appointments - FIXED VERSION
const checkMissedAppointments = async () => {
  if (!userId || hasCheckedMissedAppointments.current) return;

  try {
    console.log("Checking for missed appointments for user:", userId);

    const response = await fetch(
      `http://10.79.139.222:3000/api/notifications/missed-appointments/${userId}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      console.error("Failed to fetch missed appointments:", data.message);
      return;
    }

    const missedAppointments = data.missedAppointments || [];
    console.log("Missed appointments found:", missedAppointments);

    const newNotifications = [];

    missedAppointments.forEach((appointment, index) => {
      // Ensure we have a valid queuing_ID, fallback to index and timestamp
      const appointmentId = appointment.queuing_ID || `temp-${index}-${Date.now()}`;
      
      // Create a unique identifier for this missed appointment notification
      const notificationId = `missed-${appointmentId}-${Date.now()}-${index}`;

      // Check if missed notification already exists using the unique ID
      const alreadyExists = notifications.some(
        (n) =>
          n.id === notificationId ||
          (n.queuing_ID === appointment.queuing_ID && n.type === "missed")
      );

      if (!alreadyExists) {
        const appointmentDate = new Date(appointment.appointment_date);
        const formattedDate = appointmentDate.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "Asia/Manila",
        });

        const notificationData = {
          id: notificationId, // Use the unique ID
          queuing_ID: appointment.queuing_ID,
          type: "missed",
          title: "Missed Check-up",
          message: `You missed your check-up scheduled for ${formattedDate}. Please request for reschedule.`,
          date: new Date().toISOString(),
          read: false,
        };

        newNotifications.push(notificationData);

        // Send push notification
        schedulePushNotification(
          "Missed Check-up",
          `You missed your check-up scheduled for ${formattedDate}. Please request for reschedule.`,
          {
            appointmentId: appointment.queuing_ID,
            type: "missed",
          }
        );

        console.log(
          "Created missed appointment notification for:",
          formattedDate
        );
      }
    });

    if (newNotifications.length > 0) {
      setNotifications((prev) => {
        const updatedNotifications = [...newNotifications, ...prev];
        saveNotifications(updatedNotifications);
        return updatedNotifications;
      });
    }

    hasCheckedMissedAppointments.current = true;
  } catch (error) {
    console.error("Error checking missed appointments:", error);
  }
};
  // Function to fetch appointments from backend and generate notifications
  // Function to fetch appointments from backend and generate notifications - FIXED
  // Function to fetch appointments from backend and generate notifications - UPDATED
  // Function to fetch appointments from backend and generate notifications - FIXED
  const checkAppointmentReminders = async () => {
    if (!userId || hasCheckedAppointments.current) {
      console.log(
        "No userId found or already checked, skipping notification check"
      );
      return;
    }

    try {
      console.log("Fetching appointments for user:", userId);

      const response = await fetch(
        `http://10.79.139.222:3000/api/notifications/appointments/${userId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        console.error("Failed to fetch appointments:", data.message);
        return;
      }

      const appointments = data.appointments || [];
      console.log("Fetched appointments:", appointments.length);

      const newNotifications = [];
      const now = new Date();

      appointments.forEach((appointment) => {
        // Use only appointment_date
        const appointmentDate = new Date(appointment.appointment_date);

        console.log(`Processing appointment ${appointment.queuing_ID}:`, {
          appointment_date: appointment.appointment_date,
          checkupStatus: appointment.checkup_status,
          confirmationStatus: appointment.confirmation_status,
        });

        // Create dates without time component for accurate day comparison
        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);

        const appointmentDateStart = new Date(appointmentDate);
        appointmentDateStart.setHours(0, 0, 0, 0);

        // Calculate difference in days (ignoring time)
        const timeDiff = appointmentDateStart.getTime() - todayStart.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

        console.log(
          `Appointment ${appointment.queuing_ID}: daysDiff = ${daysDiff}`
        );

        // Check if appointment is today or in the next 3 days
        if (daysDiff <= 3 && daysDiff >= 0) {
          if (daysDiff === 0) {
            // TODAY'S APPOINTMENT
            if (!notificationExists(appointment.queuing_ID, "today")) {
              console.log(
                "🎯 Creating TODAY notification for appointment:",
                appointment.queuing_ID
              );

              const notificationData = {
                id: `today-${appointment.queuing_ID}-${Date.now()}`,
                queuing_ID: appointment.queuing_ID,
                type: "today",
                title: "Check-up Schedule Today!",
                message:
                  "You have a check-up scheduled for today. Please proceed to the NKTI CAPD department for your check-up.",
                date: new Date().toISOString(),
                read: false,
                appointmentDate: appointmentDate.toISOString(),
              };

              newNotifications.push(notificationData);

              // Send push notification with sound
              schedulePushNotification(
                "Check-up Schedule Today!",
                "You have a check-up scheduled for today. Please proceed to the NKTI CAPD department for your check-up.",
                {
                  appointmentId: appointment.queuing_ID,
                  type: "today",
                }
              );
            } else {
              console.log(
                "Today notification already exists for:",
                appointment.queuing_ID
              );
            }
          } else {
            // UPCOMING APPOINTMENT (1-3 days away)
            if (
              !notificationExists(appointment.queuing_ID, "reminder", daysDiff)
            ) {
              console.log(
                `📅 Creating ${daysDiff}-day reminder for appointment:`,
                appointment.queuing_ID
              );

              const notificationData = {
                id: `reminder-${
                  appointment.queuing_ID
                }-${daysDiff}-${Date.now()}`,
                queuing_ID: appointment.queuing_ID,
                type: "reminder",
                title: `Appointment Reminder: ${daysDiff} day${
                  daysDiff > 1 ? "s" : ""
                } left`,
                message: `Your appointment is in ${daysDiff} day${
                  daysDiff > 1 ? "s" : ""
                }. Please prepare the needed documents and materials for your check-up.`,
                date: new Date().toISOString(),
                read: false,
                days: daysDiff,
                appointmentDate: appointmentDate.toISOString(),
              };

              newNotifications.push(notificationData);

              // Send push notification with sound
              schedulePushNotification(
                `Appointment Reminder: ${daysDiff} day${
                  daysDiff > 1 ? "s" : ""
                } left`,
                `Your appointment is in ${daysDiff} day${
                  daysDiff > 1 ? "s" : ""
                }. Please prepare the needed documents.`,
                {
                  appointmentId: appointment.queuing_ID,
                  type: "reminder",
                  days: daysDiff,
                }
              );
            } else {
              console.log(
                `${daysDiff}-day reminder already exists for:`,
                appointment.queuing_ID
              );
            }
          }
        } else {
          console.log(
            `Appointment ${appointment.queuing_ID} is ${daysDiff} days away (not within 3 days)`
          );
        }
      });

      if (newNotifications.length > 0) {
        console.log(`✅ Adding ${newNotifications.length} new notifications`);
        setNotifications((prev) => {
          const updatedNotifications = [...newNotifications, ...prev];
          saveNotifications(updatedNotifications);
          return updatedNotifications;
        });
      } else {
        console.log("ℹ️ No new notifications to add");
      }

      hasCheckedAppointments.current = true;
    } catch (error) {
      console.error("Error checking appointments:", error);
      if (error.message !== "Network request failed") {
        Alert.alert("Error", "Failed to check for appointment reminders");
      }
    }
  };
  // Function to check treatment reminders
  const checkTreatmentReminders = async () => {
    if (!userId || hasCheckedTreatmentReminders.current) return;

    try {
      console.log("Checking treatment reminders for user:", userId);

      const response = await fetch(
        `http://10.79.139.222:3000/api/notifications/treatment-reminders/${userId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !data.hasPrescription) {
        console.log(
          "No prescription found or error fetching treatment reminders"
        );
        return;
      }

      const {
        totalExchanges,
        completedCount,
        remainingExchanges,
        modality,
        instructions,
      } = data;

      console.log("Treatment reminder data:", {
        totalExchanges,
        completedCount,
        remainingExchanges,
      });

      // Check if we've already sent reminders today
      const lastTreatmentReminderDate = await AsyncStorage.getItem(
        "lastTreatmentReminderDate"
      );
      const todayStr = new Date().toDateString();

      const shouldSendReminder = true; // Always send for testing

      if (shouldSendReminder && totalExchanges > 0) {
        let notificationTitle = "";
        let notificationMessage = "";

        if (completedCount === 0) {
          // Morning reminder - no treatments completed yet
          notificationTitle = "Daily Treatment Reminder";
          notificationMessage = `You have ${totalExchanges} exchange(s) scheduled for today. Remember to start your PD treatments according to your prescription.`;

          // if (modality) {
          //   notificationMessage += ` Modality: ${modality}`;
          // }
        } else if (completedCount < totalExchanges) {
          // Mid-day reminder - some treatments completed
          notificationTitle = "Treatment Progress Update";
          notificationMessage = `Great! You've completed ${completedCount} of ${totalExchanges} exchange(s). ${remainingExchanges} remaining for today.`;
        } else {
          // All treatments completed
          notificationTitle = "Treatment Completion";
          notificationMessage = `Excellent! You've completed all ${totalExchanges} exchange(s) for today.`;
        }

        // Add instructions if available
        if (instructions) {
          notificationMessage += ` Instructions: ${instructions}`;
        }

        // Check if similar notification already exists today
        const notificationExists = notifications.some(
          (notification) =>
            notification.type === "treatment_reminder" &&
            notification.date.startsWith(todayStr)
        );

        if (!notificationExists) {
          console.log(
            "Sending treatment reminder notification:",
            notificationTitle
          );

          const notificationData = {
            id: `treatment-reminder-${Date.now()}`,
            type: "treatment_reminder",
            title: notificationTitle,
            message: notificationMessage,
            date: new Date().toISOString(),
            read: false,
            patientID: data.patientID,
            totalExchanges: totalExchanges,
            completedCount: completedCount,
          };

          setNotifications((prev) => {
            const updatedNotifications = [notificationData, ...prev];
            saveNotifications(updatedNotifications);
            return updatedNotifications;
          });

          // Send push notification
          setTimeout(() => {
            schedulePushNotification(notificationTitle, notificationMessage, {
              type: "treatment_reminder",
              patientID: data.patientID,
            });
          }, 1000);

          // Save that we sent the reminder today
          await AsyncStorage.setItem("lastTreatmentReminderDate", todayStr);
        }
      }

      hasCheckedTreatmentReminders.current = true;
    } catch (error) {
      console.error("Error checking treatment reminders:", error);
    }
  };

  // Function for evening follow-up reminder
  const checkEveningTreatmentReminder = async () => {
    if (!userId) return;

    try {
      const response = await fetch(
        `http://10.79.139.222:3000/api/notifications/treatment-reminders/${userId}`
      );

      if (!response.ok) return;

      const data = await response.json();

      if (!data.success || !data.hasPrescription) return;

      const { totalExchanges, completedCount, remainingExchanges } = data;

      // Check if it's evening (6 PM - 10 PM Manila time)
      const manilaTime = new Date().toLocaleString("en-US", {
        timeZone: "Asia/Manila",
      });
      const currentHour = new Date(manilaTime).getHours();
      const isEvening = currentHour >= 18 && currentHour < 22;

      if (isEvening && remainingExchanges > 0) {
        const lastEveningReminderDate = await AsyncStorage.getItem(
          "lastEveningReminderDate"
        );
        const todayStr = new Date().toDateString();

        const shouldSendReminder = true; // For testing

        if (shouldSendReminder) {
          const notificationTitle = "Evening Treatment Check";
          const notificationMessage = `You have ${remainingExchanges} exchange(s) remaining for today. Don't forget to complete all your prescribed treatments.`;

          const notificationExists = notifications.some(
            (notification) =>
              notification.type === "evening_reminder" &&
              notification.date.startsWith(todayStr)
          );

          if (!notificationExists) {
            const notificationData = {
              id: `evening-reminder-${Date.now()}`,
              type: "evening_reminder",
              title: notificationTitle,
              message: notificationMessage,
              date: new Date().toISOString(),
              read: false,
            };

            setNotifications((prev) => {
              const updatedNotifications = [notificationData, ...prev];
              saveNotifications(updatedNotifications);
              return updatedNotifications;
            });

            schedulePushNotification(notificationTitle, notificationMessage, {
              type: "evening_reminder",
            });

            await AsyncStorage.setItem("lastEveningReminderDate", todayStr);
          }
        }
      }
    } catch (error) {
      console.error("Error checking evening reminder:", error);
    }
  };

  // Main useEffect for all notification checks
  // Update the main useEffect to include reschedule checking
  useEffect(() => {
    // Check for reminders when component mounts
    checkAppointmentReminders();
    checkMissedAppointments();
    checkTreatmentReminders();
    checkEveningTreatmentReminder();
    checkRescheduledAppointments(); // Add this line

    // Set up intervals to check for reminders
    const intervalId = setInterval(() => {
      // Reset the check flags so we can check again
      hasCheckedAppointments.current = false;
      hasCheckedMissedAppointments.current = false;
      hasCheckedTreatmentReminders.current = false;
      hasCheckedRescheduledAppointments.current = false; // Add this line

      checkAppointmentReminders();
      checkMissedAppointments();
      checkTreatmentReminders();
      checkEveningTreatmentReminder();
      checkRescheduledAppointments(); // Add this line
    }, 60 * 60 * 1000); // Check every hour

    return () => clearInterval(intervalId);
  }, [userId]);

  const handleProfilePress = () => {
    router.push("rightHeader/profile");
  };

  const handleBellPress = () => {
    // Measure the position of the bell icon
    if (bellIconRef.current) {
      bellIconRef.current.measure((x, y, width, height, pageX, pageY) => {
        setBellPosition({ x: pageX, y: pageY + height });
        setShowNotifications(!showNotifications);
      });
    }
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
    // Find the latest fluid alert notification to get stats
    const latestFluidAlert = notifications.find(
      (n) => n.type === "fluid_alert" && n.monthlyStats
    );

    if (latestFluidAlert && latestFluidAlert.monthlyStats) {
      const stats = latestFluidAlert.monthlyStats;
      Alert.alert(
        "Monthly Fluid Balance Analysis",
        `Based on ${stats.totalTreatments} treatments this month:\n\n` +
          `• ${stats.positiveBalanceCount} treatments with positive balance\n` +
          `• ${stats.negativeBalanceCount} treatments with negative balance\n` +
          `• ${stats.zeroBalanceCount} treatments with zero balance\n` +
          `• Average balance: ${stats.averageBalance} mL\n` +
          `• ${stats.positivePercentage}% showed positive balance\n\n` +
          "Possible ongoing fluid retention/infection. If symptoms persist, consult your healthcare provider.",
        [
          {
            text: "OK",
            style: "default",
          },
        ]
      );
    } else {
      Alert.alert(
        "Fluid Retention/Infection Alert",
        "Possible infection and fluid retention detected. If not feeling well, recommended to go to emergency department.",
        [
          {
            text: "OK",
            style: "default",
          },
        ]
      );
    }
  };
  const markAsRead = (id) => {
    setNotifications((prev) => {
      const updatedNotifications = prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      );
      saveNotifications(updatedNotifications);
      return updatedNotifications;
    });
  };

  const markAllAsRead = () => {
    setNotifications((prev) => {
      const updatedNotifications = prev.map((notification) => ({
        ...notification,
        read: true,
      }));
      saveNotifications(updatedNotifications);
      return updatedNotifications;
    });
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    saveNotifications([]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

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

        {/* Notification Bell Icon */}
        <TouchableOpacity onPress={handleBellPress}>
          <View
            style={styles.bellContainer}
            ref={bellIconRef}
            onLayout={() => {
              if (bellIconRef.current) {
                bellIconRef.current.measure(
                  (x, y, width, height, pageX, pageY) => {
                    setBellPosition({ x: pageX, y: pageY + height });
                  }
                );
              }
            }}
          >
            <FontAwesome6
              name="bell"
              size={18}
              color={Colors.PRIMARY}
              style={styles.bellIcon}
            />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>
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

      {/* Notifications Modal */}
      <Modal
        visible={showNotifications}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowNotifications(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setShowNotifications(false)}
        >
          <View
            style={[
              styles.notificationsContainer,
              {
                position: "absolute",
                top: bellPosition.y,
                right: width - bellPosition.x - 20,
              },
            ]}
          >
            <View style={styles.notificationsHeader}>
              <Text style={styles.notificationsTitle}>Notifications</Text>
              <View style={styles.notificationActions}>
                {notifications.length > 0 && (
                  <TouchableOpacity
                    onPress={clearAllNotifications}
                    style={styles.clearButton}
                  >
                    <Text style={styles.clearText}>Clear All</Text>
                  </TouchableOpacity>
                )}
                {unreadCount > 0 && (
                  <TouchableOpacity onPress={markAllAsRead}>
                    <Text style={styles.markAllRead}>Mark all as read</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {notifications.length === 0 ? (
              <Text style={styles.noNotifications}>No notifications</Text>
            ) : (
              <ScrollView style={styles.notificationsScrollView}>
                {notifications.map((notification) => (
                  <TouchableOpacity
                    key={notification.id}
                    style={[
                      styles.notificationItem,
                      !notification.read && styles.unreadNotification,
                    ]}
                    onPress={() => markAsRead(notification.id)}
                  >
                    <Text style={styles.notificationTitle}>
                      {notification.title}
                    </Text>
                    <Text style={styles.notificationMessage}>
                      {notification.message}
                    </Text>
                    <Text style={styles.notificationDate}>
                      {new Date(notification.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Manila",
                      })}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// Function to register for push notifications
async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "DialiEase Notifications",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: true,
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Failed to get push token for push notification!");
      return;
    }

    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("Expo Push Token:", token);
  } else {
    alert("Must use physical device for Push Notifications");
  }

  return token;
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
  bellContainer: {
    position: "relative",
  },
  bellIcon: {
    marginRight: 10,
  },
  badge: {
    position: "absolute",
    right: 5,
    top: -5,
    backgroundColor: Colors.RED,
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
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
  notificationsContainer: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 16,
    width: width * 0.8,
    maxHeight: 400,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  notificationsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  notificationActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  notificationsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.PRIMARY,
  },
  markAllRead: {
    color: Colors.BLUE,
    fontSize: 12,
  },
  clearButton: {
    padding: 5,
  },
  clearText: {
    color: Colors.RED,
    fontSize: 12,
  },
  noNotifications: {
    textAlign: "center",
    color: Colors.GRAY,
    marginVertical: 20,
  },
  notificationsScrollView: {
    maxHeight: 300,
  },
  notificationItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LIGHT_GRAY,
  },
  unreadNotification: {
    backgroundColor: Colors.LIGHT_BLUE,
  },
  notificationTitle: {
    fontWeight: "bold",
    marginBottom: 4,
    color: Colors.PRIMARY,
  },
  notificationMessage: {
    color: Colors.DARK_GRAY,
    marginBottom: 4,
  },
  notificationDate: {
    fontSize: 12,
    color: Colors.GRAY,
  },
});
