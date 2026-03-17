// components/MainHeader.js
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

import Colors from "../constants/Colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const { width, height } = Dimensions.get("window");

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function MainHeader({ userId }) {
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
        `http://192.168.68.115:3000/api/patients/status/${userId}`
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
        `http://192.168.68.115:3000/api/treatments/balance/${userId}`
      );
      const data = await response.json();

      if (data.success && data.allPositive) {
        setFluidAlert(true);

        // Check if we've already sent this notification today
        const lastFluidAlertDate = await AsyncStorage.getItem(
          "lastFluidAlertDate"
        );
        const todayStr = new Date().toDateString();

        // For testing, remove the date check or add a debug mode
        const shouldSendNotification = true; // For testing, always send
        // const shouldSendNotification = lastFluidAlertDate !== todayStr; // For production

        if (shouldSendNotification) {
          console.log("Sending fluid retention/infection alert notification");

          // Send notification
          const notificationData = {
            id: `fluid-alert-${Date.now()}`,
            type: "fluid_alert",
            title: "Fluid Retention/Infection Alert",
            message:
              "You have possible infection and much fluid retention. Recommended to go to emergency department.",
            date: new Date().toISOString(),
            read: false,
          };

          setNotifications((prev) => {
            const updatedNotifications = [notificationData, ...prev];
            saveNotifications(updatedNotifications);
            return updatedNotifications;
          });

          // Send push notification - add a delay to ensure it shows
          setTimeout(() => {
            schedulePushNotification(
              "Fluid Retention/Infection Alert",
              "You have possible infection and much fluid retention. Recommended to go to emergency department.",
              { type: "fluid_alert" }
            );
          }, 1000);

          // Save that we sent the alert today
          await AsyncStorage.setItem("lastFluidAlertDate", todayStr);
        }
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
        `http://192.168.68.115:3000/api/patients/status/${userId}`,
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

        // Add notification about status change
        const statusLabels = {
          AtHome: "At Home",
          InEmergency: "In Emergency",
        };

        const notificationData = {
          id: `status-change-${Date.now()}`,
          type: "status_change",
          title: "Status Updated",
          message: `Your status has been changed to: ${statusLabels[newStatus]}`,
          date: new Date().toISOString(),
          read: false,
        };

        setNotifications((prev) => {
          const updatedNotifications = [notificationData, ...prev];
          saveNotifications(updatedNotifications);
          return updatedNotifications;
        });
      }
    } catch (error) {
      console.error("Error updating patient status:", error);
      Alert.alert("Error", "Failed to update status");
    }
  };

  // Register for push notifications
  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      setExpoPushToken(token);
      // Save the token to your backend associated with the user
      if (token && userId) {
        savePushTokenToBackend(userId, token);
      }
    });

    // Listen for incoming notifications
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        // Add the notification to our local state
        const newNotification = {
          id: notification.request.identifier,
          title: notification.request.content.title,
          message: notification.request.content.body,
          date: new Date().toISOString(),
          read: false,
        };

        setNotifications((prev) => {
          const updatedNotifications = [newNotification, ...prev];
          saveNotifications(updatedNotifications);
          return updatedNotifications;
        });
      });

    // Listen for notification responses (user taps on notification)
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        setShowNotifications(true);
      });

    return () => {
      Notifications.removeNotificationSubscription(
        notificationListener.current
      );
      Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, [userId]);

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
        "http://192.168.68.115:3000/api/users/push-token",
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
          data,
          sound: true, // Use boolean instead of string for better compatibility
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
  const notificationExists = (appointmentId, type, days = null) => {
    return notifications.some((notification) => {
      if (notification.queuing_ID !== appointmentId) return false;

      if (type === "today") {
        return notification.type === "today";
      } else {
        return notification.type === "reminder" && notification.days === days;
      }
    });
  };

  // Function to fetch appointments from backend and generate notifications
  const checkAppointmentReminders = async () => {
    if (!userId || hasCheckedAppointments.current) {
      console.log(
        "No userId found or already checked, skipping notification check"
      );
      return;
    }

    try {
      console.log("Fetching appointments for user:", userId);

      // Fetch appointments from your backend API
      const response = await fetch(
        `http://192.168.68.115:3000/api/notifications/appointments/${userId}`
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
      console.log("Fetched appointments:", appointments);

      const newNotifications = [];

      appointments.forEach((appointment) => {
        const appointmentDate = new Date(appointment.appointment_date);

        // Create dates without time component for accurate day comparison
        const todayStart = new Date(today);
        todayStart.setHours(0, 0, 0, 0);

        const appointmentDateStart = new Date(appointmentDate);
        appointmentDateStart.setHours(0, 0, 0, 0);

        // Calculate difference in days (ignoring time)
        const timeDiff = appointmentDateStart.getTime() - todayStart.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

        // Check if appointment is today
        const isToday = daysDiff === 0;

        // Check if appointment is within the next 3 days (including today)
        if (daysDiff <= 3 && daysDiff >= 0) {
          if (isToday) {
            // Check if today notification already exists
            if (!notificationExists(appointment.queuing_ID, "today")) {
              // Notification for today's appointment
              const notificationData = {
                id: `today-${appointment.queuing_ID}-${Date.now()}`,
                queuing_ID: appointment.queuing_ID,
                type: "today",
                title: "Check-up Schedule Today!",
                message:
                  "You have a check-up scheduled for today. Please proceed to the NKTI CAPD department for your check-up.",
                date: new Date().toISOString(),
                read: false,
              };

              newNotifications.push(notificationData);

              // Send push notification with sound
              schedulePushNotification(
                "Check-up Schedule Today!",
                "You have a check-up scheduled for today. Please proceed to the NKTI CAPD department for your check-up.",
                { appointmentId: appointment.queuing_ID }
              );
            }
          } else {
            // Check if reminder notification already exists for this specific day
            if (
              !notificationExists(appointment.queuing_ID, "reminder", daysDiff)
            ) {
              // Notification for upcoming appointment (1-3 days away)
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
                { appointmentId: appointment.queuing_ID }
              );
            }
          }
        }
      });

      if (newNotifications.length > 0) {
        setNotifications((prev) => {
          const updatedNotifications = [...newNotifications, ...prev];
          saveNotifications(updatedNotifications);
          return updatedNotifications;
        });
      }

      // Mark that we've checked appointments for this session
      hasCheckedAppointments.current = true;
    } catch (error) {
      console.error("Error checking appointments:", error);
      // Don't show alert for network errors to avoid annoying the user
      if (error.message !== "Network request failed") {
        Alert.alert("Error", "Failed to check for appointment reminders");
      }
    }
  };

  useEffect(() => {
    // Check for reminders when component mounts
    checkAppointmentReminders();

    // Set up interval to check for reminders (every 24 hours for production)
    const intervalId = setInterval(() => {
      // Reset the check flag so we can check again tomorrow
      hasCheckedAppointments.current = false;
      checkAppointmentReminders();
    }, 24 * 60 * 60 * 1000); // Check once per day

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
      <View style={styles.headerLogoRow}>
        <Image
          source={require("../assets/images/dialieaseLogo.png")}
          style={styles.logoImage}
        />
        <Text style={styles.appTitle}>DialiEase</Text>
      </View>

      <Text style={styles.headerDate}>{`${day}, ${date} - ${time}`}</Text>

      <View style={styles.rightIcons}>
        {/* Fluid Alert Icon */}
        {fluidAlert && (
          <TouchableOpacity
            onPress={handleFluidAlertPress}
            style={styles.alertIcon}
          >
            <MaterialIcons name="warning" size={24} color={Colors.RED} />
          </TouchableOpacity>
        )}

        {/* Emergency Status Icon */}
        <TouchableOpacity onPress={handleStatusPress} style={styles.statusIcon}>
          <MaterialIcons
            name="medical-services"
            size={24}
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
              size={20}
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
            source={require("../assets/images/default-profile.jpg")}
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
    alignItems: "center",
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
  headerDate: {
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
    fontSize: 10,
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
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
