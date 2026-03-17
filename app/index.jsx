import { View, Text, Image, Pressable } from "react-native";
import React from "react";
import Colors from "./../constants/Colors";
import { Redirect } from "expo-router";

export default function Index() {
  // Replace with your own login check logic
  const userIsLoggedIn = false; // Set to true if you want to test redirection

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        flex: 1,
      }}
    >
      <Image
        source={require("./../assets/images/dialieaselogo2.png")}
        style={{
          width: 250,
          height: 250,
          marginTop: "100%",
        }}
      />
      <View
        style={{
          padding: 20,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "poppins-exbold",
            fontSize: 40,
            color: Colors.PRIMARY,
          }}
        >
          DialiEase
        </Text>
        <Text
          style={{
            fontFamily: "poppins-exbold",
            fontSize: 16,
            color: Colors.GREEN,
          }}
        >
          From Home to Health – Dialysis Made Easy.
        </Text>

        {/* Replace with your actual login check */}
        {userIsLoggedIn ? (
          <Redirect href={"/(tabs)/home"} />
        ) : (
          <Redirect href={"/login/splash"} />
        )}

        <Pressable
          style={{
            padding: 14,
            marginTop: 100,
            backgroundColor: Colors.PRIMARY,
            borderRadius: 20,
            width: 200,
            height: 60,
          }}
        >
          <Text
            style={{
              fontFamily: "poppins-bold",
              color: Colors.WHITE,
              textAlign: "center",
              fontSize: 18,
              paddingTop: 3,
            }}
          >
            Get Started
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
