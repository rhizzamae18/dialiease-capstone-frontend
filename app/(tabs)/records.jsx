import { StyleSheet, Text, View, SafeAreaView, ScrollView } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import Header from "../../components/Records/Header";
import Table from "../../components/Records/Table";

import * as SecureStore from "expo-secure-store";
import { useState, useEffect } from "react";

export default function records() {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const loadUserId = async () => {
      const id = await SecureStore.getItemAsync("userId");
      setUserId(id);
    };
    loadUserId();
  }, []);

  if (!userId) return null; // or show a loader

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header userId={userId} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Table userId={userId} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.BGWHITE,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
    backgroundColor: Colors.BGWHITE,
  },
});
