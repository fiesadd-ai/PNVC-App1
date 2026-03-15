import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function CardScreen({ navigation }) {
  // Main state for the card display
  const [cardData, setCardData] = useState({
    name: "นายรอฟีอี อีซอ",
    studentId: "68319010014",
    faculty: "ปวส.สาขาวิชาเทคโนโลยีสารสนเทศ",
    major: "กลุ่มอาชีพซอฟต์แวร์และการประยุกต์",
    citizenId: "1 9499 00612 68 0",
    issueDate: "19/05/68",
    expiryDate: "30/04/70",
  });

  // Local state for the edit form
  const [form, setForm] = useState({ ...cardData });

  // State to control edit mode
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    setCardData({ ...form });
    setIsEditing(false);
    Alert.alert("สำเร็จ", "อัปเดตข้อมูลบัตรเรียบร้อยแล้ว");
  };

  const handleEdit = () => {
    setForm({ ...cardData }); // reset form to current data before editing
    setIsEditing(true);
  };

  const renderBarcode = () => {
    const lines = [2, 4, 1, 3, 5, 2, 4, 2, 1, 5, 3, 2, 4, 1, 2];
    return (
      <View style={styles.barcodeContainer}>
        {lines.map((w, i) => (
          <View key={i} style={[styles.barcodeLine, { width: w }]} />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerBarTitle}>Student Card</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* DIGITAL CARD SECTION */}
          <View style={styles.cardContainer}>
            {/* Card Header (Front Info) */}
            <View style={styles.cardHeader}>
              <Image
                source={require("../../img/3.png")}
                style={styles.collegeLogo}
                resizeMode="contain"
              />
              <View style={styles.collegeNameWrapper}>
                <Text style={styles.collegeNameTH}>
                  วิทยาลัยอาชีวศึกษาปัตตานี
                </Text>
                <Text style={styles.collegeNameEN}>
                  PATTANI VOCATIONAL COLLEGE
                </Text>
              </View>
            </View>

            {/* Card Body (Front Info) */}
            <View style={styles.cardBody}>
              <View style={styles.profileWrapper}>
                <Image
                  source={require("../../img/1.jpg")}
                  style={styles.profileImage}
                />
                <View style={styles.profileNameplate}>
                  <Text style={styles.profileNameplateText} numberOfLines={1}>
                    {cardData.name.split(" ")[0]}
                  </Text>
                </View>
              </View>

              <View style={styles.detailsWrapper}>
                <Text style={styles.studentIdHighlight}>
                  {cardData.studentId}_PNVC
                </Text>
                <Text style={styles.detailText}>
                  รหัสนักศึกษา: {cardData.studentId}
                </Text>
                <Text style={styles.detailText}>{cardData.faculty}</Text>
                <Text style={styles.detailText}>{cardData.major}</Text>
                <Text style={styles.detailText}>
                  เลขปชช: {cardData.citizenId}
                </Text>
                <Text style={styles.detailText}>
                  วันออกบัตร: {cardData.issueDate} หมดอายุ:{" "}
                  {cardData.expiryDate}
                </Text>
              </View>
            </View>

            {/* Dashed Divider */}
            <View style={styles.dashedDivider} />

            {/* Back Info Section */}
            <View style={styles.cardBackInfo}>
              <Text style={styles.backTitle}>บัตรประจำตัวนักศึกษา</Text>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>รหัสสถานศึกษา:</Text>
                <Text style={styles.backValue}>1394016201</Text>
              </View>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>เว็ปไซต์:</Text>
                <Text style={styles.backValue}>http://www.pnvc.ac.th</Text>
              </View>
              <Text style={styles.backAddress}>
                ที่อยู่ 10 ถ.หนองจิก ต.สะบารัง อ.เมือง จ.ปัตตานี 94000 โทร.
                0-7333-3000
              </Text>
            </View>

            {renderBarcode()}
            <Text style={styles.barcodeText}>*{cardData.studentId}*</Text>
          </View>

          {/* EDIT FORM SECTION */}
          <View style={styles.formSection}>
            <View style={styles.formHeader}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="create-outline" size={24} color="#1E293B" />
                <Text style={styles.formTitle}>ระเบียนประวัติ</Text>
              </View>
              {!isEditing && (
                <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
                  <Text style={styles.editBtnText}>แก้ไขข้อมูล</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ชื่อ-นามสกุล</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={form.name}
                onChangeText={(text) => setForm({ ...form, name: text })}
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>รหัสนักศึกษา</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={form.studentId}
                keyboardType="number-pad"
                onChangeText={(text) => setForm({ ...form, studentId: text })}
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ระดับชั้น / สาขาวิชา</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={form.faculty}
                onChangeText={(text) => setForm({ ...form, faculty: text })}
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>สาขางาน</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={form.major}
                onChangeText={(text) => setForm({ ...form, major: text })}
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>เลขประจำตัวประชาชน</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={form.citizenId}
                keyboardType="number-pad"
                onChangeText={(text) => setForm({ ...form, citizenId: text })}
                editable={isEditing}
              />
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.inputLabel}>วันออกบัตร</Text>
                <TextInput
                  style={[styles.input, !isEditing && styles.inputDisabled]}
                  value={form.issueDate}
                  onChangeText={(text) => setForm({ ...form, issueDate: text })}
                  editable={isEditing}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={styles.inputLabel}>วันหมดอายุ</Text>
                <TextInput
                  style={[styles.input, !isEditing && styles.inputDisabled]}
                  value={form.expiryDate}
                  onChangeText={(text) =>
                    setForm({ ...form, expiryDate: text })
                  }
                  editable={isEditing}
                />
              </View>
            </View>

            {isEditing && (
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>ยืนยันการแก้ไขข้อมูล</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F4F8" },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 15,
    alignItems: "center",
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: {
    padding: 8,
  },
  headerBarTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  scrollContent: { padding: 20, paddingBottom: 100 },

  // Card Styles
  cardContainer: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: "#001E6C",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    marginBottom: 30,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  collegeLogo: { width: 50, height: 50, marginRight: 15 },
  collegeNameWrapper: { flex: 1 },
  collegeNameTH: { fontSize: 16, fontWeight: "bold", color: "#001E6C" },
  collegeNameEN: {
    fontSize: 10,
    color: "#64748B",
    textTransform: "uppercase",
    marginTop: 2,
  },

  cardBody: {
    flexDirection: "row",
    marginBottom: 20,
  },
  profileWrapper: {
    width: 90,
    height: 120,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#2B6BF3",
    overflow: "hidden",
    marginRight: 15,
    backgroundColor: "#F1F5F9",
  },
  profileImage: { width: "100%", height: "100%" },
  profileNameplate: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,30,108,0.8)",
    paddingVertical: 4,
    alignItems: "center",
  },
  profileNameplateText: { color: "#FFF", fontSize: 10, fontWeight: "bold" },

  detailsWrapper: { flex: 1, justifyContent: "center" },
  studentIdHighlight: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1E293B",
    marginBottom: 5,
  },
  detailText: {
    fontSize: 11,
    color: "#475569",
    marginBottom: 3,
    lineHeight: 16,
  },

  dashedDivider: {
    height: 1,
    width: "100%",
    borderRadius: 1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
    marginVertical: 15,
  },

  cardBackInfo: {
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 12,
    marginBottom: 15,
  },
  backTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 8,
  },
  backRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  backLabel: { fontSize: 10, color: "#64748B" },
  backValue: { fontSize: 10, color: "#1E293B", fontWeight: "bold" },
  backAddress: {
    fontSize: 9,
    color: "#475569",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 14,
  },

  barcodeContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 40,
    marginTop: 10,
    paddingHorizontal: 20,
  },
  barcodeLine: {
    backgroundColor: "#000",
    height: "100%",
    marginHorizontal: 1.5,
  },
  barcodeText: {
    textAlign: "center",
    fontSize: 12,
    letterSpacing: 2,
    color: "#475569",
    marginTop: 5,
  },

  // Form Styles
  formSection: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginLeft: 10,
  },
  editBtn: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  editBtnText: { color: "#2B6BF3", fontSize: 12, fontWeight: "bold" },
  inputGroup: { marginBottom: 15 },
  inputLabel: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 6,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    color: "#1E293B",
  },
  inputDisabled: {
    backgroundColor: "#F1F5F9",
    color: "#94A3B8",
    borderColor: "transparent",
  },
  rowInputs: { flexDirection: "row", justifyContent: "space-between" },
  saveBtn: {
    backgroundColor: "#2B6BF3",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 10,
  },
  saveBtnText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
