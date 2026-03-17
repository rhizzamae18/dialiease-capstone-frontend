// app/(tabs)/_layout.jsx
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Entypo from "@expo/vector-icons/Entypo";
import Colors from "../../constants/Colors";
import { Redirect } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

export default function TabLayout() {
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
        name="home"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="records"
        options={{
          title: "PD Records",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="book-medical" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="lab"
        options={{
          title: "Lab Results",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Entypo name="lab-flask" size={20} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="prescription"
        options={{
          title: "Prescription",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="file-prescription" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="solution"
        options={{
          title: "Solution",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="box" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contacts",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <FontAwesome6 name="contact-book" size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="motivation"
        options={{
          title: "Motivation",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="arm-flex" size={20} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
