// context/NotificationContext.jsx
import React, { createContext, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]); // store as array
  const [user, setUser] = useState(null);

  useEffect(() => {
    // 👂 Listen for incoming notifications
    const receivedSub = Notifications.addNotificationReceivedListener(
      (notif) => {
        console.log("📩 Notification received:", notif);

        setNotifications((prev) => [
          ...prev,
          {
            id: Date.now().toString(), // simple unique ID
            title: notif.request.content.title || "No Title",
            body: notif.request.content.body || "No Message",
            read: false,
          },
        ]);
      }
    );

    // 👂 Listen when user taps the notification
    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log("👆 User tapped notification:", response);
      }
    );

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  // ✅ Mark a single notification as read
  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // ✅ Mark all as read
  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // ✅ Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        markAsRead,
        markAllAsRead,
        clearAllNotifications,
        user,
        setUser,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
