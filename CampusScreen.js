import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Dimensions,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function CampusScreen({ navigation }) {
  const campusInfo = [
    {
      id: 1,
      title: "🏫 สถานที่สำคัญ",
      items: [
        {
          name: "อาคารเรียนหลัก",
          icon: "business-outline",
          detail: "อาคาร 1-8",
        },
        { name: "หอประชุม", icon: "mic-outline", detail: "จุดประชุมใหญ่" },
        { name: "ห้องสมุด", icon: "book-outline", detail: "เปิด 8:00-20:00" },
        {
          name: "โรงอาหาร",
          icon: "restaurant-outline",
          detail: "เปิด 7:00-14:00",
        },
        {
          name: "สนามกีฬา",
          icon: "football-outline",
          detail: "ฟุตบอล, บาสเกตบอล",
        },
        { name: "หอพักนักเรียน", icon: "home-outline", detail: "ชาย/หญิง" },
      ],
    },
    {
      id: 2,
      title: "📚 ข้อมูลการศึกษา",
      items: [
        {
          name: "ตารางเรียน",
          icon: "calendar-outline",
          detail: "ดูตารางเรียนประจำสัปดาห์",
        },
        {
          name: "ปฏิทินการศึกษา",
          icon: "calendar-number-outline",
          detail: "วันหยุด, สอบ",
        },
        {
          name: "ผลการเรียน",
          icon: "bar-chart-outline",
          detail: "ตรวจสอบผลการเรียน",
        },
        {
          name: "คู่มือนักเรียน",
          icon: "book-outline",
          detail: "กฎระเบียบ, ข้อบังคับ",
        },
      ],
    },
    {
      id: 3,
      title: "🚨 บริการนักเรียน",
      items: [
        {
          name: "กิจกรรมนักเรียน",
          icon: "people-outline",
          detail: "ชมรม, กิจกรรม",
        },
        { name: "ทุนการศึกษา", icon: "cash-outline", detail: "สมัครทุน" },
        {
          name: "แนะแนว",
          icon: "help-circle-outline",
          detail: "ปรึกษาอาจารย์",
        },
        { name: "รักษาพยาบาล", icon: "medical-outline", detail: "ห้องพยาบาล" },
        { name: "รถรับส่ง", icon: "bus-outline", detail: "ตารางรถรับส่ง" },
        { name: "อินเทอร์เน็ต", icon: "wifi-outline", detail: "WiFi วิทยาลัย" },
      ],
    },
    {
      id: 4,
      title: "📞 ติดต่อ",
      items: [
        {
          name: "สำนักงานผู้อำนวยการ",
          icon: "call-outline",
          detail: "073-XXX-XXX",
        },
        {
          name: "งานทะเบียน",
          icon: "document-text-outline",
          detail: "073-XXX-XXX",
        },
        { name: "งานวิชาการ", icon: "school-outline", detail: "073-XXX-XXX" },
        {
          name: "งานกิจการนักเรียน",
          icon: "people-outline",
          detail: "073-XXX-XXX",
        },
        {
          name: "แจ้งเหตุฉุกเฉิน",
          icon: "alert-circle-outline",
          detail: "191",
        },
      ],
    },
  ];

  const renderSection = (section) => (
    <View key={section.id} style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.itemsContainer}>
        {section.items.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.item}
            onPress={() => {
              // Add navigation or action based on item
              console.log(`Pressed: ${item.name}`);
            }}
          >
            <View style={styles.itemIcon}>
              <Ionicons name={item.icon} size={24} color="#1E293B" />
            </View>
            <View style={styles.itemContent}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemDetail}>{item.detail}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ข้อมูลวิทยาลัย</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>🏫 วิทยาลัยอาชีวศึกษาปัตตานี</Text>
          <Text style={styles.welcomeSubtitle}>Pattani Vocational College</Text>
          <Text style={styles.welcomeDescription}>
            ศูนย์กลางการศึกษาอาชีวศึกษาในจังหวัดปัตตานี
          </Text>
        </View>

        {campusInfo.map(renderSection)}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2026 วิทยาลัยอาชีวศึกษาปัตตานี
          </Text>
          <Text style={styles.footerSubtext}>
            ติดต่อ: 073-XXX-XXX | www.pnvc.ac.th
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 40 : 10,
    paddingBottom: 10,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },
  scrollContent: {
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: "#3B82F6",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#DBEAFE",
    marginBottom: 10,
  },
  welcomeDescription: {
    fontSize: 14,
    color: "#EFF6FF",
    textAlign: "center",
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 15,
  },
  itemsContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  itemDetail: {
    fontSize: 14,
    color: "#6B7280",
  },
  footer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});
