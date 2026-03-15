import { Ionicons } from "@expo/vector-icons";
import { onValue, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Platform,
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

export default function ViewAllVotesScreen({ navigation, route }) {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voteDetails, setVoteDetails] = useState(null);
  const { user, isAdmin } = useUserAuth();
  const voteId = route?.params?.voteId;

  useEffect(() => {
    if (!voteId) {
      setLoading(false);
      return;
    }

    // Check if user is admin
    if (!isAdmin()) {
      navigation.goBack();
      return;
    }

    // Fetch vote details
    const db = realtimeDb;
    const voteRef = ref(db, `votes/${voteId}`);

    const unsubVote = onValue(voteRef, (snapshot) => {
      setVoteDetails(snapshot.val());
    });

    // Fetch all user votes for this specific vote
    const userVotesRef = ref(db, "userVotes");
    const unsubUserVotes = onValue(userVotesRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setVotes([]);
        setLoading(false);
        return;
      }

      const allVotes = [];

      // Iterate through all users
      Object.keys(data).forEach((userEmail) => {
        const userVotes = data[userEmail];

        // Skip the totalVotes field
        if (userEmail === "totalVotes") return;

        // Check if this user voted on this specific vote
        if (userVotes[voteId]) {
          const voteData = userVotes[voteId];
          allVotes.push({
            userEmail: userEmail.replace(/_/g, "."), // Restore email format
            choice: voteData.choice,
            timestamp: voteData.timestamp,
            title: voteData.title,
          });
        }
      });

      // Sort by timestamp (most recent first)
      allVotes.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setVotes(allVotes);
      setLoading(false);
    });

    return () => {
      unsubVote();
      unsubUserVotes();
    };
  }, [voteId, navigation]);


  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "ไม่ระบุเวลา";

    // Handle server timestamp format
    if (typeof timestamp === "object" && timestamp.seconds) {
      const date = new Date(timestamp.seconds * 1000);
      return date.toLocaleString("th-TH", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    // Handle regular timestamp
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "ไม่ระบุเวลา";

    return date.toLocaleString("th-TH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getUserName = (email) => {
    // Extract name from email or use email as fallback
    const namePart = email.split("@")[0];
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
  };

  const renderVoteItem = ({ item, index }) => (
    <View style={styles.voteItem}>
      <View style={styles.voteItemHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getUserName(item.userEmail).charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{getUserName(item.userEmail)}</Text>
            <Text style={styles.userEmail}>{item.userEmail}</Text>
          </View>
        </View>
        <View style={styles.timestampContainer}>
          <Text style={styles.timestamp}>
            {formatTimestamp(item.timestamp)}
          </Text>
        </View>
      </View>

      <View style={styles.choiceContainer}>
        <Text style={styles.choiceLabel}>เลือก:</Text>
        <View style={styles.choiceBadge}>
          <Text style={styles.choiceText}>{item.choice}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2C6BED" />
          <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin()) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.errorContainer}>
          <Ionicons name="lock-closed" size={64} color="#EF4444" />
          <Text style={styles.errorTitle}>ไม่มีสิทธิ์เข้าถึง</Text>
          <Text style={styles.errorSub}>คุณไม่มีสิทธิ์ดูผลโหวตแบบละเอียด</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>กลับ</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>ผลโหวตแบบละเอียด</Text>
          <Text style={styles.headerSub}>
            {voteDetails?.title || "ไม่พบชื่อโหวต"}
          </Text>
        </View>
      </View>

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{votes.length}</Text>
            <Text style={styles.summaryLabel}>ผู้โหวตทั้งหมด</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {voteDetails?.votesCount || 0}
            </Text>
            <Text style={styles.summaryLabel}>จำนวนโหวต</Text>
          </View>
        </View>
      </View>

      {/* Votes List */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>รายชื่อผู้โหวต</Text>

        {votes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#D1D9E6" />
            <Text style={styles.emptyText}>ยังไม่มีผู้โหวต</Text>
          </View>
        ) : (
          <FlatList
            data={votes}
            keyExtractor={(item, index) => `${item.userEmail}-${index}`}
            renderItem={renderVoteItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: "#64748B",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    marginTop: 20,
  },
  errorSub: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: "#2C6BED",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  header: {
    backgroundColor: "#0F172A",
    paddingTop: Platform.OS === "ios" ? 50 : 30,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    flex: 1,
    marginLeft: 15,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  headerSub: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: "#FFF",
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#2C6BED",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 5,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 15,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
    marginTop: 15,
  },
  listContent: {
    paddingBottom: 20,
  },
  voteItem: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  voteItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2C6BED",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  userDetails: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
  },
  userEmail: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  timestampContainer: {
    alignItems: "flex-end",
  },
  timestamp: {
    fontSize: 12,
    color: "#94A3B8",
  },
  choiceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  choiceLabel: {
    fontSize: 14,
    color: "#64748B",
    marginRight: 10,
  },
  choiceBadge: {
    backgroundColor: "#F0F7FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#2C6BED",
  },
  choiceText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2C6BED",
  },
});
