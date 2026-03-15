import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useLoginTracking } from "../context/LoginTrackingContext";
import { useUserAuth } from "../context/UserAuthContext";

export default function LoginReportScreen({ navigation }) {
  const { user } = useUserAuth();
  const { recentLogins, onlineUsers, loading } = useLoginTracking();

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Just now";

    const now = Date.now();
    const time =
      typeof timestamp === "object"
        ? timestamp.toDate?.()?.getTime() || now
        : timestamp;
    const diff = now - time;

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    return `${Math.floor(diff / 86400000)} days ago`;
  };

  const getUniqueUserCount = () => {
    const uniqueUsers = new Set();
    recentLogins.forEach((login) => {
      if (login.email) {
        uniqueUsers.add(login.email);
      }
    });
    return uniqueUsers.size;
  };

  const getLoginStats = () => {
    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const todayTime = todayStart.getTime();

    const todayLogins = recentLogins.filter((login) => {
      const loginTime =
        typeof login.timestamp === "object"
          ? login.timestamp.toDate?.()?.getTime() || 0
          : login.timestamp;
      return loginTime >= todayTime;
    });

    return {
      totalUsers: getUniqueUserCount(),
      onlineNow: onlineUsers.length,
      todayLogins: todayLogins.length,
      totalLogins: recentLogins.length,
    };
  };

  const stats = getLoginStats();
  const [currentUserStatus, setCurrentUserStatus] = useState("Offline");

  useEffect(() => {
    if (user && (user?.email || user.uid === "admin-hardcoded")) {
      const isOnline = onlineUsers.some(
        (onlineUser) => onlineUser.email === user?.email,
      );
      setCurrentUserStatus(isOnline ? "Online" : "Offline");
    }
  }, [user?.email, onlineUsers]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>User Login Report</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading login data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>User Login Report</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#10B98120" }]}>
              <Ionicons name="people-outline" size={28} color="#10B981" />
            </View>
            <Text style={styles.statNumber}>{stats.totalUsers}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#3B82F620" }]}>
              <Ionicons name="wifi-outline" size={28} color="#3B82F6" />
            </View>
            <Text style={styles.statNumber}>{stats.onlineNow}</Text>
            <Text style={styles.statLabel}>Online Now</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#F59E0B20" }]}>
              <Ionicons name="time-outline" size={28} color="#F59E0B" />
            </View>
            <Text style={styles.statNumber}>{stats.todayLogins}</Text>
            <Text style={styles.statLabel}>Today's Logins</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#8B5CF620" }]}>
              <Ionicons name="list-outline" size={28} color="#8B5CF6" />
            </View>
            <Text style={styles.statNumber}>{stats.totalLogins}</Text>
            <Text style={styles.statLabel}>Total Activities</Text>
          </View>
        </View>

        {/* Online Users */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Online Users ({stats.onlineNow})
          </Text>
          {onlineUsers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="cloud-offline-outline"
                size={48}
                color="#9CA3AF"
              />
              <Text style={styles.emptyText}>No users currently online</Text>
            </View>
          ) : (
            <View style={styles.onlineUsersList}>
              {onlineUsers.map((onlineUser) => (
                <View key={onlineUser.id} style={styles.onlineUserItem}>
                  <View style={styles.onlineIndicator} />
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>
                      {onlineUser.displayName || "User"}
                    </Text>
                    <Text style={styles.userEmail}>{onlineUser.email}</Text>
                  </View>
                  <Text style={styles.onlineStatus}>Online</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Recent Login Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Login Activity</Text>
          {recentLogins.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="time-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>No recent login activity</Text>
            </View>
          ) : (
            <View style={styles.activityList}>
              {recentLogins.map((activity) => (
                <View key={activity.id} style={styles.activityItem}>
                  <View
                    style={[
                      styles.activityIcon,
                      {
                        backgroundColor:
                          activity.action === "login"
                            ? "#10B98120"
                            : "#EF444420",
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        activity.action === "login"
                          ? "log-in-outline"
                          : "log-out-outline"
                      }
                      size={20}
                      color={
                        activity.action === "login" ? "#10B981" : "#EF4444"
                      }
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityUser}>
                      {activity.displayName || "User"}
                    </Text>
                    <Text style={styles.activityEmail}>{activity.email}</Text>
                  </View>
                  <View style={styles.activityRight}>
                    <Text
                      style={[
                        styles.activityAction,
                        {
                          color:
                            activity.action === "login" ? "#10B981" : "#EF4444",
                        },
                      ]}
                    >
                      {activity.action === "login" ? "Logged In" : "Logged Out"}
                    </Text>
                    <Text style={styles.activityTime}>
                      {formatTimestamp(activity.timestamp)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Current User Status */}
        {user && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Login Status</Text>
            <View style={styles.userStatusCard}>
              <View style={styles.userStatusHeader}>
                <View style={styles.userAvatar}>
                  <Ionicons name="person-outline" size={32} color="#6B7280" />
                </View>
                <View style={styles.userStatusInfo}>
                  <Text style={styles.userStatusName}>
                    {user.displayName || "User"}
                  </Text>
                  <Text style={styles.userStatusEmail}>
                    {user?.email || "No email"}
                  </Text>
                </View>
              </View>
              <View style={styles.userStatusFooter}>
                <Text style={styles.userStatusText}>
                  Currently {currentUserStatus}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 40 : 20,
    paddingBottom: 16,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },
  onlineUsersList: {
    gap: 12,
  },
  onlineUserItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: "#6B7280",
  },
  onlineStatus: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "500",
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityUser: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  activityEmail: {
    fontSize: 14,
    color: "#6B7280",
  },
  activityRight: {
    alignItems: "flex-end",
  },
  activityAction: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: "#6B7280",
  },
  userStatusCard: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  userStatusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  userStatusInfo: {
    flex: 1,
  },
  userStatusName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 2,
  },
  userStatusEmail: {
    fontSize: 14,
    color: "#6B7280",
  },
  userStatusFooter: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 12,
  },
  userStatusText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
});
