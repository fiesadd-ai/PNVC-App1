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

export default function StudentLoanScreen({ navigation }) {
  const loanData = {
    totalLoan: "150,000",
    paid: "25,000",
    remaining: "125,000",
    nextPaymentDate: "05/07/2027",
    nextPaymentAmount: "1,500",
  };

  const history = [
    { id: 1, date: "05/07/2026", amount: "1,500", status: "สำเร็จ" },
    { id: 2, date: "05/07/2025", amount: "1,500", status: "สำเร็จ" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>กองทุนกู้ยืม (กยศ.)</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Main Balance Card */}
        <View style={styles.balanceCard}>
           <Text style={styles.balanceLabel}>ยอดหนี้คงเหลือ</Text>
           <Text style={styles.balanceAmount}>{loanData.remaining} <Text style={{ fontSize: 18, fontWeight: 'normal' }}>บาท</Text></Text>
           
           <View style={styles.statsRow}>
              <View style={styles.statBox}>
                 <Text style={styles.statLabel}>ยอดกู้ทั้งหมด</Text>
                 <Text style={styles.statValue}>{loanData.totalLoan}</Text>
              </View>
              <View style={styles.verticalDivider} />
              <View style={styles.statBox}>
                 <Text style={styles.statLabel}>ชำระแล้ว</Text>
                 <Text style={styles.statValue}>{loanData.paid}</Text>
              </View>
           </View>
        </View>

        {/* Next Payment Card */}
        <View style={styles.nextPaymentCard}>
           <View style={styles.nextPaymentLeft}>
              <Ionicons name="calendar" size={24} color="#16A34A" />
              <View style={{ marginLeft: 10 }}>
                 <Text style={styles.nextPaymentLabel}>รอบชำระถัดไป</Text>
                 <Text style={styles.nextPaymentDate}>{loanData.nextPaymentDate}</Text>
              </View>
           </View>
           <View style={styles.nextPaymentRight}>
              <Text style={styles.nextPaymentDue}>{loanData.nextPaymentAmount} ฿</Text>
              <TouchableOpacity style={styles.payNowBtn}>
                 <Text style={styles.payNowBtnText}>ชำระเงิน</Text>
              </TouchableOpacity>
           </View>
        </View>

        <Text style={styles.sectionTitle}>ประวัติการชำระเงิน</Text>
        
        {history.map((record) => (
          <View key={record.id} style={styles.historyCard}>
            <View style={styles.historyLeft}>
              <View style={styles.historyIcon}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              </View>
              <View>
                <Text style={styles.historyTitle}>ชำระเงินรายปี</Text>
                <Text style={styles.historyDate}>{record.date}</Text>
              </View>
            </View>
            <Text style={styles.historyAmount}>{record.amount} ฿</Text>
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
  balanceCard: {
    backgroundColor: "#16A34A",
    borderRadius: 24,
    padding: 25,
    marginBottom: 20,
    elevation: 5,
    shadowColor: "#16A34A",
    shadowOpacity: 0.3,
    shadowRadius: 15,
    alignItems: 'center'
  },
  balanceLabel: { color: "rgba(255,255,255,0.8)", fontSize: 14, marginBottom: 5 },
  balanceAmount: { color: "#FFF", fontSize: 36, fontWeight: "bold", marginBottom: 20 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 15 },
  statBox: { flex: 1, alignItems: "center" },
  verticalDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)" },
  statLabel: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginBottom: 4 },
  statValue: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  nextPaymentCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 25,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  nextPaymentLeft: { flexDirection: "row", alignItems: "center" },
  nextPaymentLabel: { fontSize: 13, color: "#64748B" },
  nextPaymentDate: { fontSize: 16, fontWeight: "bold", color: "#1E293B" },
  nextPaymentRight: { alignItems: "flex-end" },
  nextPaymentDue: { fontSize: 18, fontWeight: "bold", color: "#16A34A", marginBottom: 5 },
  payNowBtn: { backgroundColor: "#16A34A", paddingHorizontal: 15, paddingVertical: 5, borderRadius: 8 },
  payNowBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B", marginBottom: 15 },
  historyCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
  },
  historyLeft: { flexDirection: "row", alignItems: "center" },
  historyIcon: { marginRight: 15 },
  historyTitle: { fontSize: 15, fontWeight: "600", color: "#1E293B" },
  historyDate: { fontSize: 13, color: "#64748B" },
  historyAmount: { fontSize: 16, fontWeight: "bold", color: "#1E293B" },
});
