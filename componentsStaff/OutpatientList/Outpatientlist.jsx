import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Modal,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import Colors from "../../constants/Colors";

const screenWidth = Dimensions.get("window").width;

const patients = [
  {
    hospitalNo: "161397",
    name: "Lusuegro, Miguel A.",
    email: "miguel@gmail.com",
    legalRep: "Lusuegro, Lina A.",
    contactNo: "09233367877",
  },
];

export default function Outpatientlist() {
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleAddPatient = () => {
    console.log("New Patient:", { email, phone });
    setShowModal(false);
    setEmail("");
    setPhone("");
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search Patients by name/hospital no."
        placeholderTextColor={Colors.GRAY}
        style={styles.searchBar}
      />

      <ScrollView>
        {patients.map((p, idx) => (
          <View key={idx}>
            <TouchableOpacity
              style={styles.patientRow}
              onPress={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
            >
              <Text style={styles.labelText}>
                Hospital Number:{" "}
                <Text style={styles.boldText}>{p.hospitalNo}</Text>
              </Text>
              <Text style={styles.labelText}>
                Patient Name: <Text style={styles.boldText}>{p.name}</Text>
              </Text>
              <Ionicons
                name={expandedIdx === idx ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.PRIMARY}
              />
            </TouchableOpacity>

            {expandedIdx === idx && (
              <View style={styles.cardNew}>
                <View style={styles.cardRow}>
                  <Ionicons
                    name="mail-outline"
                    size={14}
                    color={Colors.PRIMARY}
                    style={styles.icon}
                  />
                  <Text style={styles.label}>Email:</Text>
                  <Text style={styles.valueNew}>{p.email}</Text>
                </View>

                <View style={styles.cardRow}>
                  <Ionicons
                    name="person-outline"
                    size={14}
                    color={Colors.PRIMARY}
                    style={styles.icon}
                  />
                  <Text style={styles.label}>Legal Rep:</Text>
                  <Text style={styles.valueNew}>{p.legalRep}</Text>
                </View>

                <View style={styles.cardRow}>
                  <Ionicons
                    name="call-outline"
                    size={14}
                    color={Colors.PRIMARY}
                    style={styles.icon}
                  />
                  <Text style={styles.label}>Contact No.:</Text>
                  <Text style={styles.valueNew}>{p.contactNo}</Text>
                </View>

                <View style={styles.cardRow}>
                  <Ionicons
                    name="document-text-outline"
                    size={14}
                    color={Colors.PRIMARY}
                    style={styles.icon}
                  />
                  <Text style={styles.label}>Actions:</Text>
                  <Ionicons
                    name="document-text"
                    size={20}
                    color={Colors.PRIMARY}
                  />
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.addBtnText}>Add Patient</Text>
      </TouchableOpacity>

      {/* Modal Form */}
      <Modal visible={showModal} animationType="fade" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              onPress={() => setShowModal(false)}
              style={styles.modalClose}
            >
              <Ionicons name="arrow-back" size={20} color={Colors.PRIMARY} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Patient Account</Text>

            <Text style={styles.modalLabel}>Email:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter email"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.modalLabel}>Phone Number:</Text>
            <View style={styles.inputWithIcon}>
              <TextInput
                style={[
                  styles.input,
                  { flex: 1, borderWidth: 0, marginBottom: 0 },
                ]}
                placeholder="Enter phone number"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <Ionicons name="call-outline" size={16} color={Colors.PRIMARY} />
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleAddPatient}
            >
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
    padding: 10,
  },
  searchBar: {
    backgroundColor: Colors.WHITE,
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  patientRow: {
    backgroundColor: Colors.WHITE,
    padding: 15,
    borderRadius: 10,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  labelText: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
  },
  boldText: {
    fontFamily: "poppins-bold",
  },
  // New card layout
  cardNew: {
    backgroundColor: Colors.WHITE,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.LIGHTGRAY,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    flexWrap: "wrap",
  },
  icon: {
    marginRight: 6,
    width: 20,
  },
  label: {
    fontFamily: "poppins-bold",
    fontSize: 11,
    color: Colors.PRIMARY,
    marginRight: 5,
    minWidth: 80,
  },
  valueNew: {
    fontFamily: "poppins-med",
    fontSize: 11,
    color: Colors.PRIMARY,
    flexShrink: 1,
  },
  addBtn: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    marginTop: 10,
    width: 150,
    marginLeft: 230,
  },
  addBtnText: {
    color: Colors.WHITE,
    fontSize: 12,
    fontFamily: "poppins-bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#00000070",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: Colors.WHITE,
    width: screenWidth * 0.8,
    padding: 20,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 10,
  },
  modalTitle: {
    fontFamily: "poppins-bold",
    fontSize: 14,
    textAlign: "center",
    color: Colors.PRIMARY,
    marginBottom: 20,
  },
  modalLabel: {
    fontFamily: "poppins-med",
    fontSize: 11,
    color: Colors.PRIMARY,
    marginTop: 10,
    marginBottom: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    borderRadius: 8,
    padding: 8,
    fontSize: 11,
    fontFamily: "poppins-med",
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  submitBtn: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  submitText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
  },
  modalClose: {
    position: "absolute",
    top: 15,
    left: 15,
  },
});
