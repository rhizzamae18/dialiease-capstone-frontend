import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Modal,
  ScrollView, // ✅ Added
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import Colors from "../../constants/Colors";

// Change this to your deployed backend URL
const API_BASE_URL = "http://172.19.252.222:3000"; // Android emulator: 10.0.2.2, physical device: use your IP

export default function TablePresc() {
  const [search, setSearch] = useState("");
  const [prescriptions, setPrescriptions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const { width } = useWindowDimensions();

  // Example: replace with actual logged-in patientId
  const patientId = 1;

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prescriptions/${patientId}`);
      const data = await res.json();
      setPrescriptions(data);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
    }
  };

  const viewDetails = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/prescriptions/details/${id}`);
      const data = await res.json();
      setSelectedPrescription(data);
      setModalVisible(true);
    } catch (error) {
      console.error("Error fetching prescription details:", error);
    }
  };

  const downloadPDF = async (id) => {
    try {
      const fileUri = FileSystem.documentDirectory + `prescription_${id}.pdf`;
      const res = await FileSystem.downloadAsync(
        `${API_BASE_URL}/prescriptions/${id}/pdf`,
        fileUri
      );

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(res.uri);
      } else {
        Alert.alert("Saved", "PDF saved to " + res.uri);
      }
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  const filteredData = prescriptions.filter((item) =>
    item.dateUploaded.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 1.2 }]}>{item.dateUploaded}</Text>
      <Text style={[styles.cell, { flex: 1.2 }]}>{item.doctor}</Text>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => viewDetails(item.id)}>
          <FontAwesome name="eye" size={15} color={Colors.PRIMARY} />
        </TouchableOpacity>
        <TouchableOpacity
          style={{ marginLeft: 15 }}
          onPress={() => downloadPDF(item.id)}
        >
          <FontAwesome name="download" size={15} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingHorizontal: width * 0.04 }]}>
      <TextInput
        placeholder="Search by Date"
        style={[
          styles.searchInput,
          {
            width: width > 400 ? "50%" : "100%",
          },
        ]}
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Date Uploaded</Text>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Doctor in Charge</Text>
        <Text style={styles.headerCell}>Actions</Text>
      </View>
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.noData}>No prescriptions found.</Text>
        }
      />

      {/* Prescription Details Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedPrescription && (
              <>
                <Text style={styles.modalTitle}>Prescription Details</Text>
                <Text style={styles.modalInfo}>
                  Doctor: {selectedPrescription.doctor}
                </Text>
                <Text style={styles.modalInfo}>
                  Date: {selectedPrescription.created_at}
                </Text>

                {/* ✅ Scrollable Section */}
                <ScrollView style={{ marginTop: 10 }}>
                  {/* Table Header */}
                  <View style={styles.detailsHeader}>
                    <Text style={[styles.detailsCell, styles.headerCell]}>
                      Medicine
                    </Text>
                    <Text style={[styles.detailsCell, styles.headerCell]}>
                      Dosage
                    </Text>
                    <Text style={[styles.detailsCell, styles.headerCell]}>
                      Frequency
                    </Text>
                    <Text style={[styles.detailsCell, styles.headerCell]}>
                      Duration
                    </Text>
                    <Text style={[styles.detailsCell, styles.headerCell]}>
                      Instructions
                    </Text>
                  </View>

                  {/* Table Rows */}
                  {selectedPrescription.medicines.map((m, index) => (
                    <View key={index} style={styles.detailsRow}>
                      <Text style={styles.detailsCell}>{m.name}</Text>
                      <Text style={styles.detailsCell}>{m.dosage}</Text>
                      <Text style={styles.detailsCell}>{m.frequency}</Text>
                      <Text style={styles.detailsCell}>{m.duration}</Text>
                      <Text style={styles.detailsCell}>{m.instructions}</Text>
                    </View>
                  ))}
                </ScrollView>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.LIGHT,
    paddingVertical: 16,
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
  },
  actions: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
  },
  noData: {
    textAlign: "center",
    marginTop: 20,
    color: "#64748b",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: Colors.WHITE,
    padding: 20,
    borderRadius: 12,
    maxHeight: "80%", // ✅ Ensures scrolling triggers when overflow
  },
  modalTitle: {
    fontFamily: "poppins-bold",
    fontSize: 16,
    marginBottom: 10,
    color: Colors.PRIMARY,
    textAlign: "center",
  },
  modalInfo: {
    fontFamily: "poppins-med",
    fontSize: 13,
    marginBottom: 5,
    color: Colors.PRIMARY,
  },
  detailsHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 6,
    marginBottom: 5,
  },
  detailsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingVertical: 6,
  },
  detailsCell: {
    flex: 1,
    fontSize: 11,
    textAlign: "center",
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  closeBtn: {
    marginTop: 15,
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 8,
    borderRadius: 6,
  },
  closeText: {
    color: Colors.WHITE,
    textAlign: "center",
    fontFamily: "poppins-bold",
  },
});
