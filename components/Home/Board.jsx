import { View, Text, Image, StyleSheet, ActivityIndicator } from "react-native";
import Colors from "../../constants/Colors";
import React, { useEffect, useState } from "react";
import Treatment from "./Treatment";

const Board = ({ user }) => {
  const [completed, setCompleted] = useState(0);
  const [total, setTotal] = useState(0);
  const [pending, setPending] = useState(0); // <-- Add this line
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTreatment = async () => {
      try {
        const response = await fetch(
          `http://10.79.139.222:3000/api/treatment-progress/${user.id}`
        );
        const data = await response.json();

        if (data.success) {
          setTotal(data.total);
          setCompleted(data.completed);
          setPending(data.pending); // <-- Add this line
        } else {
          setTotal(0);
          setCompleted(0);
          setPending(0); // <-- Add this line
        }
      } catch (err) {
        console.error("Fetch treatment error:", err);
        setTotal(0);
        setCompleted(0);
        setPending(0); // <-- Add this line
      } finally {
        setLoading(false);
      }
    };

    fetchTreatment();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.tr}>
        Today’s completed treatment: {completed}/{total}
      </Text>

      <Image
        source={require("../../assets/images/kidney1.png")}
        style={styles.image}
      />

      <View>
        <Text
          style={{
            fontFamily: "poppins-med",
            color: Colors.PRIMARY,
            paddingTop: 20,
            marginLeft: 200,
            marginBottom: -20,
          }}
        >
          Your Upcoming Check-up
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    width: 430,
    height: 135,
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
  },
  image: {
    width: 200,
    height: 130,
    textAlign: "right",
    marginLeft: 27,
  },
  textContainer: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
  },
  text: {
    fontSize: 16,
    color: Colors.WHITE,
    fontFamily: "poppins-reg",
  },
  name: {
    fontSize: 18,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
    marginBottom: 5,
    marginTop: -5,
  },
  mess: {
    fontSize: 15,
    color: Colors.WHITE,
    fontFamily: "poppins-med",
    marginBottom: 15,
  },
  tr: {
    fontSize: 13,
    color: Colors.WHITE,
    fontFamily: "poppins-bold",
  },
});
