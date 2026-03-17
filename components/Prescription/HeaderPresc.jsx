import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import React from "react";
import { useRouter } from "expo-router";

import Colors from "../../constants/Colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Entypo from "@expo/vector-icons/Entypo";

const { width } = Dimensions.get("window");

export default function HeaderPres() {
  const router = useRouter();
  const today = new Date();
  const day = today.toLocaleString("en-US", { weekday: "long" });
  const dateOptions = { year: "numeric", month: "long", day: "numeric" };
  const date = today.toLocaleDateString("en-US", dateOptions);
  const options = {
    timeZone: "Asia/Manila",
    hour12: true,
    hour: "2-digit",
    minute: "2-digit",
  };
  const time = today.toLocaleTimeString("en-US", options);

  const handleProfilePress = () => {
    router.push("rightHeader/profile");

    // navigate to profile screen if needed
  };

  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <View style={styles.headerLogoRow}>
          <Image
            source={require("../../assets/images/dialieaseLogo.png")}
            style={styles.logoImage}
          />
          <Text style={styles.appTitle}>DialiEase</Text>
        </View>
        <View style={styles.headerDetails}>
          <FontAwesome6
            name="file-prescription"
            size={20}
            color={Colors.PRIMARY}
          />
          <Text style={styles.headerText}>Prescription</Text>
        </View>
        <Text style={styles.headerDate}>{`${day}, ${date} - ${time}`}</Text>
      </View>

      <View style={styles.rightIcons}>
        {/* <TouchableOpacity
          onPress={() => console.log("notification bell pressed")}
        >
          <FontAwesome6
            name="bell"
            size={15}
            color={Colors.PRIMARY}
            style={styles.bellIcon}
          />
        </TouchableOpacity> */}

        <TouchableOpacity onPress={handleProfilePress}>
          <Image
            source={require("../../assets/images/default-profile.jpg")}
            style={styles.profileImage}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 10,
    width: "100%",
    backgroundColor: Colors.BGWHITE,
  },
  headerLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoImage: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },
  appTitle: {
    fontFamily: "poppins-exbold",
    fontSize: 12,
    color: Colors.PRIMARY,
  },
  headerDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 5,
    marginLeft: 5,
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
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  bellIcon: {
    marginRight: 10,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 99,
  },
});
