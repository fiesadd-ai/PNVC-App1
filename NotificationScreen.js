import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function NotificationScreen({ navigation }) {
  const notifications = [
    {
      id: 1,
      title: "โหวตใหม่มาแล้ว!",
      message:
        "กิจกรรมรับน้องปี 2568 เริ่มเปิดโหวตแล้ววันนี้ ไปแสดงความเห็นกันเลย",
      time: "2 นาทีที่แล้ว",
      icon: "archive-outline",
      color: "#0EA5E9",
      bgColor: "#E0F2FE",
      unread: true,
    },
    {
      id: 2,
      title: "แต้มสะสมเพิ่ม 10 แต้ม",
      message: "ยินดีด้วย! คุณได้รับ 10 แต้มจากการร่วมโหวต 'แคมปัสขอแชร์'",
      time: "1 ชั่วโมงที่แล้ว",
      icon: "gift-outline",
      color: "#F59E0B",
      bgColor: "#FEF3C7",
      unread: true,
    },
    {
      id: 3,
      title: "ปัจฉิมนิเทศเริ่มพรุ่งนี้",
      message: "อย่าลืมเข้าร่วมโครงการปัจฉิมนิเทศนักศึกษา 2568 เวลา 09:00 น.",
      time: "5 ชั่วโมงที่แล้ว",
      icon: "calendar-outline",
      color: "#8B5CF6",
      bgColor: "#EDE9FE",
      unread: true,
    },
    {
      id: 4,
      title: "อัปเดตแอปพลิเคชันของคุณ",
      message: "มีฟีเจอร์ใหม่! ลองเข้าไปแต่งโปรไฟล์ของคุณได้เลย",
      time: "เมื่อวานนี้",
      icon: "phone-portrait-outline",
      color: "#10B981",
      bgColor: "#D1FAE5",
      unread: false,
    },
    {
      id: 5,
      title: "กู้ยืมเงิน กยศ. อนุมัติแล้ว",
      message:
        "สถานะของคุณได้รับการอนุมัติเรียบร้อย กรุณายืนยันสัญญาภายใน 7 วัน",
      time: "เมื่อวานนี้",
      icon: "cash-outline",
      color: "#EF4444",
      bgColor: "#FEE2E2",
      unread: false,
    },
    {
      id: 6,
      title: "ประกาศผลเคลียร์แคช",
      message:
        "แจ้งเตือนระบบ: เราได้ทำการล้างข้อมูลชั่วคราวเพื่อความรวดเร็วของแอป",
      time: "2 วันที่แล้ว",
      icon: "settings-outline",
      color: "#64748B",
      bgColor: "#F1F5F9",
      unread: false,
    },
    {
      id: 7,
      title: "ยินดีต้อนรับสู่แอปพลิเคชัน",
      message: "นี่คือการแจ้งเตือนแรกของคุณ สมัครเสร็จสิ้นแล้วเริ่มลุยกันเลย!",
      time: "3 วันที่แล้ว",
      icon: "happy-outline",
      color: "#EAB308",
      bgColor: "#FEF9C3",
      unread: false,
    },
  ];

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
        <Text style={styles.headerTitle}>การแจ้งเตือน</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {notifications.map((n) => (
          <TouchableOpacity
            key={n.id}
            style={[styles.notificationCard, n.unread && styles.unreadCard]}
          >
            <View style={[styles.iconBox, { backgroundColor: n.bgColor }]}>
              <Ionicons name={n.icon} size={24} color={n.color} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.titleText}>{n.title}</Text>
              <Text style={styles.msgText} numberOfLines={2}>
                {n.message}
              </Text>
              <Text style={styles.timeText}>{n.time}</Text>
            </View>
            {n.unread && <View style={styles.dot} />}
          </TouchableOpacity>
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
    paddingTop: Platform.OS === "android" ? 40 : 15,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backBtn: { padding: 10 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  scrollContent: { padding: 20 },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  unreadCard: {
    backgroundColor: "#F0F9FF",
    borderColor: "#BAE6FD",
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  cardContent: {
    flex: 1,
  },
  titleText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 4,
  },
  msgText: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 6,
    lineHeight: 18,
  },
  timeText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#0EA5E9",
    marginLeft: 10,
  },
});
