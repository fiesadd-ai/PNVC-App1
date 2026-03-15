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

export default function DormitoryScreen({ navigation }) {
  // ข้อมูลจำลอง (สามารถนำไปแก้เป็น API ได้)
  const roomInfo = { building: "อาคาร 2", roomNumber: "402", status: "ปกติ" };
  const bills = [
    { id: 1, title: "ค่าไฟฟ้า (พฤศจิกายน)", amount: "450 ฿", dueDate: "05/12/2026", isPaid: false },
    { id: 2, title: "ค่าน้ำประปา (พฤศจิกายน)", amount: "120 ฿", dueDate: "05/12/2026", isPaid: false },
    { id: 3, title: "ค่าไฟฟ้า (ตุลาคม)", amount: "410 ฿", dueDate: "05/11/2026", isPaid: true },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>หอพักนักศึกษา</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Room Info Card */}
        <View style={styles.infoCard}>
           <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <View style={styles.iconBox}>
                 <Ionicons name="bed" size={24} color="#E11D48" />
              </View>
              <View>
                 <Text style={styles.infoTitle}>ห้องพักของฉัน</Text>
                 <Text style={styles.infoSubtitle}>{roomInfo.building} ห้อง {roomInfo.roomNumber}</Text>
              </View>
           </View>
           <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionBtn}>
                 <Ionicons name="build" size={18} color="#E11D48" />
                 <Text style={styles.actionText}>แจ้งซ่อม</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn}>
                 <Ionicons name="information-circle" size={18} color="#E11D48" />
                 <Text style={styles.actionText}>กฎระเบียบ</Text>
              </TouchableOpacity>
           </View>
        </View>

        <Text style={styles.sectionTitle}>บิลค้างชำระ / ประวัติ</Text>
        
        {bills.map((bill) => (
          <View key={bill.id} style={styles.billCard}>
            <View style={styles.billLeft}>
              <View style={[styles.billIcon, { backgroundColor: bill.isPaid ? '#F1F5F9' : '#FFF1F2' }]}>
                <Ionicons name="receipt-outline" size={20} color={bill.isPaid ? "#94A3B8" : "#E11D48"} />
              </View>
              <View>
                <Text style={styles.billTitle}>{bill.title}</Text>
                <Text style={styles.billDueDate}>กำหนดชำระ: {bill.dueDate}</Text>
              </View>
            </View>
            <View style={styles.billRight}>
              <Text style={[styles.billAmount, { color: bill.isPaid ? "#94A3B8" : "#1E293B" }]}>{bill.amount}</Text>
              {bill.isPaid ? (
                 <Text style={styles.paidText}>ชำระแล้ว</Text>
              ) : (
                 <TouchableOpacity style={styles.payBtn}>
                    <Text style={styles.payBtnText}>จ่าย</Text>
                 </TouchableOpacity>
              )}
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
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  content: { padding: 20 },
  infoCard: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 20,
    marginBottom: 25,
    elevation: 4,
    shadowColor: "#E11D48",
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  iconBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#FFF1F2", justifyContent: "center", alignItems: "center", marginRight: 15 },
  infoTitle: { fontSize: 14, color: "#64748B" },
  infoSubtitle: { fontSize: 20, fontWeight: "bold", color: "#1E293B" },
  actionRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#F1F5F9", paddingTop: 15 },
  actionBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF1F2", paddingHorizontal: 40, paddingVertical: 10, borderRadius: 12 },
  actionText: { color: "#E11D48", fontWeight: "bold", marginLeft: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B", marginBottom: 15 },
  billCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 5,
  },
  billLeft: { flexDirection: "row", alignItems: "center" },
  billIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 12 },
  billTitle: { fontSize: 15, fontWeight: "600", color: "#1E293B", marginBottom: 2 },
  billDueDate: { fontSize: 12, color: "#64748B" },
  billRight: { alignItems: "flex-end" },
  billAmount: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  paidText: { fontSize: 12, color: "#10B981", fontWeight: "bold" },
  payBtn: { backgroundColor: "#E11D48", paddingHorizontal: 15, paddingVertical: 5, borderRadius: 8 },
  payBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },
});
