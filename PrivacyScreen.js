import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Alert,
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
import { useUserAuth } from "../context/UserAuthContext";

export default function PrivacyScreen({ navigation }) {
  const { user, updateProfile } = useUserAuth();
  const [isEditingName, setIsEditingName] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || "");

  const handleSaveName = async () => {
    if (!displayName.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณาระบุชื่อบัญชี");
      return;
    }
    try {
      await updateProfile({
        displayName: displayName.trim(),
        photoURL: user?.photoURL || null,
      });
      setIsEditingName(false);
      Alert.alert("สำเร็จ!", "อัปเดตชื่อบัญชีเรียบร้อยแล้ว");
    } catch (e) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  const handleChangePassword = () => {
    Alert.alert(
      "อัปเดตรหัสผ่าน",
      "ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องข้อความ",
      [{ text: "รับทราบ" }],
    );
  };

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
        <Text style={styles.headerTitle}>ความเป็นส่วนตัว & บัญชี</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ข้อมูลส่วนบุคคล</Text>
          <View style={styles.card}>
            {/* Editable Name Row */}
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>ชื่อบัญชี</Text>
              {isEditingName ? (
                <View style={styles.editNameRow}>
                  <TextInput
                    style={styles.nameInput}
                    value={displayName}
                    onChangeText={setDisplayName}
                    autoFocus
                    placeholder="ระบุชื่อ"
                  />
                  <TouchableOpacity
                    style={styles.saveNameBtn}
                    onPress={handleSaveName}
                  >
                    <Text style={styles.saveNameBtnText}>บันทึก</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setIsEditingName(false);
                      setDisplayName(user?.displayName || "");
                    }}
                    style={{ marginLeft: 5 }}
                  >
                    <Ionicons name="close-circle" size={22} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.editNameRow}>
                  <Text style={styles.fieldValue}>
                    {user?.displayName || "ไม่ได้ตั้งชื่อ"}
                  </Text>
                  <TouchableOpacity
                    style={{ marginLeft: 10 }}
                    onPress={() => setIsEditingName(true)}
                  >
                    <Ionicons name="pencil" size={18} color="#0EA5E9" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
            <View style={styles.divider} />
            <View style={[styles.fieldRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.fieldLabel}>ที่อยู่อีเมล</Text>
              <Text
                style={[styles.fieldValue, { color: "#64748B", fontSize: 13 }]}
              >
                {user?.email || "No email"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>การรักษาความปลอดภัย</Text>
          <View style={styles.card}>
            <View style={[styles.fieldRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.fieldLabel}>รหัสผ่าน</Text>
              <Text style={styles.fieldValue}>••••••••••••</Text>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleChangePassword}
            >
              <Ionicons
                name="key-outline"
                size={20}
                color="#0EA5E9"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.actionBtnText}>
                แก้ไขรหัสผ่าน (ส่งรีเซ็ต)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>บัญชีของคุณ</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.actionBtn, { paddingVertical: 15 }]}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color="#EF4444"
                style={{ marginRight: 8 }}
              />
              <Text style={[styles.actionBtnText, { color: "#EF4444" }]}>
                ลบบัญชีอย่างถาวร (Deactivate)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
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
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#475569",
    marginBottom: 10,
    marginLeft: 5,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  fieldRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  fieldLabel: {
    fontSize: 15,
    color: "#64748B",
    fontWeight: "500",
  },
  fieldValue: {
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 5,
  },
  helperText: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 8,
    marginLeft: 5,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0EA5E9",
  },
  editNameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  nameInput: {
    borderWidth: 1,
    borderColor: "#BAE6FD",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#F0F9FF",
    minWidth: 130,
  },
  saveNameBtn: {
    marginLeft: 8,
    backgroundColor: "#0EA5E9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  saveNameBtnText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 13,
  },
});
