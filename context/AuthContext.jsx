// context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const userId = await SecureStore.getItemAsync("userId");
      if (userId) {
        // You might want to fetch additional user data here
        setUser({ id: userId });
      }
    } catch (error) {
      console.error("Error checking login status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (userData) => {
    try {
      await SecureStore.setItemAsync("userId", userData.id.toString());
      setUser(userData);
    } catch (error) {
      console.error("Error saving user data:", error);
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync("userId");
      setUser(null);
    } catch (error) {
      console.error("Error removing user data:", error);
    }
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
