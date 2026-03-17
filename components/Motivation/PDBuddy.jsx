import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import Colors from "../../constants/Colors";

/**
 * PDBuddy — matches your template layout:
 * - Keep Going!     | PD Fun Fact
 * - Reminders (blue, full width)
 * - Mini Challenge (teal, full width)
 * - Generate New (outlined button)
 * - Gamification and Engagement (title + 2x2 white cards)
 */

const MOTIVATIONS = [
  "🌟 You’re stronger than yesterday. Keep going!",
  "💪 Every exchange is a win for your health.",
  "🌈 Small steps lead to big victories — you got this.",
  "🚀 Progress, not perfection. One day at a time.",
  "❤️ Your courage today builds a brighter tomorrow.",
];

const PD_FUN_FACTS = [
  "💡 PD uses your belly lining (peritoneum) as a natural filter!",
  "🕒 PD is continuous and gentle — often easier on the heart.",
  "🧼 Great handwashing is your superhero move against peritonitis.",
  "✈️ You can travel on PD — plan supplies and you’re good to go!",
  "🎶 Music during exchanges can lower stress and lift mood.",
];

const REMINDERS = [
  "🧼 Wash hands and clean your workspace before connecting.",
  "📒 Record weight, BP, and fluid balance after each exchange.",
  "🕒 Stick to your exchange schedule — consistency helps a lot.",
  "💧 Hydrate responsibly (follow your care team’s guidance).",
  "😴 Prioritize sleep — your body heals while you rest.",
];

const CHALLENGES = [
  "✍️ Write one thing you’re grateful for today.",
  "🚶 Take a gentle 5-minute walk or stretch session.",
  "📞 Send a kind message to a friend or family member.",
  "🎶 Play your favorite upbeat song during setup.",
  "📷 Take a proud selfie after your exchange — you did it!",
];

const GAMIFICATION = [
  "🏆 Streak: You’ve logged 3 days in a row — keep the streak alive!",
  "🎯 Quiz: True/False — PD patients can’t travel. (False! You can ✈️)",
  "🎉 Badge: Hydration Hero — you tracked fluids accurately today.",
  "👏 Progress: 10 exchanges this week — amazing commitment!",
  "🧠 Myth Buster: PD means no exercise. (Myth! Gentle movement helps.)",
  "🛡️ Safety Star: Zero missed handwashing steps this week!",
  "🔄 Consistency Champ: On-time exchanges 4/4 today!",
  "💬 Mood Check: You marked your mood 5 times this week. Nice!",
];

function randFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function PDBuddy() {
  // initial content
  const initial = useMemo(
    () => ({
      motivation: randFrom(MOTIVATIONS),
      fact: randFrom(PD_FUN_FACTS),
      reminder: randFrom(REMINDERS),
      challenge: randFrom(CHALLENGES),
      g1: randFrom(GAMIFICATION),
      g2: randFrom(GAMIFICATION),
      g3: randFrom(GAMIFICATION),
      g4: randFrom(GAMIFICATION),
    }),
    []
  );

  const [content, setContent] = useState(initial);

  const regenerate = () => {
    setContent({
      motivation: randFrom(MOTIVATIONS),
      fact: randFrom(PD_FUN_FACTS),
      reminder: randFrom(REMINDERS),
      challenge: randFrom(CHALLENGES),
      g1: randFrom(GAMIFICATION),
      g2: randFrom(GAMIFICATION),
      g3: randFrom(GAMIFICATION),
      g4: randFrom(GAMIFICATION),
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top row: Keep Going! | PD Fun Fact */}
        <View style={styles.row}>
          <View style={[styles.card, styles.cardHalf]}>
            <Text style={styles.cardTitle}>Keep Going!</Text>
            <Text style={styles.cardBody}>{content.motivation}</Text>
          </View>

          <View style={[styles.card, styles.cardHalf]}>
            <Text style={styles.cardTitle}>PD Fun Fact</Text>
            <Text style={styles.cardBody}>{content.fact}</Text>
          </View>
        </View>

        {/* Reminders (blue) */}
        <View style={[styles.cardFull, styles.cardBlue]}>
          <Text style={[styles.cardTitleDarkBg]}>Reminders</Text>
          <Text style={styles.cardBodyDark}>{content.reminder}</Text>
        </View>

        {/* Mini Challenge (teal) */}
        <View style={[styles.cardFull, styles.cardTeal]}>
          <Text style={[styles.cardTitleDarkBg]}>Mini Challenge for Today</Text>
          <Text style={styles.cardBodyDark}>{content.challenge}</Text>
        </View>

        {/* Gamification section */}
        {/* <Text style={styles.sectionTitle}> Engagement</Text> */}

        {/* 2x2 grid */}
        {/* <View style={styles.row}>
          <View style={[styles.card, styles.cardHalf]}>
            <Text style={styles.cardBody}>{content.g1}</Text>
          </View>
          <View style={[styles.card, styles.cardHalf]}>
            <Text style={styles.cardBody}>{content.g2}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.card, styles.cardHalf]}>
            <Text style={styles.cardBody}>{content.g3}</Text>
          </View>
          <View style={[styles.card, styles.cardHalf]}>
            <Text style={styles.cardBody}>{content.g4}</Text>
          </View>
        </View> */}
        {/* Generate New button */}
        <View style={styles.center}>
          <TouchableOpacity style={styles.btnOutline} onPress={regenerate}>
            <Text style={styles.btnOutlineText}>Generate New</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---- Styles tuned to match your screenshot ---- */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#EEF2F7", // light grey background like the template
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12, // RN 0.71+ supports gap; if not, space-between + widths handles it
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHalf: {
    width: "48%",
    minHeight: 110,
  },
  cardFull: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    minHeight: 110,
  },
  cardBlue: {
    backgroundColor: Colors.PRIMARY,
  },
  cardTeal: {
    backgroundColor: Colors.GREEN,
  },
  cardTitle: {
    fontSize: 15,
    color: "#2C3E50",
    marginBottom: 8,
    fontFamily: "poppins-bold",
  },
  cardBody: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: "poppins-med",
    color: "#34495E",
  },
  cardTitleDarkBg: {
    fontSize: 13,
    fontFamily: "poppins-bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  cardBodyDark: {
    fontSize: 13,
    fontFamily: "poppins-med",
    lineHeight: 20,
    color: "#F7FAFC",
  },
  center: {
    alignItems: "center",
    marginVertical: 8,
  },
  btnOutline: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#2C4A8A",
    backgroundColor: "#FFFFFF",
  },
  btnOutlineText: {
    color: "#2C4A8A",
    fontSize: 14,
    fontFamily: "poppins-med",
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 14,
    fontFamily: "poppins-bold",
    color: "#2C3E50",
  },
});
