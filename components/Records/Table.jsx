import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import Colors from "../../constants/Colors";
import Ionicons from "react-native-vector-icons/Ionicons";

const { width: screenWidth } = Dimensions.get("window");
const API_BASE_URL = "http://10.79.139.222:3000"; // Use the same IP as in Header.jsx

const TreatmentCard = ({ session }) => (
  <View style={styles.card}>
    <Text style={styles.boldText}>No.: {session.no}</Text>
    {/* <Text style={styles.label}>
      Serial No.: <Text style={styles.value}>{session.serialNo || "N/A"}</Text>
    </Text> */}
    <Text style={styles.label}>
      Time Started (In):{" "}
      <Text style={styles.value}>{session.timeStartedIn || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Time Finished (In):{" "}
      <Text style={styles.value}>{session.timeFinishedIn || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Volume In: <Text style={styles.value}>{session.volumeIn || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Dialysate: <Text style={styles.value}>{session.dialysate || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Time Started (Out):{" "}
      <Text style={styles.value}>{session.timeStartedOut || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Time Finished (Out):{" "}
      <Text style={styles.value}>{session.timeFinishedOut || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Volume Out: <Text style={styles.value}>{session.volumeOut || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Balance:{" "}
      <Text
        style={[
          styles.value,
          {
            color: session.balance <= 0 ? Colors.GREEN : Colors.RED,
            fontFamily: "poppins-med",
          },
        ]}
      >
        {session.balance}
      </Text>
    </Text>
    <Text style={styles.label}>
      Color: <Text style={styles.value}>{session.color || "N/A"}</Text>
    </Text>
    <Text style={styles.label}>
      Notes: <Text style={styles.value}>{session.notes || "None"}</Text>
    </Text>
    <Text style={styles.label}>
      Remarks:{" "}
      <Text
        style={[
          styles.value,
          {
            color: session.balance <= 0 ? Colors.GREEN : Colors.RED,
            fontFamily: "poppins-bold",
          },
        ]}
      >
        {session.remarks}
      </Text>
    </Text>
    <Text style={styles.label}>
      Status:{" "}
      <Text
        style={[
          styles.value,
          {
            color:
              session.status === "Completed" ? Colors.GREEN : Colors.ORANGE,
          },
        ]}
      >
        {session.status || "unknown"}
      </Text>
    </Text>
  </View>
);

export default function Table({ userId }) {
  // Receive userId as a prop
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (userId) {
      fetchTreatments();
    }
  }, [userId]);

  const fetchTreatments = async () => {
    try {
      setLoading(true);
      console.log("Fetching treatment history for user:", userId);

      const response = await fetch(
        `${API_BASE_URL}/api/treatments/history/${userId}`
      );
      const data = await response.json();

      console.log("Treatment history response:", data);

      if (data.success) {
        setTreatments(data.treatments);
      } else {
        console.error("Failed to fetch treatments:", data.message);
      }
    } catch (error) {
      console.error("Error fetching treatments:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTreatments();
  };

  const filteredTreatments = treatments.filter((treatment) =>
    treatment.date.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
        <Text style={styles.loadingText}>Loading treatment history...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <TextInput
        placeholder="Search by Date (MM-DD-YYYY)"
        style={styles.searchBar}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {filteredTreatments.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.noDataText}>
            {searchQuery
              ? "No treatments found for your search"
              : "No treatment history available"}
          </Text>
          <TouchableOpacity
            onPress={fetchTreatments}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        filteredTreatments.map((t, idx) => (
          <View key={idx}>
            <TouchableOpacity
              onPress={() =>
                setExpandedIndex(expandedIndex === idx ? null : idx)
              }
            >
              <View style={styles.dateRow}>
                <Text style={styles.dateText}>
                  Treatment Date: <Text style={styles.boldText}>{t.date}</Text>
                </Text>
                <Text style={styles.dateText}>
                  Total Balance:{" "}
                  <Text
                    style={{
                      color: t.totalBalance <= 0 ? Colors.GREEN : Colors.RED,
                      fontFamily: "poppins-bold",
                    }}
                  >
                    {t.totalBalance}
                  </Text>
                </Text>

                <Ionicons
                  name={expandedIndex === idx ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={Colors.PRIMARY}
                />
              </View>
            </TouchableOpacity>

            {expandedIndex === idx && (
              <View>
                {/* Split sessions into rows of 2 */}
                {Array.from(
                  { length: Math.ceil(t.sessions.length / 2) },
                  (_, rowIndex) => (
                    <View key={rowIndex} style={styles.cardRow}>
                      {t.sessions
                        .slice(rowIndex * 2, rowIndex * 2 + 2)
                        .map((session, sessionIndex) => (
                          <TreatmentCard key={sessionIndex} session={session} />
                        ))}
                    </View>
                  )
                )}
              </View>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 9,
    backgroundColor: Colors.BGWHITE,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    minHeight: 200,
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  noDataText: {
    fontFamily: "poppins-med",
    color: Colors.GRAY,
    textAlign: "center",
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
  },
  searchBar: {
    backgroundColor: Colors.WHITE,
    padding: 11,
    borderRadius: 8,
    marginBottom: 20,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    width: "100%",
    fontSize: 11,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 10,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderColor: Colors.GREEN,
  },
  dateText: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    flexWrap: "wrap",
  },
  card: {
    backgroundColor: Colors.WHITE,
    width: (screenWidth - 30) / 2,
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  label: {
    marginTop: 4,
    fontSize: 10,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  value: {
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  boldText: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
});
