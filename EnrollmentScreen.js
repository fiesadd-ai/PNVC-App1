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

export default function EnrollmentScreen({ navigation }) {
  const currentSemester = "ภาคเรียนที่ 2 / 2568";
  
  const subjects = [
    { id: 1, code: "CS201", name: "Data Structures", credits: 3, grade: "กำลังเรียน" },
    { id: 2, code: "EN102", name: "English for Communication", credits: 3, grade: "กำลังเรียน" },
    { id: 3, code: "MA101", name: "Calculus I", credits: 3, grade: "กำลังเรียน" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ทรานสคริปต์ & ลงทะเบียน</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Semester Overview Card */}
        <View style={styles.overviewCard}>
           <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <View>
                 <Text style={styles.overviewLabel}>ภาคเรียนปัจจุบัน</Text>
                 <Text style={styles.overviewTitle}>{currentSemester}</Text>
              </View>
              <View style={styles.iconBox}>
                 <Ionicons name="school" size={24} color="#475569" />
              </View>
           </View>
           
           <View style={styles.statsRow}>
              <View style={styles.statBox}>
                 <Text style={styles.statLabel}>หน่วยกิตเทอมนี้</Text>
                 <Text style={styles.statValue}>9</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                 <Text style={styles.statLabel}>GPAX สะสม</Text>
                 <Text style={[styles.statValue, { color: '#059669' }]}>3.45</Text>
              </View>
           </View>
        </View>

        <View style={styles.actionRow}>
           <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="document-text" size={20} color="#FFF" />
              <Text style={styles.actionBtnText}>ดูผลการเรียนเต็ม (Transcript)</Text>
           </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>รายวิชาที่ลงทะเบียน</Text>
        
        {subjects.map((subject) => (
          <View key={subject.id} style={styles.subjectCard}>
            <View style={styles.subjectLeft}>
              <Text style={styles.subjectCode}>{subject.code}</Text>
              <Text style={styles.subjectName}>{subject.name}</Text>
              <Text style={styles.subjectCredits}>{subject.credits} หน่วยกิต</Text>
            </View>
            <View style={styles.subjectRight}>
              <View style={styles.statusBadge}>
                 <Text style={styles.statusText}>{subject.grade}</Text>
              </View>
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
  overviewCard: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 25,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  overviewLabel: { fontSize: 13, color: "#64748B", marginBottom: 5 },
  overviewTitle: { fontSize: 20, fontWeight: "bold", color: "#1E293B" },
  iconBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#F1F5F9", justifyContent: "center", alignItems: "center" },
  statsRow: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#F8FAFC", borderRadius: 16, padding: 15 },
  statBox: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, backgroundColor: "#E2E8F0" },
  statLabel: { fontSize: 12, color: "#64748B", marginBottom: 5 },
  statValue: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  actionRow: { marginBottom: 25 },
  actionBtn: { flexDirection: "row", justifyContent: "center", alignItems: "center", backgroundColor: "#475569", paddingVertical: 15, borderRadius: 16 },
  actionBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 16, marginLeft: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B", marginBottom: 15 },
  subjectCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 5,
  },
  subjectLeft: { flex: 1 },
  subjectCode: { fontSize: 13, fontWeight: "bold", color: "#64748B", marginBottom: 4 },
  subjectName: { fontSize: 16, fontWeight: "bold", color: "#1E293B", marginBottom: 8 },
  subjectCredits: { fontSize: 13, color: "#94A3B8" },
  subjectRight: { justifyContent: "center", alignItems: "flex-end" },
  statusBadge: { backgroundColor: "#F1F5F9", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusText: { fontSize: 12, color: "#475569", fontWeight: "bold" },
});
