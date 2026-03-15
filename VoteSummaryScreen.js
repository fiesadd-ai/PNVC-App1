import { Ionicons } from "@expo/vector-icons";
import { onValue, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { PieChart } from "react-native-chart-kit";
import { realtimeDb } from "../firebase";

const { width } = Dimensions.get("window");

export default function VoteSummaryScreen({ navigation, route }) {
  const [pollData, setPollData] = useState(null);
  const [voteResults, setVoteResults] = useState({});
  const [loading, setLoading] = useState(true);

  const pollId = route?.params?.pollId;

  useEffect(() => {
    if (!pollId) {
      setLoading(false);
      return;
    }

    const db = realtimeDb;

    // Fetch poll details
    const pollRef = ref(db, `votes/${pollId}`);
    const unsubPoll = onValue(pollRef, (snapshot) => {
      const data = snapshot.val();
      setPollData(data);
    });

    // Fetch all user votes for this poll
    const userVotesRef = ref(db, "userVotes");
    const unsubUserVotes = onValue(userVotesRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setVoteResults({});
        setLoading(false);
        return;
      }

      const results = {};
      let totalVotes = 0;

      // Iterate through all users
      Object.keys(data).forEach((userEmail) => {
        const userVotes = data[userEmail];

        // Skip the totalVotes field
        if (userEmail === "totalVotes") return;

        // Check if this user voted on this specific poll
        if (userVotes[pollId]) {
          const voteData = userVotes[pollId];
          const choice = voteData.choice;

          // Count votes for each option
          if (results[choice]) {
            results[choice].count += 1;
            results[choice].percentage =
              (results[choice].count / (totalVotes + 1)) * 100;
          } else {
            results[choice] = {
              count: 1,
              percentage: totalVotes > 0 ? 100 / (totalVotes + 1) : 100,
            };
          }
          totalVotes++;
        }
      });

      // Recalculate percentages based on total
      Object.keys(results).forEach((key) => {
        results[key].percentage =
          totalVotes > 0 ? (results[key].count / totalVotes) * 100 : 0;
      });

      setVoteResults(results);
      setLoading(false);
    });

    return () => {
      unsubPoll();
      unsubUserVotes();
    };
  }, [pollId]);

  const getChartData = () => {
    const colors = [
      "#2C6BED",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#EC4899",
    ];
    return Object.keys(voteResults).map((option, index) => ({
      name: option,
      population: voteResults[option].count,
      color: colors[index % colors.length],
      legendFontColor: "#1E293B",
      legendFontSize: 12,
    }));
  };

  const renderOptionResult = (option, result, index) => {
    const colors = [
      "#2C6BED",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#EC4899",
    ];
    const color = colors[index % colors.length];

    return (
      <View key={option} style={styles.optionResult}>
        <View style={styles.optionHeader}>
          <View style={[styles.colorIndicator, { backgroundColor: color }]} />
          <Text style={styles.optionText}>{option}</Text>
          <Text style={styles.optionCount}>{result.count} votes</Text>
        </View>
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${result.percentage}%`, backgroundColor: color },
            ]}
          />
          <Text style={styles.percentageText}>
            {result.percentage.toFixed(1)}%
          </Text>
        </View>
      </View>
    );
  };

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

  const totalVotes = Object.values(voteResults).reduce(
    (sum, result) => sum + result.count,
    0,
  );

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
          <Text style={styles.headerTitle}>Vote Summary</Text>
          <Text style={styles.headerSub}>
            {pollData?.title || "ไม่พบชื่อโพล"}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{totalVotes}</Text>
              <Text style={styles.summaryLabel}>Total Votes</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>
                {Object.keys(voteResults).length}
              </Text>
              <Text style={styles.summaryLabel}>Options</Text>
            </View>
          </View>
        </View>

        {/* Pie Chart */}
        {Object.keys(voteResults).length > 0 && (
          <View style={styles.chartContainer}>
            <Text style={styles.sectionTitle}>Vote Distribution</Text>
            <PieChart
              data={getChartData()}
              width={width - 40}
              height={220}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              center={[width / 2 - 20, 10]}
              absolute
            />
          </View>
        )}

        {/* Detailed Results */}
        <View style={styles.resultsContainer}>
          <Text style={styles.sectionTitle}>Detailed Results</Text>

          {Object.keys(voteResults).length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="bar-chart-outline" size={64} color="#D1D9E6" />
              <Text style={styles.emptyText}>ยังไม่มีผู้โหวต</Text>
            </View>
          ) : (
            Object.entries(voteResults).map(([option, result], index) =>
              renderOptionResult(option, result, index),
            )
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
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
  header: {
    backgroundColor: "#2C6BED",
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
  chartContainer: {
    backgroundColor: "#FFF",
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 15,
  },
  resultsContainer: {
    margin: 20,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  optionResult: {
    marginBottom: 20,
  },
  optionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
  },
  optionCount: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  progressBarContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginRight: 10,
    minWidth: 10,
  },
  percentageText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
    marginTop: 15,
  },
});
