import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import {
    Alert,
    Image,
    Modal,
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

const AVATARS = [
  { id: "1", source: require("../../img/1.jpg") },
  { id: "2", source: require("../../img/3.png") },
  {
    id: "3",
    uri: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
  },
  {
    id: "4",
    uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
  },
];

export default function SettingsScreen({ navigation }) {
  const { user, logOut, updateProfile } = useUserAuth();
  const [modalVisible, setModalVisible] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [selectedAvatar, setSelectedAvatar] = React.useState(null);

  React.useEffect(() => {
    if (user) {
      setNewName(user.displayName || user.username || "");
      setSelectedAvatar(user.photoURL);
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await logOut();
      Alert.alert("Success", "Logout สำเร็จ");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const pickImage = async () => {
    // Request permission (especially required for iOS)
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "ขออภัย จำเป็นต้องอนุญาตให้เข้าถึงคลังภาพเพื่อเลือกรูปโปรไฟล์",
        );
        return;
      }
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setSelectedAvatar(result.assets[0].uri);
    }
  };

  const handleUpdateProfile = async () => {
    if (!newName.trim()) {
      Alert.alert("Error", "กรุณาระบุชื่อ");
      return;
    }
    await updateProfile({ displayName: newName, photoURL: selectedAvatar });
    setModalVisible(false);
    Alert.alert("Success", "อัปเดตโปรไฟล์เรียบร้อย");
  };

  const renderAvatar = (url, size = 64) => {
    if (!url)
      return <Ionicons name="person" size={size * 0.6} color="#64748B" />;

    // Check if it's a local avatar ID
    const localAvatar = AVATARS.find((a) => a.id === url && a.source);
    if (localAvatar) {
      return (
        <Image
          source={localAvatar.source}
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      );
    }

    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Account Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          {user ? (
            <View style={styles.profileContent}>
              <View style={styles.avatarContainer}>
                {renderAvatar(user.photoURL, 64)}
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user?.displayName || user?.username || "User"}
                </Text>
                <Text style={styles.userEmail}>
                  {user?.email || "No email"}
                </Text>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => navigation.navigate("Profile")}
                >
                  <Text style={styles.editBtnText}>ดูโปรไฟล์</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.loginPrompt}>
              <Ionicons name="lock-closed-outline" size={32} color="#64748B" />
              <Text style={styles.loginTitle}>ยังไม่ได้เข้าสู่ระบบ</Text>
              <Text style={styles.loginSub}>
                กรุณาเข้าสู่ระบบเพื่อใช้งานฟีเจอร์เต็มรูปแบบ
              </Text>
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={() => navigation.navigate("Login")}
              >
                <Text style={styles.loginBtnText}>เข้าสู่ระบบ</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Settings Options */}
        <View style={styles.optionsSection}>
          <Text style={styles.sectionLabel}>ทั่วไป</Text>

          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate("Notification")}
          >
            <View style={[styles.optionIcon, { backgroundColor: "#F0F9FF" }]}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color="#0EA5E9"
              />
            </View>
            <Text style={styles.optionText}>การแจ้งเตือน</Text>
            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate("Privacy")}
          >
            <View style={[styles.optionIcon, { backgroundColor: "#F0FDF4" }]}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color="#10B981"
              />
            </View>
            <Text style={styles.optionText}>ความเป็นส่วนตัว</Text>
            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate("HelpCenter")}
          >
            <View style={[styles.optionIcon, { backgroundColor: "#FFF7ED" }]}>
              <Ionicons name="help-circle-outline" size={20} color="#F97316" />
            </View>
            <Text style={styles.optionText}>ศูนย์ช่วยเหลือ</Text>
            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
          </TouchableOpacity>

          {user && (
            <TouchableOpacity
              style={[styles.optionItem, { marginTop: 20 }]}
              onPress={handleLogout}
            >
              <View style={[styles.optionIcon, { backgroundColor: "#FEF2F2" }]}>
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
              </View>
              <Text style={[styles.optionText, { color: "#EF4444" }]}>
                ออกจากระบบ
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Version 1.0.1</Text>
        </View>

        {/* Profile Editor Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>แก้ไขข้อมูลโปรไฟล์</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabelModal}>ชื่อของคุณ</Text>
              <TextInput
                style={styles.modalInput}
                value={newName}
                onChangeText={setNewName}
                placeholder="ระบุชื่อเรียกของคุณ"
              />

              <Text style={[styles.inputLabelModal, { marginTop: 20 }]}>
                เลือกภาพโปรไฟล์
              </Text>

              <TouchableOpacity style={styles.galleryBtn} onPress={pickImage}>
                <Ionicons
                  name="images"
                  size={20}
                  color="#0EA5E9"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.galleryBtnText}>เลือกรูปจากคลังภาพ...</Text>
              </TouchableOpacity>

              <Text
                style={[
                  styles.inputLabelModal,
                  { marginTop: 15, fontSize: 12, color: "#94A3B8" },
                ]}
              >
                หรือเลือกอวาตาร์พื้นฐาน:
              </Text>
              <View style={styles.avatarPicker}>
                {AVATARS.map((avatar) => (
                  <TouchableOpacity
                    key={avatar.id}
                    style={[
                      styles.avatarOption,
                      selectedAvatar === avatar.id &&
                        styles.avatarOptionSelected,
                    ]}
                    onPress={() => setSelectedAvatar(avatar.id)}
                  >
                    {avatar.source ? (
                      <Image source={avatar.source} style={styles.pickerImg} />
                    ) : (
                      <Image
                        source={{ uri: avatar.uri }}
                        style={styles.pickerImg}
                      />
                    )}
                    {selectedAvatar === avatar.id && (
                      <View style={styles.checkBadge}>
                        <Ionicons name="checkmark" size={12} color="#FFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Show preview of selected image if it's not a preset avatar */}
              {selectedAvatar &&
                !AVATARS.find((a) => a.id === selectedAvatar) && (
                  <View style={styles.previewContainer}>
                    <Text style={[styles.inputLabelModal, { fontSize: 12 }]}>
                      ตัวอย่างรูปโปรไฟล์ของคุณ:
                    </Text>
                    <View style={styles.previewAvatar}>
                      <Image
                        source={{ uri: selectedAvatar }}
                        style={styles.pickerImg}
                      />
                    </View>
                  </View>
                )}

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleUpdateProfile}
              >
                <Text style={styles.saveBtnText}>บันทึกข้อมูล</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    padding: 25,
    paddingTop: Platform.OS === "android" ? 50 : 25,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  backBtn: {
    position: "absolute",
    left: 0,
    padding: 8,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0F172A",
  },
  profileCard: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 35,
  },
  profileContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginRight: 15,
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 8,
  },
  editBtn: {
    backgroundColor: "#F1F5F9",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  editBtnText: {
    fontSize: 12,
    color: "#2C6BED",
    fontWeight: "bold",
  },
  loginPrompt: {
    alignItems: "center",
    paddingVertical: 10,
  },
  loginTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 15,
  },
  loginSub: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  loginBtn: {
    marginTop: 20,
    backgroundColor: "#2C6BED",
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginBtnText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  optionsSection: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 15,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
  },
  versionContainer: {
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  versionText: {
    color: "#94A3B8",
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 30,
    paddingBottom: 50,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
  },
  inputLabelModal: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#64748B",
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1E293B",
  },
  avatarPicker: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    marginBottom: 30,
  },
  avatarOption: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "transparent",
    overflow: "hidden",
  },
  avatarOptionSelected: {
    borderColor: "#2C6BED",
  },
  pickerImg: {
    width: "100%",
    height: "100%",
  },
  checkBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#2C6BED",
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  saveBtn: {
    backgroundColor: "#2C6BED",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#2C6BED",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    marginTop: 10,
  },
  saveBtnText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  galleryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F9FF",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BAE6FD",
    marginBottom: 5,
  },
  galleryBtnText: {
    color: "#0284C7",
    fontWeight: "bold",
    fontSize: 14,
  },
  previewContainer: {
    alignItems: "center",
    marginBottom: 20,
    marginTop: -10,
  },
  previewAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#2C6BED",
    marginTop: 10,
  },
});
