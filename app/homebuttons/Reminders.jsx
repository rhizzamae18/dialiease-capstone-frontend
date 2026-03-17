// components/Checkup/Reminders.js
import { View, Text, StyleSheet, Dimensions } from "react-native";
import Colors from "../../constants/Colors";

const screenWidth = Dimensions.get("window").width;

const Reminders = () => {
  // English + Tagalog reminders
  const reminders = [
    { en: "Documents and Records", tl: "Mga Dokumento at Rekord" },
    {
      en: "Latest Laboratory Result",
      tl: "Pinakabagong Resulta ng Laboratoryo",
    },
    { en: "Current medicines", tl: "Kasalukuyang Gamot" },
    { en: "PD catheter care items", tl: "Mga gamit para sa PD catheter care" },
    { en: "Medication list", tl: "Listahan ng Gamot" },
    {
      en: "PWD ID & valid ID",
    },
    { en: "Foods & water", tl: "Pagkain at Tubig" },
    {
      en: "List of symptoms / questions you want to ask",
      tl: "Listahan ng Sintomas / Tanong na nais itanong",
    },
    {
      en: "Recent hospital discharge papers (if you had any admissions)",
      tl: "Pinakabagong discharge papers mula sa ospital (kung ikaw ay na-admit)",
    },
    {
      en: "Blood pressure, weight, and blood sugar records (if you track at home)",
      tl: "Tala ng blood pressure, timbang, at blood sugar (kung minomonitor sa bahay)",
    },
  ];

  return (
    <>
      <Text style={styles.reminderTitle}>
        Reminders on what to Bring on your PD Check-up {"\n"}
        (Mga Paalala sa mga dapat dalhin sa inyong PD Check-up)
      </Text>

      <View style={styles.reminderGrid}>
        {reminders.map((item, idx) => (
          <View key={idx} style={styles.reminderBox}>
            <Text style={styles.reminderText}>{item.en}</Text>
            {item.tl && (
              <Text style={styles.reminderTextTagalog}>{item.tl}</Text>
            )}
          </View>
        ))}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  reminderTitle: {
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  reminderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 10,
    gap: 10,
    marginBottom: 20,
  },
  reminderBox: {
    width: screenWidth * 0.42,
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    margin: 5,
    marginTop: -2,
  },
  reminderText: {
    fontSize: 11,
    fontFamily: "poppins-med",
    color: Colors.PRIMARY,
    textAlign: "center",
  },
  reminderTextTagalog: {
    fontSize: 10,
    fontFamily: "poppins-med",
    color: Colors.GREEN,
    textAlign: "center",
    marginTop: 2,
  },
});

export default Reminders;
