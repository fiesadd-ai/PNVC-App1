import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useLoginTracking } from "../context/LoginTrackingContext";
import { useUserAuth } from "../context/UserAuthContext";

const UserActivityReport = ({ navigation }) => {
  const { user } = useUserAuth();
  const { recentLogins, onlineUsers, loading } = useLoginTracking();
  const [currentUserStatus, setCurrentUserStatus] = useState("Offline");
  const [totalLogins, setTotalLogins] = useState(0);

  useEffect(() => {
    if (user?.email) {
      const isOnline = onlineUsers.some(
        (onlineUser) => onlineUser.email === user.email,
      );
      setCurrentUserStatus(isOnline ? "Online" : "Offline");
    }
  }, [user?.email, onlineUsers]);

  useEffect(() => {
    // Calculate total unique users who have logged in
    const uniqueUsers = new Set();
    recentLogins.forEach((login) => {
      if (login.email) {
        uniqueUsers.add(login.email);
      }
    });
    setTotalLogins(uniqueUsers.size);
  }, [recentLogins]);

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

  // Fallback data if no real data is available
  const displayOnlineUsers = onlineUsers.length > 0 ? onlineUsers : [];
  const displayRecentLogins = recentLogins.length > 0 ? recentLogins : [];
  const displayTotalLogins = totalLogins > 0 ? totalLogins : user ? 1 : 0;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>User Activity Report</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading activity data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>User Activity Report</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Notification")}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {/* Login Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Login Statistics</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={24} color="#10B981" />
            <Text style={styles.statNumber}>{displayTotalLogins}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="wifi-outline" size={24} color="#3B82F6" />
            <Text style={styles.statNumber}>{displayOnlineUsers.length}</Text>
            <Text style={styles.statLabel}>Online Now</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={24} color="#F59E0B" />
            <Text style={styles.statNumber}>{displayRecentLogins.length}</Text>
            <Text style={styles.statLabel}>Recent Activity</Text>
          </View>
        </View>
      </View>

      {/* Current User Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Status</Text>
        <View style={styles.statusCard}>
          <View
            style={[
              styles.statusIndicator,
              {
                backgroundColor:
                  currentUserStatus === "Online" ? "#10B981" : "#6B7280",
              },
            ]}
          />
          <View style={styles.statusContent}>
            <Text style={styles.statusName}>{user?.displayName || "User"}</Text>
            <Text style={styles.statusEmail}>{user?.email || "No email"}</Text>
            <Text style={styles.statusText}>{currentUserStatus}</Text>
          </View>
        </View>
      </View>

      {/* Online Users Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Online Users ({displayOnlineUsers.length})
        </Text>
        {displayOnlineUsers.length === 0 ? (
          <Text style={styles.emptyText}>No users currently online</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {displayOnlineUsers.slice(0, 5).map((onlineUser) => (
              <View key={onlineUser.id} style={styles.onlineUserCard}>
                <View style={styles.onlineIndicator} />
                <Text style={styles.onlineUserName}>
                  {onlineUser.displayName || "User"}
                </Text>
              </View>
            ))}
            {displayOnlineUsers.length > 5 && (
              <View style={styles.moreUsersCard}>
                <Text style={styles.moreUsersText}>
                  +{displayOnlineUsers.length - 5} more
                </Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>

      {/* Recent Activity Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {displayRecentLogins.length === 0 ? (
          <Text style={styles.emptyText}>No recent activity</Text>
        ) : (
          <View style={styles.activitySummary}>
            {displayRecentLogins.slice(0, 3).map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View
                  style={[
                    styles.actionIcon,
                    {
                      backgroundColor:
                        activity.action === "login" ? "#10B98120" : "#EF444420",
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      activity.action === "login"
                        ? "log-in-outline"
                        : "log-out-outline"
                    }
                    size={14}
                    color={activity.action === "login" ? "#10B981" : "#EF4444"}
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityUser}>
                    {activity.displayName || "User"}
                  </Text>
                  <Text style={styles.activityAction}>
                    {activity.action === "login" ? "logged in" : "logged out"}
                  </Text>
                </View>
                <Text style={styles.activityTime}>
                  {formatTimestamp(activity.timestamp)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },
  seeAll: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "600",
  },
  loadingContainer: {
    padding: 20,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 14,
    color: "#64748B",
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontStyle: "italic",
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusContent: {
    flex: 1,
  },
  statusName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  statusEmail: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 2,
  },
  statusText: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "500",
  },
  onlineUserCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 6,
  },
  onlineUserName: {
    fontSize: 12,
    color: "#374151",
    fontWeight: "500",
  },
  moreUsersCard: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  moreUsersText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  activitySummary: {
    gap: 8,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  actionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityUser: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  activityAction: {
    fontSize: 12,
    color: "#6B7280",
  },
  activityTime: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});

export default UserActivityReport;
