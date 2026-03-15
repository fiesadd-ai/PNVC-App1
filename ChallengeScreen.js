import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { 
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform
} from "react-native";

export default function ChallengeScreen({ navigation }) {
  const leaderboard = [
    {
      id: 1,
      name: "Somsak P.",
      points: 200,
      rank: 1,
      avatar: "https://i.pravatar.cc/150?u=1",
    },
    {
      id: 2,
      name: "Wichai K.",
      points: 195,
      rank: 2,
      avatar: "https://i.pravatar.cc/150?u=2",
    },
    {
      id: 3,
      name: "Ananda S.",
      points: 180,
      rank: 3,
      avatar: "https://i.pravatar.cc/150?u=3",
    },
    {
      id: 4,
      name: "Prasert L.",
      points: 175,
      rank: 4,
      avatar: "https://i.pravatar.cc/150?u=4",
    },
    {
      id: 5,
      name: "Malee R.",
      points: 170,
      rank: 5,
      avatar: "https://i.pravatar.cc/150?u=5",
    },
    {
      id: 6,
      name: "Tanachai T.",
      points: 165,
      rank: 6,
      avatar: "https://i.pravatar.cc/150?u=6",
    },
  ];

  const renderRankIcon = (rank) => {
    if (rank === 1) return <Ionicons name="trophy" size={24} color="#F59E0B" />;
    if (rank === 2) return <Ionicons name="trophy" size={24} color="#94A3B8" />;
    if (rank === 3) return <Ionicons name="trophy" size={24} color="#B45309" />;
    return <Text style={styles.rankNum}>{rank}</Text>;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ตารางอันดับ</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top 1 Highlight */}
        <View style={styles.topThreeContainer}>
          <View style={styles.topThreeItem}>
            <View
              style={[
                styles.avatarFrame,
                { borderColor: "#94A3B8", marginTop: 30 },
              ]}
            >
              <Image
                source={{ uri: leaderboard[1].avatar }}
                style={styles.avatarImg}
              />
              <View style={[styles.rankBadge, { backgroundColor: "#94A3B8" }]}>
                <Text style={styles.rankBadgeText}>2</Text>
              </View>
            </View>
            <Text style={styles.topName}>
              {leaderboard[1].name.split(" ")[0]}
            </Text>
            <Text style={styles.topPoints}>{leaderboard[1].points} pt</Text>
          </View>

          <View style={styles.topThreeItem}>
            <View
              style={[
                styles.avatarFrame,
                { borderColor: "#F59E0B", width: 90, height: 90 },
              ]}
            >
              <Image
                source={{ uri: leaderboard[0].avatar }}
                style={styles.avatarImg}
              />
              <View
                style={[
                  styles.rankBadge,
                  { backgroundColor: "#F59E0B", scaleX: 1.2, scaleY: 1.2 },
                ]}
              >
                <Text style={styles.rankBadgeText}>1</Text>
              </View>
            </View>
            <Text style={[styles.topName, { fontSize: 16 }]}>
              {leaderboard[0].name.split(" ")[0]}
            </Text>
            <Text style={[styles.topPoints, { color: "#F59E0B" }]}>
              {leaderboard[0].points} pt
            </Text>
          </View>

          <View style={styles.topThreeItem}>
            <View
              style={[
                styles.avatarFrame,
                { borderColor: "#B45309", marginTop: 30 },
              ]}
            >
              <Image
                source={{ uri: leaderboard[2].avatar }}
                style={styles.avatarImg}
              />
              <View style={[styles.rankBadge, { backgroundColor: "#B45309" }]}>
                <Text style={styles.rankBadgeText}>3</Text>
              </View>
            </View>
            <Text style={styles.topName}>
              {leaderboard[2].name.split(" ")[0]}
            </Text>
            <Text style={styles.topPoints}>{leaderboard[2].points} pt</Text>
          </View>
        </View>

        <View style={styles.listContainer}>
          {leaderboard.map((user) => (
            <View key={user.id} style={styles.rankItem}>
              <View style={styles.rankIconBox}>
                {renderRankIcon(user.rank)}
              </View>
              <Image source={{ uri: user.avatar }} style={styles.itemAvatar} />
              <Text style={styles.itemName}>{user.name}</Text>
              <Text style={styles.itemPoints}>
                {user.points} <Text style={{ fontSize: 10 }}>pt</Text>
              </Text>
            </View>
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
    justifyContent: "space-between",
    paddingHorizontal: 25,
    paddingVertical: 20,
    backgroundColor: "#FFF",
    alignItems: "center",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#1E293B" },
  scrollContent: { paddingBottom: 100 },
  topThreeContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingVertical: 30,
    backgroundColor: "#FFF",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    marginBottom: 30,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
  },
  topThreeItem: { alignItems: "center", marginHorizontal: 15 },
  avatarFrame: {
    width: 70,
    height: 70,
    borderRadius: 45,
    borderWidth: 4,
    padding: 3,
    marginBottom: 10,
    position: "relative",
  },
  avatarImg: { width: "100%", height: "100%", borderRadius: 45 },
  rankBadge: {
    position: "absolute",
    bottom: -5,
    alignSelf: "center",
    paddingHorizontal: 8,
    borderRadius: 10,
    zIndex: 1,
  },
  rankBadgeText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },
  topName: { fontSize: 14, fontWeight: "bold", color: "#1E293B" },
  topPoints: { fontSize: 12, color: "#64748B", marginTop: 2 },
  listContainer: { paddingHorizontal: 20 },
  rankItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 20,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 10,
  },
  rankIconBox: { width: 35, alignItems: "center" },
  rankNum: { fontSize: 16, color: "#94A3B8", fontWeight: "bold" },
  itemAvatar: { width: 40, height: 40, borderRadius: 20, marginHorizontal: 15 },
  itemName: { flex: 1, fontSize: 15, fontWeight: "600", color: "#334155" },
  itemPoints: { fontSize: 16, fontWeight: "bold", color: "#2C6BED" },
});
