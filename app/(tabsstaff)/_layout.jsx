// app/(tabs)/_layout.jsx
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Entypo from "@expo/vector-icons/Entypo";
import Colors from "../../constants/Colors";
import { Redirect } from "expo-router";

export default function TabLayoutStaff() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.GREEN,
        tabBarInactiveTintColor: Colors.GRAY,
        tabBarLabelStyle: {
          fontFamily: "poppins-med",
          fontSize: 7,
        },
        tabBarStyle: {
          backgroundColor: Colors.WHITE, // Customize container color
          height: 70, // Customize size (height)
          borderTopWidth: 3, // Add border
          borderTopColor: Colors.PRIMARY, // Border color
          paddingTop: 10,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderColor: Colors.PRIMARY,
        },
      }}
    >
      <Tabs.Screen
        name="homeStaff"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="outpatientList"
        options={{
          title: "Outpatients",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="book-medical" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="patientSchedule"
        options={{
          title: "Schedules",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="calendar-plus" size={20} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
