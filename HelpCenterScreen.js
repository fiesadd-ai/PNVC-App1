import { Ionicons } from "@expo/vector-icons";
import React from "react";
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

const FAQS = [
  {
    id: 1,
    q: "วิธีการสมัครสมาชิกใช้งานแอปพลิเคชัน?",
    a: "คุณสามารถสมัครสมาชิกใหม่ได้โดยใช้อีเมลสถาบันเพื่อรับสิทธิ์ใช้งานระบบทุกฟีเจอร์",
  },
  {
    id: 2,
    q: "แต้มสะสมมีวันหมดอายุหรือไม่?",
    a: "แต้มสะสมทั้งหมดจะไม่มีวันหมดอายุ สามารถแลกของรางวัลได้ตราบเท่าที่สิทธิ์การเป็นนักศึกษายังคงอยู่",
  },
  {
    id: 3,
    q: "จะสร้างโหวตใหม่ได้อย่างไร?",
    a: "ไปที่ Service -> Vote จากนั้นแตะที่ไอคอนรูปดินสอที่มุมขวาบน เพื่อสร้างหัวข้อโหวตใหม่ด้วยตัวคุณเองได้เลย!",
  },
  {
    id: 4,
    q: "บัตรนักศึกษาในรูปแบบดิจิทัล (Card) ใช้งานทดแทนบัตรจริงได้หรือไม่?",
    a: "สามารถใช้งานแทนได้ในทุกส่วนที่เกี่ยวข้องภายในสถาบัน รวมถึงการสแกนเข้าห้องสมุดและการเข้าสอบ",
  },
];

export default function HelpCenterScreen({ navigation }) {
  const [openId, setOpenId] = React.useState(null);

  const toggleAccordion = (id) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ศูนย์ช่วยเหลือ</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.supportBanner}>
          <Ionicons name="headset" size={60} color="#0EA5E9" />
          <Text style={styles.supportTitle}>มีอะไรให้เราช่วยไหม?</Text>
          <Text style={styles.supportDesc}>
            ค้นหาคำถามที่พบบ่อยจากรายการด้านล่าง หรือติดต่อแอดมินโดยตรงเพื่อรับการช่วยเหลือ
          </Text>
        </View>

        <Text style={styles.sectionTitle}>คำถามที่พบบ่อย (FAQ)</Text>

        {FAQS.map((faq) => (
          <View key={faq.id} style={styles.faqCard}>
            <TouchableOpacity 
              style={styles.faqHeader} 
              onPress={() => toggleAccordion(faq.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.faqQText}>{faq.q}</Text>
              <Ionicons 
                name={openId === faq.id ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#64748B" 
              />
            </TouchableOpacity>
            {openId === faq.id && (
              <View style={styles.faqContent}>
                <Text style={styles.faqAText}>{faq.a}</Text>
              </View>
            )}
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>ช่องทางติดต่ออื่นๆ</Text>
        
        <TouchableOpacity style={styles.contactBtn}>
          <View style={[styles.iconBox, { backgroundColor: '#F0FDF4' }]}>
            <Ionicons name="logo-whatsapp" size={24} color="#22C55E" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>แชทกับเจ้าหน้าที่ผ่าน LINE</Text>
            <Text style={styles.contactSub}>ตอบกลับภายใน 15 นาที</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactBtn}>
          <View style={[styles.iconBox, { backgroundColor: '#FEF2F2' }]}>
            <Ionicons name="mail" size={24} color="#EF4444" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>ส่งอีเมลหาเรา</Text>
            <Text style={styles.contactSub}>support@pnvccampus.edu</Text>
          </View>
          <Ionicons name="open-outline" size={20} color="#94A3B8" />
        </TouchableOpacity>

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
  scrollContent: { padding: 25 },
  supportBanner: {
    alignItems: "center",
    backgroundColor: "#E0F2FE",
    padding: 30,
    borderRadius: 24,
    marginBottom: 30,
  },
  supportTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0369A1",
    marginTop: 15,
    marginBottom: 10,
  },
  supportDesc: {
    textAlign: "center",
    color: "#0284C7",
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 15,
  },
  faqCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
  },
  faqQText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
    paddingRight: 15,
    lineHeight: 22,
  },
  faqContent: {
    padding: 18,
    paddingTop: 0,
    backgroundColor: "#FFF",
  },
  faqAText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 24,
  },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
  },
  contactSub: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 2,
  },
});
