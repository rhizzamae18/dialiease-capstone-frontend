import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "../../constants/Colors";

const API_URL = "http://172.19.252.222:3000/api"; // 🔑 Change to your LAN IP

export default function UploadResult() {
  const route = useRoute();
  const [userId, setUserId] = useState(null); // 🔑 use userID instead of patientId
  const [uploadedResults, setUploadedResults] = useState([]);
  const [searchDate, setSearchDate] = useState("");
  const [isPreviewFull, setIsPreviewFull] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // ✅ Load userId (from route OR AsyncStorage)
  useEffect(() => {
    const initUserId = async () => {
      if (route?.params?.userId) {
        setUserId(route.params.userId);
      } else {
        const storedId = await AsyncStorage.getItem("userId");
        if (storedId) setUserId(storedId);
      }
    };
    initUserId();
  }, [route]);

  // ✅ Fetch lab results (linked dynamically: userID → patientID in backend)
  const fetchLabResults = async () => {
    if (!userId) return;

    try {
      const res = await fetch(`${API_URL}/labresults/${userId}`);
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

      const data = await res.json();
      setUploadedResults(data);
    } catch (err) {
      console.error("Error fetching lab results:", err);
      Alert.alert("Error", "Unable to fetch lab results. Please try again.");
    }
  };

  useEffect(() => {
    fetchLabResults();
  }, [userId]);

  // ✅ View lab result (open image)
  const handleView = (item) => {
    setSelectedImage(`${API_URL}/labresults/view/${item.labResults_ID}`);
    setIsPreviewFull(true);
  };

  // ✅ Archive (soft delete) lab result
  const handleArchive = (id) => {
    Alert.alert("Archive", "Do you want to archive this lab result?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Archive",
        onPress: async () => {
          try {
            const res = await fetch(`${API_URL}/labresults/${id}/archive`, {
              method: "PUT",
            });
            if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

            fetchLabResults(); // Refresh after archive
          } catch (err) {
            console.error("Error archiving lab result:", err);
            Alert.alert("Error", "Failed to archive lab result.");
          }
        },
        style: "destructive",
      },
    ]);
  };

  // ✅ Format date (PH timezone)
  const formatPHTime = (isoString) => {
    const options = {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    };
    return new Date(isoString).toLocaleString("en-PH", options);
  };

  // ✅ Filter results by search date
  const filteredResults = uploadedResults.filter((item) => {
    if (!searchDate) return true;
    return item.uploaded_at.startsWith(searchDate);
  });

  // ✅ Render each result row
  const renderResult = ({ item }) => (
    <View style={styles.resultRow}>
      <Text style={styles.resultText}>{formatPHTime(item.uploaded_at)}</Text>
      <Text style={styles.resultText}>
        {item.updated_at ? formatPHTime(item.updated_at) : "-"}
      </Text>
      <Text style={styles.resultText}>{item.filename}</Text>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleView(item)}
        >
          <FontAwesome name="eye" size={18} color="blue" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleArchive(item.labResults_ID)}>
          <Ionicons name="trash" size={15} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Patient Lab Results</Text>

      {/* ✅ Search */}
      <TextInput
        placeholder="Search by Date (YYYY-MM-DD)"
        style={styles.searchInput}
        value={searchDate}
        onChangeText={setSearchDate}
      />

      {/* ✅ Table Header */}
      <View style={styles.resultHeader}>
        <Text style={styles.headerText}>Date Uploaded</Text>
        <Text style={styles.headerText}>Date Updated</Text>
        <Text style={styles.headerText}>File Name</Text>
        <Text style={styles.headerText}>Action</Text>
      </View>

      {/* ✅ Results List */}
      <FlatList
        data={filteredResults}
        keyExtractor={(item) => item.labResults_ID.toString()}
        renderItem={renderResult}
        ListEmptyComponent={
          <Text style={styles.empty}>No uploaded results</Text>
        }
      />

      {/* ✅ Fullscreen Preview Modal */}
      {isPreviewFull && selectedImage && (
        <View style={styles.fullscreenPreview}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setIsPreviewFull(false)}
          >
            <Ionicons name="close" size={30} color="white" />
          </TouchableOpacity>

          <Image
            source={{ uri: selectedImage }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f1f4f8", flex: 1 },
  header: {
    fontSize: 20,
    fontFamily: "poppins-bold",
    textAlign: "center",
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  searchInput: {
    backgroundColor: Colors.WHITE,
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
    width: "60%",
    fontSize: 10,
    fontFamily: "poppins-med",
    color: Colors.GRAY,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colors.WHITE,
    padding: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  headerText: {
    flex: 1,
    fontFamily: "poppins-bold",
    fontSize: 9,
    color: Colors.PRIMARY,
    textAlign: "center",
  },
  resultRow: {
    flexDirection: "row",
    backgroundColor: Colors.WHITE,
    padding: 10,
    marginBottom: 5,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultText: {
    flex: 1,
    fontSize: 10,
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    textAlign: "center",
  },
  actions: { flexDirection: "row", gap: 10 },
  empty: {
    textAlign: "center",
    color: Colors.GRAY,
    fontFamily: "poppins-med",
    marginTop: 20,
  },
  fullscreenPreview: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  fullImage: { width: "90%", height: "80%" },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 1000,
  },
});
