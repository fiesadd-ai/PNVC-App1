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

export default function AdminVoteResultsScreen({ navigation, route }) {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pollDetails, setPollDetails] = useState(null);
  const { user, isAdmin } = useUserAuth();
  const pollId = route?.params?.pollId;

  useEffect(() => {
    if (!pollId) {
      setLoading(false);
      return;
    }

    // Check if user is admin
    if (!isAdmin()) {
      navigation.goBack();
      return;
    }

    // Fetch poll details
    const db = realtimeDb;
    const pollRef = ref(db, `votes/${pollId}`);

    const unsubPoll = onValue(pollRef, (snapshot) => {
      setPollDetails(snapshot.val());
    });

    // Fetch all user votes for this specific poll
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

        // Check if this user voted on this specific poll
        if (userVotes[pollId]) {
          const voteData = userVotes[pollId];
          allVotes.push({
            userId: userEmail.replace(/_/g, "."), // Restore email format
            userName: getUserName(userEmail.replace(/_/g, ".")),
            selectedOption: voteData.choice,
            timestamp: voteData.timestamp,
            pollId: pollId,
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
      unsubPoll();
      unsubUserVotes();
    };
  }, [pollId, navigation]);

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
    <View style={styles.voteRow}>
      <View style={styles.voteCell}>
        <Text style={styles.userName}>{item.userName}</Text>
        <Text style={styles.userEmail}>{item.userId}</Text>
      </View>
      <View style={styles.voteCell}>
        <Text style={styles.selectedOption}>{item.selectedOption}</Text>
      </View>
      <View style={styles.voteCell}>
        <Text style={styles.timeVoted}>{formatTimestamp(item.timestamp)}</Text>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.tableHeader}>
      <View style={styles.headerCell}>
        <Text style={styles.headerText}>User Name</Text>
      </View>
      <View style={styles.headerCell}>
        <Text style={styles.headerText}>Selected Option</Text>
      </View>
      <View style={styles.headerCell}>
        <Text style={styles.headerText}>Time Voted</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EF4444" />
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
          <Text style={styles.headerTitle}>Admin Vote Results</Text>
          <Text style={styles.headerSub}>
            {pollDetails?.title || "ไม่พบชื่อโพล"}
          </Text>
        </View>
      </View>

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{votes.length}</Text>
            <Text style={styles.summaryLabel}>Total Voters</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {pollDetails?.votesCount || 0}
            </Text>
            <Text style={styles.summaryLabel}>Total Votes</Text>
          </View>
        </View>
      </View>

      {/* Results Table */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Detailed Voting Results</Text>

        {votes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#D1D9E6" />
            <Text style={styles.emptyText}>ยังไม่มีผู้โหวต</Text>
          </View>
        ) : (
          <View style={styles.tableContainer}>
            {renderHeader()}
            <FlatList
              data={votes}
              keyExtractor={(item, index) => `${item.userId}-${index}`}
              renderItem={renderVoteItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          </View>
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
    backgroundColor: "#EF4444",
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
    backgroundColor: "#EF4444",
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
    color: "#EF4444",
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
  tableContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  headerCell: {
    flex: 1,
    padding: 15,
    alignItems: "center",
  },
  headerText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#64748B",
  },
  listContent: {
    paddingBottom: 10,
  },
  voteRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  voteCell: {
    flex: 1,
    padding: 15,
    justifyContent: "center",
  },
  userName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
  },
  userEmail: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  selectedOption: {
    fontSize: 14,
    fontWeight: "600",
    color: "#EF4444",
    textAlign: "center",
  },
  timeVoted: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
  },
});
