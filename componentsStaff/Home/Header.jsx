import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

export default function Header({ userName }) {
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

  return (
    <View style={{ flex: 1 }}>
      {/* ------------ WELCOME BOX ------------ */}
      <View style={styles.box}>
        <View style={styles.textContainer}>
          <Text style={styles.text}>Welcome Back,</Text>
          {/* You can hardcode or add a prop for the user name here */}
          <Text style={styles.name}>{userName}!</Text>

          <Text style={styles.mess}>
            Your dedication ensures every patient receives the care they
            deserve—keep up the great work!
          </Text>
        </View>
        <Image
          source={require("../../assets/images/kidneyStaff.png")}
          style={styles.image}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // your styles here unchanged
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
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
    marginLeft: 10,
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
    paddingLeft: 15,
  },
  bellIcon: {
    position: "absolute",
    right: 60,
    top: 25,
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 99,
    position: "absolute",
    right: 10,
    top: 20,
  },
  box: {
    width: width * 0.94,
    height: 125,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    alignSelf: "center",
  },
  image: {
    width: width * 0.4,
    height: 125,
    resizeMode: "contain",
    marginRight: -20,
  },
  textContainer: {
    flex: 1,
  },
  text: {
    fontSize: 13,
    color: Colors.WHITE,
    fontFamily: "poppins-reg",
  },
  name: {
    fontSize: 16,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    marginVertical: 3,
    marginTop: -5,
  },
  mess: {
    fontSize: 12,
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    marginBottom: 5,
  },
  tr: {
    fontSize: 12,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
  },
  upcomingCheckupText: {
    fontFamily: "poppins-bold",
    color: Colors.PRIMARY,
    textAlign: "right",
    paddingTop: 10,
    paddingHorizontal: 20,
    fontSize: 12,
  },
  treatmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingHorizontal: 10,
  },
  treatmentBox: {
    width: width * 0.52,
    height: 150,
    backgroundColor: Colors.GREEN,
    borderRadius: 15,
    justifyContent: "center",
    padding: 10,
    marginTop: -30,
  },
  treatmentText: {
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    fontSize: 12,
    textAlign: "center",
  },
  treatmentBoldText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 13,
    textAlign: "center",
    marginVertical: 3,
  },
  treatmentBtn: {
    backgroundColor: Colors.GREEN,
    padding: 8,
    borderRadius: 10,
    borderColor: Colors.WHITE,
    borderWidth: 1,
    marginTop: 5,
    alignSelf: "center",
    width: "80%",
  },
  treatmentBtnText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 13,
    textAlign: "center",
  },
  checkupBox: {
    width: width * 0.41,
    height: 130,
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -7,
  },
  checkupLabel: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-med",
    fontSize: 10,
    textAlign: "center",
  },
  checkupDate: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
    marginVertical: 3,
  },
  checkupStatus: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
  },
  checkupBtn: {
    backgroundColor: Colors.GREEN,
    padding: 5,
    borderRadius: 10,
    borderColor: Colors.WHITE,
    borderWidth: 1,
    width: "70%",
  },
  checkupBtnText: {
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    fontSize: 12,
    textAlign: "center",
  },
});
