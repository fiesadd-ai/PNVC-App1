import { Ionicons } from "@expo/vector-icons";
import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import {
    Dimensions,
    FlatList,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useUserAuth } from "../context/UserAuthContext";
import { realtimeDb } from "../firebase";

const { width } = Dimensions.get("window");

export default function VoteScreen({ navigation }) {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin } = useUserAuth();

  const db = realtimeDb;
  const votesRef = ref(db, "votes");

  useEffect(() => {
    const unsub = onValue(votesRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        // Seed data if empty
        const initialVotes = {
          v1: {
            title: "Study Trip 2026",
            date: "10-25 Mar 2026",
            type: "binary",
            votesCount: 0,
            createdAt: Date.now(),
            image:
              "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=800",
            description:
              "ขอเชิญนักศึกษาร่วมโหวตความประสงค์ในการเข้าร่วมทัศนศึกษาดูงานต่างประเทศในปี 2569",
          },
          v2: {
            title: "Canteen Improvement",
            date: "01-15 Apr 2026",
            type: "multichoice",
            options: ["Food Quality", "Cleanliness", "Price", "Service Speed"],
            votesCount: 0,
            createdAt: Date.now() - 1000,
            image:
              "https://images.unsplash.com/photo-1567529684892-0f196309e291?w=800",
            description: "คุณคิดว่าโรงอาหารควรปรับปรุงด้านใดมากที่สุด?",
          },
          v3: {
            title: "New Uniform Design",
            date: "20 Apr - 05 May 2026",
            type: "multichoice",
            options: [
              "Style A (Classic)",
              "Style B (Modern)",
              "Style C (Sporty)",
            ],
            votesCount: 0,
            createdAt: Date.now() - 2000,
            image:
              "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800",
            description: "ร่วมเลือกแบบชุดนักศึกษาใหม่สำหรับปีการศึกษาหน้า",
          },
          v4: {
            title: "Tech Workshop 2026",
            date: "12 May 2026",
            type: "multichoice",
            options: ["AI/ML", "Web Dev", "Mobile App", "Cyber Security"],
            votesCount: 0,
            createdAt: Date.now() - 3000,
            image:
              "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800",
            description: "หัวข้อสัมมนาเทคโนโลยีที่คุณสนใจอยากให้จัดมากที่สุด",
          },
          v5: {
            title: "Sport Day Theme",
            date: "June 2026",
            type: "multichoice",
            options: ["Blue Ocean", "Red Fire", "Green Nature", "Yellow Sun"],
            votesCount: 0,
            createdAt: Date.now() - 4000,
            image:
              "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
            description: "โหวตธีมงานกีฬาสีประจำปีนี้",
          },
          v6: {
            title: "Library 24/7 Policy",
            date: "Permanent",
            type: "binary",
            votesCount: 0,
            createdAt: Date.now() - 5000,
            image:
              "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800",
            description:
              "คุณเห็นด้วยหรือไม่กับการเปิดห้องสมุดตลอด 24 ชั่วโมงในช่วงสอบ?",
          },
          v7: {
            title: "Volunteer Event",
            date: "July 2026",
            type: "binary",
            votesCount: 0,
            createdAt: Date.now() - 6000,
            image:
              "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800",
            description: "ร่วมโหวตการเข้าร่วมกิจกรรมจิตอาสาพัฒนาชุมชน",
          },
        };
        const { set } = require("firebase/database");
        set(votesRef, initialVotes);
      }
      const votesData = data || {};
      const list = Object.keys(votesData).map((key) => ({
        id: key,
        ...votesData[key],
      }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setVotes(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => navigation.navigate("VoteDetail", { id: item.id })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardMain}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={14} color="#6B7A99" />
            <Text style={styles.cardDate}>
              {item.date || "ไม่ระบุระยะเวลา"}
            </Text>
          </View>
        </View>

        {/* Small Circular Buttons - Top Right */}
        <View style={styles.circularButtonsContainer}>
          {/* Blue Circle - Public Access */}
          <TouchableOpacity
            style={styles.blueCircleButton}
            onPress={() =>
              navigation.navigate("VoteSummary", { pollId: item.id })
            }
          >
            <Ionicons name="bar-chart-outline" size={16} color="#FFF" />
          </TouchableOpacity>

          {/* Red Circle - Admin Only */}
          {isAdmin() && (
            <TouchableOpacity
              style={styles.redCircleButton}
              onPress={() =>
                navigation.navigate("AdminVoteResults", { pollId: item.id })
              }
            >
              <Ionicons name="list-outline" size={16} color="#FFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.voteBadge}>
          <Ionicons name="stats-chart" size={16} color="#2C6BED" />
          <Text style={styles.voteCountText}>{item.votesCount || 0}</Text>
        </View>
      </View>

      <View style={styles.voteSummaryBox}>
        <Text style={styles.voteSummaryLabel}>นี่คือ ผลโหวตทั้งหมด</Text>
        <Text style={styles.voteSummaryCount}>
          Votes Count: {item.votesCount || 0}
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.joinText}>เข้าร่วมโหวต</Text>
        <Ionicons name="arrow-forward-circle" size={24} color="#2C6BED" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={votes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          /* Move Backdrop and Large Title here so it scrolls */
          <View style={styles.headerBackdrop}>
            <View style={styles.gradientCircle1} />
            <View style={styles.gradientCircle2} />
            <View style={styles.headerTop}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.headerBtn}
              >
                <Ionicons name="arrow-back" size={24} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate("CreateVote")}
                style={styles.headerBtn}
              >
                <Ionicons name="create-outline" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.headerContent}>
              <Text style={styles.headerSubtitle}>Public Opinion</Text>
              <Text style={styles.largeHeaderTitle}>Voting Center</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="document-text-outline"
                size={64}
                color="#D1D9E6"
              />
              <Text style={styles.emptyText}>ไม่มีรายการโหวตในขณะนี้</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  headerBackdrop: {
    height: 180,
    backgroundColor: "#0F172A",
    justifyContent: "flex-end",
    paddingBottom: 25,
    paddingHorizontal: 20,
    overflow: "hidden",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerTop: {
    position: "absolute",
    top: 50,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 20,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    zIndex: 10,
  },
  largeHeaderTitle: {
    color: "#FFF",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 5,
  },
  gradientCircle1: {
    position: "absolute",
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(44, 107, 237, 0.2)",
  },
  gradientCircle2: {
    position: "absolute",
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(99, 102, 241, 0.15)",
  },
  headerSubtitle: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  listContent: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  cardMain: {
    flex: 1,
    marginRight: 15,
  },
  circularButtonsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  blueCircleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2C6BED",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#2C6BED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  redCircleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
    lineHeight: 24,
    marginBottom: 8,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardDate: {
    fontSize: 13,
    color: "#64748B",
    marginLeft: 6,
  },
  voteBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#F0F7FF",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 50,
  },
  voteCountText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2C6BED",
    marginTop: 2,
  },
  voteSummaryBox: {
    backgroundColor: "#F0F7FF",
    borderWidth: 2,
    borderColor: "#2C6BED",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    alignItems: "center",
  },
  voteSummaryLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2C6BED",
    marginBottom: 4,
  },
  voteSummaryCount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  joinText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  adminButton: {
    backgroundColor: "#10B981",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginTop: 12,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  adminButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
    marginTop: 15,
    fontWeight: "500",
  },
  userVoteCountHeader: {
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  userVoteCountText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
