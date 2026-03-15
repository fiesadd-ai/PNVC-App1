import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { 
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform
} from "react-native";

export default function GameCenterScreen({ navigation }) {
  const games = [
    { id: 1, name: "Math Quiz", icon: "calculator", color: "#F0F9FF", iconColor: "#0EA5E9", route: "MathQuiz" },
    { id: 2, name: "Memory Match", icon: "apps", color: "#FEF2F2", iconColor: "#EF4444", route: "MemoryMatch" },
    { id: 3, name: "Tap Target", icon: "flash", color: "#FFFBEB", iconColor: "#F59E0B", route: "TapTarget" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Game Center</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.promoCard}>
           <Text style={styles.promoTitle}>เล่นเกมรับแต้ม!</Text>
           <Text style={styles.promoSub}>สะสมแต้มเพื่อนำไปแลกของรางวัลสุดพิเศษ</Text>
           <TouchableOpacity style={styles.playNowBtn}>
              <Text style={styles.playNowText}>เล่นเลย</Text>
           </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          {games.map(game => (
            <TouchableOpacity 
                key={game.id} 
                style={styles.gameCard}
                onPress={() => navigation.navigate(game.route)}
            >
              <View style={[styles.iconBox, { backgroundColor: game.color }]}>
                <Ionicons name={game.icon} size={32} color={game.iconColor} />
              </View>
              <Text style={styles.gameName}>{game.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#FFF",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  scrollContent: { padding: 25 },
  promoCard: {
    backgroundColor: "#2C6BED",
    borderRadius: 24,
    padding: 25,
    marginBottom: 30,
    elevation: 4,
    shadowColor: "#2C6BED",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  promoTitle: { fontSize: 24, fontWeight: "bold", color: "#FFF", marginBottom: 8 },
  promoSub: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 20 },
  playNowBtn: {
    backgroundColor: "#FFF",
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  playNowText: { color: "#2C6BED", fontWeight: "bold" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gameCard: {
    width: "47%",
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 10,
  },
  iconBox: { width: 64, height: 64, borderRadius: 16, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  gameName: { fontSize: 15, fontWeight: "bold", color: "#1E293B" },
});
