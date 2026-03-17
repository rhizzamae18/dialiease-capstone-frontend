// components/TabHeader.js
import { View, Text, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Colors from "../../constants/Colors";

export default function TabHeaderHome({ title, iconName = "book-medical" }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // update every minute

    return () => clearInterval(interval);
  }, []);

  // Day (Monday, Tuesday, etc.)
  const day = currentTime.toLocaleString("en-US", { weekday: "long" });

  // Date with year (e.g. January 1, 2025)
  const dateOptions = { year: "numeric", month: "long", day: "numeric" };
  const date = currentTime.toLocaleDateString("en-US", dateOptions);

  // Time with Asia/Manila timezone
  const timeOptions = {
    timeZone: "Asia/Manila",
    hour12: true,
    hour: "2-digit",
    minute: "2-digit",
  };
  const time = currentTime.toLocaleTimeString("en-US", timeOptions);

  return (
    <View style={styles.tabHeader}>
      <View style={styles.headerDetails}>
        <FontAwesome5 name="book-medical" size={20} color={Colors.PRIMARY} />
        <Text style={styles.headerText}>PD Records</Text>
      </View>
      <Text style={styles.headerDate}>{`${day}, ${date} - ${time}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tabHeader: {
    width: "100%",
    backgroundColor: Colors.BGWHITE,
  },
  headerDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 5,
    marginLeft: 5,
    flexWrap: "wrap",
  },
  headerText: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    fontSize: 14,
    paddingTop: 5,
  },
  headerDate: {
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
    fontSize: 10,
    marginLeft: 15,
    marginTop: 5,
  },
});
