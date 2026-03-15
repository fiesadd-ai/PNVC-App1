import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { onValue, ref } from "firebase/database";
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useUserAuth } from "../context/UserAuthContext";
import { db, realtimeDb } from "../firebase";

const { width } = Dimensions.get("window");

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVotes: 0,
    totalPolls: 0,
    activeUsers: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentPolls, setRecentPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logOut } = useUserAuth();
  const navigation = useNavigation();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch users from Firestore
      let usersList = [];
      try {
        const usersRef = collection(db, "users");
        const usersSnapshot = await getDocs(usersRef);
        usersList = usersSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
      } catch (permissionError) {
        console.warn(
          "Permission error fetching users (likely hardcoded admin):",
          permissionError,
        );
        // Fallback for hardcoded admin who doesn't have Firestore permissions
        usersList = [
          {
            id: "admin",
            username: "Admin",
            email: "admin@gmail.com",
            role: "admin",
            createdAt: new Date().toISOString(),
          },
        ];
      }

      // Fetch polls from Realtime Database
      const pollsRef = ref(realtimeDb, "votes");

      onValue(
        pollsRef,
        (snapshot) => {
          const pollsData = snapshot.val() || {};
          const pollsList = Object.keys(pollsData).map((key) => ({
            id: key,
            ...pollsData[key],
          }));

          // Calculate stats
          const totalVotes = Object.values(pollsData).reduce(
            (sum, poll) => sum + (poll.votesCount || 0),
            0,
          );

          setStats({
            totalUsers: usersList.length,
            totalVotes: totalVotes,
            totalPolls: pollsList.length,
            activeUsers: usersList.filter(
              (u) =>
                u.createdAt &&
                new Date(u.createdAt) >
                  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            ).length,
          });

          // Get recent users (last 5)
          const sortedUsers = usersList
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
          setRecentUsers(sortedUsers);

          // Get recent polls (last 5)
          const sortedPolls = pollsList
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
            .slice(0, 5);
          setRecentPolls(sortedPolls);

          setLoading(false);
        },
        (error) => {
          console.warn("Permission error fetching polls:", error);
          setLoading(false);
        },
      );
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logOut();
    navigation.navigate("Login");
  };

  const StatCard = ({ icon, title, value, color, onPress }) => (
    <TouchableOpacity style={styles.statCard} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="#FFF" />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );

  const UserItem = ({ user }) => (
    <View style={styles.userItem}>
      <View style={styles.userAvatar}>
        <Text style={styles.avatarText}>
          {user.username ? user.username.charAt(0).toUpperCase() : "U"}
        </Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{user.username || "Unknown"}</Text>
        <Text style={styles.userEmail}>{user?.email || "No email"}</Text>
        <Text style={styles.userRole}>{user.role || "user"}</Text>
      </View>
      <View style={styles.userDate}>
        <Text style={styles.dateText}>
          {user.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "N/A"}
        </Text>
      </View>
    </View>
  );

  const PollItem = ({ poll }) => (
    <TouchableOpacity
      style={styles.pollItem}
      onPress={() =>
        navigation.navigate("AdminVoteResults", { pollId: poll.id })
      }
    >
      <View style={styles.pollInfo}>
        <Text style={styles.pollTitle}>{poll.title}</Text>
        <Text style={styles.pollDate}>{poll.date || "No date"}</Text>
      </View>
      <View style={styles.pollStats}>
        <Text style={styles.pollVotes}>{poll.votesCount || 0} votes</Text>
        <Ionicons name="chevron-forward" size={20} color="#64748B" />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2C6BED" />
          <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>ยินดีต้อนรับ</Text>
          <Text style={styles.userName}>{user?.username || "Admin"}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Stats Grid */}
        <View style={styles.statsContainer}>
          <StatCard
            icon="people-outline"
            title="ผู้ใช้ทั้งหมด"
            value={stats.totalUsers}
            color="#2C6BED"
            onPress={() => navigation.navigate("LoginReport")}
          />
          <StatCard
            icon="bar-chart-outline"
            title="โหวตทั้งหมด"
            value={stats.totalVotes}
            color="#10B981"
            onPress={() => navigation.navigate("Vote")}
          />
          <StatCard
            icon="list-outline"
            title="โพลทั้งหมด"
            value={stats.totalPolls}
            color="#F59E0B"
            onPress={() => navigation.navigate("Vote")}
          />
          <StatCard
            icon="person-outline"
            title="ผู้ใช้ที่ใช้งาน"
            value={stats.activeUsers}
            color="#EF4444"
            onPress={() => navigation.navigate("LoginReport")}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>การดำเนินการด่วน</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("CreateVote")}
            >
              <Ionicons name="add-circle-outline" size={24} color="#2C6BED" />
              <Text style={styles.actionText}>สร้างโพลใหม่</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("LoginReport")}
            >
              <Ionicons name="people-outline" size={24} color="#2C6BED" />
              <Text style={styles.actionText}>จัดการผู้ใช้</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("Vote")}
            >
              <Ionicons name="bar-chart-outline" size={24} color="#2C6BED" />
              <Text style={styles.actionText}>ดูโหวตทั้งหมด</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("Settings")}
            >
              <Ionicons name="settings-outline" size={24} color="#2C6BED" />
              <Text style={styles.actionText}>ตั้งค่า</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Users */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>ผู้ใช้ล่าสุด</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("LoginReport")}
            >
              <Text style={styles.seeAll}>ดูทั้งหมด</Text>
            </TouchableOpacity>
          </View>
          {recentUsers.length > 0 ? (
            recentUsers.map((user) => <UserItem key={user.id} user={user} />)
          ) : (
            <Text style={styles.emptyText}>ไม่มีผู้ใช้ล่าสุด</Text>
          )}
        </View>

        {/* Recent Polls */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>โพลล่าสุด</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Vote")}>
              <Text style={styles.seeAll}>ดูทั้งหมด</Text>
            </TouchableOpacity>
          </View>
          {recentPolls.length > 0 ? (
            recentPolls.map((poll) => <PollItem key={poll.id} poll={poll} />)
          ) : (
            <Text style={styles.emptyText}>ไม่มีโพลล่าสุด</Text>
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
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcomeText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
  },
  userName: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    minWidth: width / 2 - 25,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  sectionContainer: {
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
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },
  seeAll: {
    color: "#2C6BED",
    fontSize: 14,
    fontWeight: "500",
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 15,
  },
  actionButton: {
    flex: 1,
    minWidth: width / 2 - 45,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  actionText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 8,
    textAlign: "center",
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2C6BED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
  },
  userEmail: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  userRole: {
    fontSize: 11,
    color: "#10B981",
    marginTop: 2,
    fontWeight: "500",
  },
  userDate: {
    alignItems: "flex-end",
  },
  dateText: {
    fontSize: 11,
    color: "#94A3B8",
  },
  pollItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  pollInfo: {
    flex: 1,
  },
  pollTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
  },
  pollDate: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  pollStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  pollVotes: {
    fontSize: 12,
    color: "#64748B",
    marginRight: 8,
  },
  emptyText: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 14,
    paddingVertical: 20,
  },
});
