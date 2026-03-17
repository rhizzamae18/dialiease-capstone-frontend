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
    icon: <FontAwesome5 name="hands-wash" size={15} color={Colors.PRIMARY} />,
    text: "Wash Hands Thoroughly.",
  },
  {
    icon: <FontAwesome6 name="mask-face" size={15} color={Colors.PRIMARY} />,
    text: "Wear a Mask.",
  },
  {
    icon: (
      <FontAwesome5 name="clinic-medical" size={15} color={Colors.PRIMARY} />
    ),
    text: "Prepare in a Clean Area.",
  },
  {
    icon: <FontAwesome5 name="band-aid" size={15} color={Colors.PRIMARY} />,
    text: "Check Supplies for Contamination.",
  },
  {
    icon: (
      <MaterialIcons
        name="health-and-safety"
        size={15}
        color={Colors.PRIMARY}
      />
    ),

    text: "Secure the Catheter Properly.",
  },
  {
    icon: <Ionicons name="sparkles-sharp" size={15} color={Colors.PRIMARY} />,
    text: "Keep Your Exit Site Clean.",
  },
  {
    icon: (
      <FontAwesome5 name="notes-medical" size={15} color={Colors.PRIMARY} />
    ),

    text: "Report/Note Any Abnormal Changes.",
  },
  {
    icon: (
      <FontAwesome6 name="hand-sparkles" size={15} color={Colors.PRIMARY} />
    ),
    text: "Keep Nails Short & Clean.",
  },
];

const TipBox = ({ icon, text }) => (
  <View style={styles.tipBox}>
    <View style={styles.iconContainer}>{icon}</View>
    <Text style={styles.tipText}>{text}</Text>
  </View>
);

export default function Reminders() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerText}>
        Reminders BEFORE and DURING your PD treatment
      </Text>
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
