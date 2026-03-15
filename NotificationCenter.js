import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useLoginTracking } from "../context/LoginTrackingContext";

const NotificationCenter = ({ navigation }) => {
  const { recentLogins, onlineUsers, loading } = useLoginTracking();

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Just now";
    
    const now = Date.now();
    const time = typeof timestamp === 'object' ? timestamp.toDate?.()?.getTime() || now : timestamp;
    const diff = now - time;
    
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    return `${Math.floor(diff / 86400000)} days ago`;
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "login":
        return "log-in-outline";
      case "logout":
        return "log-out-outline";
      default:
        return "person-outline";
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case "login":
        return "#10B981";
      case "logout":
        return "#EF4444";
      default:
        return "#64748B";
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Activity Center</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading activity...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Activity Center</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Notification")}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {/* Online Users */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Online Now ({onlineUsers.length})</Text>
        {onlineUsers.length === 0 ? (
          <Text style={styles.emptyText}>No users online</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {onlineUsers.map((user) => (
              <View key={user.id} style={styles.onlineUserCard}>
                <View style={styles.onlineIndicator} />
                <Text style={styles.onlineUserName}>
                  {user.displayName || "User"}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Recent Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentLogins.length === 0 ? (
          <Text style={styles.emptyText}>No recent activity</Text>
        ) : (
          <View style={styles.activityList}>
            {recentLogins.slice(0, 5).map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={[styles.actionIcon, { backgroundColor: getActionColor(activity.action) + "20" }]}>
                  <Ionicons 
                    name={getActionIcon(activity.action)} 
                    size={16} 
                    color={getActionColor(activity.action)} 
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
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontStyle: "italic",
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
  activityList: {
    gap: 8,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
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

export default NotificationCenter;
