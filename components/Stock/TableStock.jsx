import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { useLocalSearchParams } from "expo-router";
import Colors from "../../constants/Colors";
import { NotificationContext } from "../../context/NotificationContext";

const API_BASE_URL = "http://10.79.139.222:3000";

export default function TableStock() {
  const { user } = useContext(NotificationContext);
  const params = useLocalSearchParams();
  const { width } = useWindowDimensions();

  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [prescriptionData, setPrescriptionData] = useState(null);
  const [todayTreatments, setTodayTreatments] = useState({
    completed: 0,
    total: 0,
  });
  const [monthlyStats, setMonthlyStats] = useState({ taken: 0, remaining: 0 });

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

  // Get color for percentage
  const getPercentageColor = (percentage) => {
    switch (percentage) {
      case 1.5:
        return { color: "#FFD700", label: "Yellow", textColor: Colors.PRIMARY }; // Yellow
      case 2.5:
        return { color: "#4CAF50", label: "Green", textColor: Colors.WHITE }; // Green
      case 4.25:
        return { color: "#4CAF50", label: "Green", textColor: Colors.WHITE }; // Green (same as 2.5%)
      default:
        return {
          color: Colors.LIGHT_BLUE,
          label: "Default",
          textColor: Colors.PRIMARY,
        };
    }
  };

  // Parse bag counts from prescription - fixed for comma-separated strings
  const parseBagCounts = (bagCounts) => {
    if (!bagCounts) return [];

    try {
      console.log("Raw bag counts:", bagCounts);
      console.log("Type of bag counts:", typeof bagCounts);

      let countsArray = [];

      if (typeof bagCounts === "string") {
        // Remove quotes and trim
        const cleanString = bagCounts.replace(/"/g, "").trim();
        console.log("Cleaned string:", cleanString);

        // Check if it's a comma-separated string
        if (cleanString.includes(",")) {
          countsArray = cleanString.split(",").map((item) => {
            const parsed = parseFloat(item.trim());
            return isNaN(parsed) ? 0 : parsed;
          });
        } else {
          // Single number
          const parsed = parseFloat(cleanString);
          countsArray = isNaN(parsed) ? [] : [parsed];
        }
      } else if (Array.isArray(bagCounts)) {
        // Already an array
        countsArray = bagCounts;
      } else if (typeof bagCounts === "number") {
        // Single number
        countsArray = [bagCounts];
      }

      console.log("Parsed counts array:", countsArray);
      return countsArray;
    } catch (error) {
      console.error("Error parsing bag counts:", error);
      return [];
    }
  };

  // Parse bag percentages from prescription
  const parseBagPercentages = (bagPercentages) => {
    if (!bagPercentages) return [];

    try {
      console.log("Raw bag percentages:", bagPercentages);

      let percentagesArray = [];

      if (typeof bagPercentages === "string") {
        // Remove quotes and trim
        const cleanString = bagPercentages.replace(/"/g, "").trim();
        console.log("Cleaned percentages string:", cleanString);

        // Check if it's a comma-separated string
        if (cleanString.includes(",")) {
          percentagesArray = cleanString.split(",").map((item) => {
            const parsed = parseFloat(item.trim());
            return isNaN(parsed) ? 0 : parsed;
          });
        } else {
          // Single number
          const parsed = parseFloat(cleanString);
          percentagesArray = isNaN(parsed) ? [] : [parsed];
        }
      } else if (Array.isArray(bagPercentages)) {
        percentagesArray = bagPercentages.map((p) => parseFloat(p) || 0);
      }

      console.log("Parsed percentages array:", percentagesArray);
      return percentagesArray;
    } catch (error) {
      console.error("Error parsing bag percentages:", error);
      return [];
    }
  };

  // Combine same percentages into one row
  const combineSamePercentages = (bagCounts, bagPercentages) => {
    const combined = {};

    bagCounts.forEach((count, index) => {
      const percentage = bagPercentages[index] || 0;
      const colorInfo = getPercentageColor(percentage);

      if (!combined[percentage]) {
        combined[percentage] = {
          percentage: percentage,
          colorInfo: colorInfo,
          initial: 0,
          taken: 0,
          remaining: 0,
        };
      }

      combined[percentage].initial += count;
    });

    // Convert to array and calculate remaining
    const result = Object.values(combined).map((item, index) => ({
      id: (index + 1).toString(),
      type: `${item.colorInfo.label} (${item.percentage}%)`,
      percentage: item.percentage,
      colorInfo: item.colorInfo,
      initial: item.initial.toString(),
      taken: "0", // Will be calculated based on treatments
      remaining: item.initial.toString(),
    }));

    console.log("Combined stock data:", result);
    return result;
  };

  // Fetch today's treatment count
  const fetchTodayTreatments = async () => {
    if (!userId) return 0;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/treatments/today/${userId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Today's treatments:", data);

      if (data.success) {
        setTodayTreatments({
          completed: data.completed,
          total: data.total,
        });
        return data.completed;
      }
    } catch (error) {
      console.error("Error fetching today's treatments:", error);
    }
    return 0;
  };

  // Fetch monthly treatment statistics
  const fetchMonthlyStats = async () => {
    if (!userId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/treatments/monthly-stats/${userId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Monthly stats:", data);

      if (data.success) {
        setMonthlyStats({
          taken: data.taken || 0,
          remaining: data.remaining || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching monthly stats:", error);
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

      // Fetch treatment data
      await fetchTodayTreatments();
      await fetchMonthlyStats();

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

  // Calculate stock data based on bag counts and treatments
  const calculateStockData = () => {
    if (!prescriptionData) return [];

    const bagCounts = parseBagCounts(prescriptionData.pd_bag_counts);
    const bagPercentages = parseBagPercentages(
      prescriptionData.pd_bag_percentages
    );
    const totalTreatmentsTaken = monthlyStats.taken;

    // Combine same percentages first
    const combinedData = combineSamePercentages(bagCounts, bagPercentages);

    // Simple distribution - you can modify this logic based on your needs
    let remainingTreatments = totalTreatmentsTaken;
    const result = combinedData.map((item, index) => {
      const initial = parseInt(item.initial);
      let taken = 0;

      if (remainingTreatments > 0) {
        taken = Math.min(remainingTreatments, initial);
        remainingTreatments -= taken;
      }

      const remaining = initial - taken;

      return {
        ...item,
        taken: taken.toString(),
        remaining: remaining.toString(),
      };
    });

    console.log("Calculated stock data:", result);
    return result;
  };

  // Get stock status message
  const getStockStatus = () => {
    const stockData = calculateStockData();
    const totalRemaining = stockData.reduce(
      (sum, item) => sum + parseInt(item.remaining),
      0
    );
    const totalInitial = stockData.reduce(
      (sum, item) => sum + parseInt(item.initial),
      0
    );

    if (totalRemaining === 0) {
      return {
        message: "Out of stock! Please restock immediately",
        color: Colors.RED,
        icon: "exclamation-circle",
      };
    } else if (totalRemaining <= totalInitial * 0.2) {
      return {
        message: "Low stock - consider restocking soon",
        color: Colors.ORANGE,
        icon: "exclamation-triangle",
      };
    } else {
      return {
        message: "Fluid stock is stable",
        color: Colors.GREEN,
        icon: "check-circle",
      };
    }
  };

  // Fetch prescription when user ID is available
  useEffect(() => {
    if (userId) {
      fetchLatestPrescription();
    }
  }, [userId]);

  const stockData = calculateStockData();
  const stockStatus = getStockStatus();
  const totalRemaining = stockData.reduce(
    (sum, item) => sum + parseInt(item.remaining),
    0
  );
  const totalTaken = monthlyStats.taken;

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingHorizontal: width * 0.04 }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
          <Text style={styles.loadingText}>Loading stock data...</Text>
        </View>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <View
        style={[
          styles.cell,
          {
            flex: 1.5,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <View
          style={[
            styles.colorIndicator,
            { backgroundColor: item.colorInfo.color },
          ]}
        />
        <Text style={[styles.cellText, { marginLeft: 5 }]}>{item.type}</Text>
      </View>
      <Text style={[styles.cell, { flex: 1 }]}>{item.initial}</Text>
      <Text style={[styles.cell, { flex: 1 }]}>{item.taken}</Text>
      <Text style={[styles.cell, { flex: 1 }]}>{item.remaining}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingHorizontal: width * 0.04 }]}>
      <Text style={styles.title}>Solution Fluid Stock</Text>

      {/* Search Bar (Optional) */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search solutions..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 1.5 }]}>Solution Type</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>Initial Stock</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>Treatment Taken</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>
          Remaining Solutions
        </Text>
      </View>

      <FlatList
        data={stockData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.noData}>No prescription data found.</Text>
        }
        ListFooterComponent={
          <View style={styles.fluidInfoBox}>
            <Text style={styles.fluidInfoText}>
              You have {totalRemaining} fluids remaining this month
            </Text>
            <Text style={styles.fluidInfoText}>
              In one month you have taken {totalTaken} treatments
            </Text>
            <View style={styles.infoRow}>
              <FontAwesome
                name={stockStatus.icon}
                size={20}
                color={stockStatus.color}
              />
              <Text style={[styles.fluidInfo, { color: stockStatus.color }]}>
                {stockStatus.message}
              </Text>
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.LIGHT,
    paddingVertical: 16,
  },
  title: {
    fontSize: 14,
    fontFamily: "poppins-bold",
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  searchInput: {
    backgroundColor: Colors.WHITE,
    padding: 10,
    borderRadius: 10,
    marginBottom: 15,
    fontFamily: "poppins-med",
    fontSize: 12,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: Colors.WHITE,
    paddingVertical: 10,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  headerCell: {
    flex: 1,
    fontFamily: "poppins-bold",
    fontSize: 12,
    color: Colors.PRIMARY,
    textAlign: "center",
    borderBottomWidth: 2,
    borderColor: Colors.PRIMARY,
  },
  row: {
    flexDirection: "row",
    backgroundColor: Colors.WHITE,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: Colors.GREEN,
  },
  cell: {
    textAlign: "center",
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    fontSize: 11,
    justifyContent: "center",
    alignItems: "center",
  },
  cellText: {
    fontFamily: "poppins-med",
    fontSize: 11,
    color: Colors.PRIMARY,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  noData: {
    textAlign: "center",
    marginTop: 20,
    color: "#64748b",
    fontFamily: "poppins-med",
  },
  fluidInfoBox: {
    backgroundColor: Colors.WHITE,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  fluidInfoText: {
    fontFamily: "poppins-med",
    fontSize: 12,
    color: Colors.PRIMARY,
    marginBottom: 8,
    textAlign: "center",
  },
  fluidInfo: {
    fontFamily: "poppins-med",
    fontSize: 12,
    textAlign: "center",
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
  },
});
