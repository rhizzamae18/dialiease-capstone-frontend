import { View, Text, Image, StyleSheet } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

export default function TabsHeader() {
  const today = new Date();
  const day = today.toLocaleString("en-US", { weekday: "long" });
  const dateOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const date = today.toLocaleDateString("en-US", dateOptions);
  const options = {
    timeZone: "Asia/Manila",
    hour12: true,
    hour: "2-digit",
    minute: "2-digit",
  };
  const time = today.toLocaleTimeString("en-US", options);

  return (
    <View style={{ flex: 1 }}>
      {/* ------------HEADER------------ */}
      <View style={styles.header}>
        <View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Image
              source={require("../../assets/images/dialieaseLogo.png")}
              style={{ width: 40, height: 40, resizeMode: "contain" }}
            />
            <Text
              style={{
                fontFamily: "poppins-exbold",
                fontSize: 12,
                color: Colors.PRIMARY,
              }}
            >
              DialiEase
            </Text>
          </View>
          <View style={styles.headerDetails}>
            <FontAwesome5 name="home" size={20} color={Colors.PRIMARY} />
            <Text style={styles.headerText}>Home</Text>
          </View>
          <Text style={styles.headerDate}>{`${day}, ${date} - ${time}`}</Text>
        </View>

        <FontAwesome6
          name="bell"
          size={15}
          color={Colors.PRIMARY}
          marginTop={-40}
        />
        {/* Placeholder profile image */}
        <Image
          source={require("../../assets/images/default-profile.png")}
          style={styles.profileImage}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
  },
  headerDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 5,
    marginLeft: 10,
  },
  headerText: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    fontSize: 16,
    paddingTop: 5,
  },
  headerDate: {
    fontFamily: "poppins-bold",
    color: Colors.GREEN,
    fontSize: 11,
    paddingLeft: 15,
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 99,
    marginLeft: -170,
    marginTop: -40,
  },
});
