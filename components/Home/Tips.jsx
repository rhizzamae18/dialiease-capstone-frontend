import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";

const screenWidth = Dimensions.get("window").width;
const boxWidth = (screenWidth - 40) / 3; // 3 boxes with total horizontal padding of ~40

const tipsData = [
  {
    icon: (
      <FontAwesome6
        name="glass-water-droplet"
        size={18}
        color={Colors.PRIMARY}
      />
    ),
    text: "Stay hydrated and maintain a balanced diet.",
    tagalog: "Uminom ng sapat na tubig at panatilihin ang balanseng pagkain.",
  },
  {
    icon: <FontAwesome5 name="hands-wash" size={18} color={Colors.PRIMARY} />,
    text: "Wash hands before exchange to prevent infections.",
    tagalog: "Maghugas ng kamay bago magpalit upang maiwasan ang impeksiyon.",
  },
  {
    icon: <FontAwesome6 name="bottle-water" size={18} color={Colors.PRIMARY} />,
    text: "Monitor fluid intake to avoid overhydration.",
    tagalog:
      "Bantayan ang pag-inom ng tubig upang maiwasan ang sobrang likido sa katawan.",
  },
  {
    icon: <FontAwesome5 name="stopwatch" size={18} color={Colors.PRIMARY} />,
    text: "Follow your dialysis schedule strictly.",
    tagalog: "Mahigpit na sundin ang iyong iskedyul ng dialysis.",
  },

  {
    icon: <FontAwesome5 name="utensils" size={18} color={Colors.PRIMARY} />,
    text: "Limit sodium intake to manage blood pressure.",
    tagalog: "Bawasan ang asin upang makontrol ang presyon ng dugo.",
  },
  {
    icon: <FontAwesome5 name="pills" size={18} color={Colors.PRIMARY} />,
    text: "Take prescribed medicines on time and as directed.",
    tagalog: "Inumin ang mga gamot sa tamang oras ayon sa payo ng doktor.",
  },
];

const TipBox = ({ icon, text, tagalog }) => (
  <View style={styles.tipBox}>
    <View style={styles.iconContainer}>{icon}</View>
    <Text style={styles.tipText}>{text}</Text>
    <Text style={styles.tagalogText}>{tagalog}</Text>
  </View>
);

export default function Tips() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerText}>
        Health Tips / Mga Paalala sa Kalusugan
      </Text>

      <View style={styles.tipsGrid}>
        {tipsData.map((tip, index) => (
          <View key={index} style={styles.tipWrapper}>
            <TipBox icon={tip.icon} text={tip.text} tagalog={tip.tagalog} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  headerText: {
    fontSize: 12,
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    marginBottom: 5,
    paddingLeft: 5,
  },
  tipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  tipWrapper: {
    width: boxWidth,
    marginBottom: 10,
  },
  tipBox: {
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 10,
    minHeight: 160, // 🔹 ensures all boxes are at least the same height
    justifyContent: "space-between", // keeps spacing consistent
    alignItems: "center", // centers everything
  },
  iconContainer: {
    marginBottom: 5,
  },
  tipText: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    textAlign: "center",
    fontSize: 10,
    flexShrink: 1, // 🔹 prevents overflow
  },
  tagalogText: {
    color: Colors.GREEN,
    fontFamily: "poppins-reg",
    textAlign: "center",
    fontSize: 9,
    marginTop: 4,
    flexShrink: 1,
  },
});
