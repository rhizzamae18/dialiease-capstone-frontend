import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import Colors from "../../constants/Colors";
import Ionicons from "react-native-vector-icons/Ionicons";
import { FontAwesome } from "@expo/vector-icons";
import PatientRecordHeader from "../../componentsStaff/Records/PatientRecordHeader";

const { width: screenWidth } = Dimensions.get("window");

const treatments = [
  {
    date: "02-18-2025",
    totalBalance: -900,
    sessions: [
      { no: 1, balance: -300 },
      { no: 2, balance: -300 },
      { no: 3, balance: -300 },
      { no: 4, balance: -300 },
    ],
  },
  {
    date: "02-19-2025",
    totalBalance: -600,
    sessions: [
      { no: 1, balance: -200 },
      { no: 2, balance: -200 },
      { no: 3, balance: -200 },
    ],
  },
];

const TreatmentCard = ({ no, balance }) => (
  <View style={styles.card}>
    <Text style={styles.boldText}>No.: {no}</Text>
    <Text style={styles.label}>
      Serial No.: <Text style={styles.value}>123456</Text>
    </Text>
    <Text style={styles.label}>
      Time Started (In): <Text style={styles.value}>6:24 AM</Text>
    </Text>
    <Text style={styles.label}>
      Time Finished (In): <Text style={styles.value}>6:24 AM</Text>
    </Text>
    <Text style={styles.label}>
      Volume In: <Text style={styles.value}>1500</Text>
    </Text>
    <Text style={styles.label}>
      Dialysate: <Text style={styles.value}>Yellow (1.5%)</Text>
    </Text>
    <Text style={styles.label}>
      Time Started (Out): <Text style={styles.value}>1:53 PM</Text>
    </Text>
    <Text style={styles.label}>
      Time Finished (Out): <Text style={styles.value}>6:24 PM</Text>
    </Text>
    <Text style={styles.label}>
      Volume Out: <Text style={styles.value}>1800</Text>
    </Text>
    <Text style={styles.label}>
      Balance:{" "}
      <Text style={[styles.value, { color: Colors.GREEN }]}>{balance}</Text>
    </Text>
    <Text style={styles.label}>
      Color: <Text style={styles.value}>Clear</Text>
    </Text>
    <Text style={styles.label}>
      Remarks/Notes: <Text style={styles.value}>None</Text>
    </Text>
  </View>
);

export default function PatientRecords() {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [prescriptionImage, setPrescriptionImage] = useState(null);

  useEffect(() => {
    (async () => {
      const { status: mediaStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      const { status: cameraStatus } =
        await ImagePicker.requestCameraPermissionsAsync();

      if (mediaStatus !== "granted" || cameraStatus !== "granted") {
        Alert.alert(
          "Permission Required",
          "Camera and gallery access are needed to upload prescriptions."
        );
      }
    })();
  }, []);

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setPrescriptionImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error("Image Picker Error:", err);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setPrescriptionImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error("Camera Error:", err);
    }
  };

  const handleUploadPrescription = () => {
    if (!prescriptionImage) {
      Alert.alert("No image", "Please select or take a photo first.");
      return;
    }

    // Add your actual upload logic here
    Alert.alert("Upload", `Uploading: ${prescriptionImage}`);
  };

  return (
    <ScrollView style={styles.container}>
      <PatientRecordHeader />

      <Text style={styles.patientName}>
        Patient: <Text style={styles.boldName}>Juan Dela Cruz</Text>
      </Text>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage}>
          <FontAwesome name="upload" size={14} color={Colors.WHITE} />
          <Text style={styles.uploadText}>Upload Prescription</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.uploadBtn} onPress={handleTakePhoto}>
          <Ionicons name="camera" size={16} color={Colors.WHITE} />
          <Text style={styles.uploadText}>Take Photo</Text>
        </TouchableOpacity>
      </View>

      {prescriptionImage && (
        <>
          <Image
            source={{ uri: prescriptionImage }}
            style={styles.prescriptionImg}
          />
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleUploadPrescription}
          >
            <Text style={styles.submitText}>Submit</Text>
          </TouchableOpacity>
        </>
      )}

      <TextInput placeholder="Search by Date" style={styles.searchBar} />

      {treatments.map((t, idx) => (
        <View key={idx}>
          <TouchableOpacity
            onPress={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
          >
            <View style={styles.dateRow}>
              <Text style={styles.dateText}>
                Treatment Date: <Text style={styles.boldText}>{t.date}</Text>
              </Text>
              <Text style={styles.dateText}>
                Total Balance:{" "}
                <Text style={{ color: Colors.GREEN }}>{t.totalBalance}</Text>
              </Text>
              <Ionicons
                name={expandedIndex === idx ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.PRIMARY}
              />
            </View>
          </TouchableOpacity>

          {expandedIndex === idx && (
            <>
              <View style={styles.cardRow}>
                {t.sessions.slice(0, 2).map((s, i) => (
                  <TreatmentCard key={i} no={s.no} balance={s.balance} />
                ))}
              </View>
              <View style={styles.cardRow}>
                {t.sessions.slice(2, 4).map((s, i) => (
                  <TreatmentCard key={i + 2} no={s.no} balance={s.balance} />
                ))}
              </View>
            </>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: Colors.BGWHITE,
  },
  patientName: {
    fontSize: 13,
    fontFamily: "poppins-med",
    marginBottom: 5,
    color: Colors.PRIMARY,
  },
  boldName: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
  },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  uploadText: {
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    fontSize: 12,
    marginLeft: 8,
  },
  prescriptionImg: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 15,
  },
  searchBar: {
    backgroundColor: Colors.WHITE,
    padding: 11,
    borderRadius: 10,
    marginBottom: 20,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    width: "50%",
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
  submitBtn: {
    backgroundColor: Colors.GREEN,
    paddingVertical: 10,
    width: (screenWidth - 30) / 2,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
  },
  submitText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 13,
  },
});
