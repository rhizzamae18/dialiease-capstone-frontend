import React from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import Colors from "../../constants/Colors";

export default function PDContacts() {
  const { width } = useWindowDimensions();

  const boxPadding = width < 400 ? 12 : 16;

  const SectionBox = ({ title, children }) => (
    <View style={[styles.box, { padding: boxPadding }]}>
      <Text style={styles.boxTitle}>{title}</Text>
      {children}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.pageTitle}>
        Peritoneal Dialysis Department Contacts
      </Text>

      <SectionBox title="Mailing Address">
        <Text style={styles.bold}>Peritoneal Dialysis Unit</Text>
        <Text style={styles.text}>2nd Floor, Main Building</Text>
        <Text style={styles.text}>East Avenue, Quezon City 1100</Text>
        <Text style={styles.text}>Philippines</Text>
      </SectionBox>

      <SectionBox title="Email Address">
        <Text style={[styles.text, styles.link]}>
          peritonealdialysis@nkti.gov.ph
        </Text>
      </SectionBox>

      <SectionBox title="Contact Numbers">
        <Text style={styles.text}>For inquiry please call</Text>
        <Text style={styles.phone}>(63) (2) 8981-0300, 8981-0400</Text>
        <Text style={styles.text}>CAPD Loc. 2109</Text>

        <Text style={[styles.text, { marginTop: 10 }]}>
          For inquiry please call
        </Text>
        <Text style={styles.phone}>(63) (2) 8981-0300, 8981-0400</Text>
        <Text style={styles.text}>PD Main Loc. 2069</Text>
      </SectionBox>

      <SectionBox title="Business Days & Hours:">
        <Text style={styles.text}>CAPD Monday–Friday, 8am–5pm</Text>
        <Text style={styles.text}>PD Main - Monday to Sunday, 24 Hours</Text>
      </SectionBox>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
  },
  pageTitle: {
    fontSize: 14,
    color: Colors.PRIMARY,
    marginBottom: 16,
    fontFamily: "poppins-bold",
  },
  box: {
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    marginBottom: 20,
  },
  boxTitle: {
    fontWeight: "600",
    marginBottom: 10,
    fontSize: 13,
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
  },
  text: {
    fontSize: 13,
    color: Colors.PRIMARY,
    marginBottom: 2,
    fontFamily: "poppins-med",
  },
  bold: {
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
    fontSize: 13,
  },
  phone: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.PRIMARY,
    fontFamily: "poppins-bold",
  },
  link: {
    color: Colors.PRIMARY,
  },
});
