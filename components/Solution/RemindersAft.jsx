import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Ionicons from "@expo/vector-icons/Ionicons";

const screenWidth = Dimensions.get("window").width;
const boxWidth = (screenWidth - 40) / 4; // 3 boxes with total horizontal padding of ~40

const tipsData = [
  {
    icon: <FontAwesome5 name="trash-alt" size={15} color={Colors.PRIMARY} />,
    text: "Dispose of Used Supplies Safely.",
  },
  {
    icon: <MaterialIcons name="sanitizer" size={15} color={Colors.PRIMARY} />,
    text: " Disinfect Your Work Area.",
  },
  {
    icon: <FontAwesome5 name="hands-wash" size={15} color={Colors.PRIMARY} />,
    text: "Wash Hands Again.",
  },
  {
    icon: <FontAwesome5 name="viruses" size={15} color={Colors.PRIMARY} />,
    text: "Check for Signs of Infection.",
  },
  {
    icon: <Ionicons name="bandage-sharp" size={15} color={Colors.PRIMARY} />,

    text: "Ensure Clean and Secure Dressing.",
  },
  {
    icon: (
      <FontAwesome5 name="notes-medical" size={15} color={Colors.PRIMARY} />
    ),
    text: "Note Any Pain or Discomfort.",
  },
  {
    icon: <Ionicons name="timer" size={15} color={Colors.PRIMARY} />,

    text: "Track Your PD Sessions.",
  },
  {
    icon: <FontAwesome6 name="bed" size={15} color={Colors.PRIMARY} />,
    text: "Rest as Needed.",
  },
];

const TipBox = ({ icon, text }) => (
  <View style={styles.tipBox}>
    <View style={styles.iconContainer}>{icon}</View>
    <Text style={styles.tipText}>{text}</Text>
  </View>
);

export default function ReminderAft() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerText}>Reminders AFTER your PD treatment</Text>
      <Text style={styles.subHeader}>
        Note: Doing this can help you to prevent infections
      </Text>

      <View style={styles.tipsGrid}>
        {tipsData.map((tip, index) => (
          <View key={index} style={styles.tipWrapper}>
            <TipBox icon={tip.icon} text={tip.text} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
  },
  headerText: {
    fontSize: 10,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    paddingLeft: 5,
  },
  subHeader: {
    fontSize: 9,
    fontFamily: "poppins-med",
    color: Colors.GREEN,
    marginBottom: 10,
    paddingLeft: 10,
  },
  tipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  tipWrapper: {
    width: boxWidth,
    marginBottom: 15,
  },
  tipBox: {
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 10,
    height: 80,
    justifyContent: "center",
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: 5,
  },
  tipText: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    textAlign: "center",
    fontSize: 9,
  },
});
