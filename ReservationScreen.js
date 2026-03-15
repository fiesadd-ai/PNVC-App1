import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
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

export default function ReservationScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState("ห้องประชุม");

  const tabs = ["ห้องประชุม", "สนามกีฬา", "Co-Working"];
  
  // ข้อมูลจำลอง (สามารถนำไปแก้เป็น API ได้)
  const rooms = [
    { id: 1, name: "Meeting Room A", capacity: "10-15 คน", status: "ว่าง", time: "09:00 - 16:30" },
    { id: 2, name: "Meeting Room B", capacity: "5-8 คน", status: "ไม่ว่าง", time: "ติดจอง 13:00-15:00" },
    { id: 3, name: "Conference Hall", capacity: "50 คน", status: "ว่าง", time: "09:00 - 16:30" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>จองห้องและสถานที่</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {tabs.map((tab) => (
            <TouchableOpacity 
                key={tab} 
                style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
                onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>รายการสถานที่ ({activeTab})</Text>
        
        {rooms.map((room) => (
          <View key={room.id} style={styles.roomCard}>
            <View style={styles.roomHeader}>
              <View>
                <Text style={styles.roomName}>{room.name}</Text>
                <View style={styles.capacityRow}>
                  <Ionicons name="people" size={14} color="#64748B" />
                  <Text style={styles.capacityText}>รองรับ {room.capacity}</Text>
                </View>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: room.status === 'ว่าง' ? '#ECFDF5' : '#FEF2F2' }]}>
                <Text style={[styles.statusText, { color: room.status === 'ว่าง' ? '#10B981' : '#EF4444' }]}>{room.status}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.roomFooter}>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={16} color="#64748B" />
                <Text style={styles.timeText}>{room.time}</Text>
              </View>
              <TouchableOpacity style={[styles.bookBtn, { opacity: room.status === 'ว่าง' ? 1 : 0.5 }]} disabled={room.status !== 'ว่าง'}>
                <Text style={styles.bookBtnText}>จองเลย</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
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
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  tabContainer: { backgroundColor: "#FFF", paddingVertical: 10 },
  tabScroll: { paddingHorizontal: 20 },
  tabBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    marginRight: 10,
  },
  tabBtnActive: { backgroundColor: "#818CF8" },
  tabText: { color: "#64748B", fontWeight: "600" },
  tabTextActive: { color: "#FFF" },
  content: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B", marginBottom: 15 },
  roomCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  roomHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  roomName: { fontSize: 16, fontWeight: "bold", color: "#1E293B", marginBottom: 5 },
  capacityRow: { flexDirection: "row", alignItems: "center" },
  capacityText: { fontSize: 13, color: "#64748B", marginLeft: 5 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: "bold" },
  divider: { height: 1, backgroundColor: "#F1F5F9", marginVertical: 15 },
  roomFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  timeRow: { flexDirection: "row", alignItems: "center" },
  timeText: { fontSize: 13, color: "#475569", marginLeft: 5 },
  bookBtn: { backgroundColor: "#818CF8", paddingHorizontal: 20, paddingVertical: 8, borderRadius: 12 },
  bookBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 14 },
});
