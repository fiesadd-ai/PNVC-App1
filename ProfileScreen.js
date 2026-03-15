import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Alert, Dimensions, Image, Platform, SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useUserAuth } from "../context/UserAuthContext";

const { width } = Dimensions.get("window");

export default function ProfileScreen({ navigation }) {
  const { user, updateProfile, updateProfileImage, logOut } = useUserAuth();
  const [isEditing, setIsEditing] = React.useState(false);
  const [displayName, setDisplayName] = React.useState(
    user?.displayName || user?.username || "",
  );
  const [email, setEmail] = React.useState(user?.email || "");
  const [role, setRole] = React.useState(user?.role || "user");
  const [createdAt, setCreatedAt] = React.useState(user?.createdAt || "");
  const [profileImage, setProfileImage] = React.useState(user?.photoURL || null);
  const [isUploading, setIsUploading] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || user.username || "");
      setProfileImage(user.photoURL || null);
      setRole(user.role || "user");
      setCreatedAt(user.createdAt || "");
    }
  }, [user]);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("ข้อผิดพลาด", "กรุณาอนุญาตการเข้าถึงรูปภาพ");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploading(true);
        const imageUrl = await updateProfileImage(result.assets[0].uri, result.assets[0].base64);
        if (imageUrl) {
          setProfileImage(imageUrl);
          Alert.alert("สำเร็จ", "อัปเดตรูปโปรไฟล์เรียบร้อย");
        }
        setIsUploading(false);
      }
    } catch (error) {
      setIsUploading(false);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถอัปโหลดรูปได้");
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณาระบุชื่อ");
      return;
    }

    try {
      await updateProfile({
        displayName: displayName.trim(),
      });
      setIsEditing(false);
      Alert.alert("สำเร็จ", "อัปเดตโปรไฟล์เรียบร้อย");
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถอัปเดตโปรไฟล์ได้");
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      Alert.alert("สำเร็จ", "ออกจากระบบเรียบร้อย");
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถออกจากระบบได้");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "ไม่ระบุ";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getRoleText = (role) => {
    switch (role) {
      case "admin":
        return "ผู้ดูแล";
      case "teacher":
        return "อาจารย์";
      case "staff":
        return "เจ้าหน้าที่";
      default:
        return "นักเรียน";
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "#EF4444";
      case "teacher":
        return "#F59E0B";
      case "staff":
        return "#8B5CF6";
      default:
        return "#10B981";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>โปรไฟล์</Text>
        <TouchableOpacity
          onPress={() => setIsEditing(!isEditing)}
          style={styles.editButton}
        >
          <Ionicons
            name={isEditing ? "checkmark" : "create-outline"}
            size={20}
            color="#3B82F6"
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarSection}>
            <TouchableOpacity 
              onPress={pickImage} 
              disabled={isUploading}
              style={styles.avatarContainer}
            >
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(displayName || "User").charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={styles.cameraButton}>
                <Ionicons name="camera" size={16} color="#FFF" />
              </View>
            </TouchableOpacity>
            <Text style={styles.changePhotoText}>
              {isUploading ? "กำลังอัปโหลด..." : "แตะเพื่อเปลี่ยนรูป"}
            </Text>
            <View style={styles.statusIndicator}>
              <View
                style={[styles.statusDot, { backgroundColor: "#10B981" }]}
              />
              <Text style={styles.statusText}>ออนไลน์</Text>
            </View>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ชื่อ-นามสกุล</Text>
              {isEditing ? (
                <TextInput
                  style={styles.infoInput}
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="กรุณาระบุชื่อ"
                  placeholderTextColor="#9CA3AF"
                />
              ) : (
                <Text style={styles.infoValue}>
                  {displayName || "ไม่ได้ตั้งชื่อ"}
                </Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>อีเมล</Text>
              <Text style={styles.infoValue}>{email || "ไม่ระบุ"}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ตำแหน่ง</Text>
              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: getRoleColor(role) },
                ]}
              >
                <Text style={styles.roleText}>{getRoleText(role)}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>วันที่สมัคร</Text>
              <Text style={styles.infoValue}>{formatDate(createdAt)}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>การตั้งค่า</Text>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => navigation.navigate("Privacy")}
          >
            <View style={styles.actionIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={24}
                color="#3B82F6"
              />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>ความเป็นส่วนตัว</Text>
              <Text style={styles.actionSubtitle}>
                จัดการความเป็นส่วนตัวและความปลอดภัย
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => navigation.navigate("Notification")}
          >
            <View style={styles.actionIcon}>
              <Ionicons
                name="notifications-outline"
                size={24}
                color="#F59E0B"
              />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>การแจ้งเตือน</Text>
              <Text style={styles.actionSubtitle}>
                จัดการการแจ้งเตือนและข่าวสาร
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => navigation.navigate("Settings")}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="settings-outline" size={24} color="#8B5CF6" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>การตั้งค่า</Text>
              <Text style={styles.actionSubtitle}>
                จัดการการตั้งค่าแอปพลิเคชัน
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#FFF" />
          <Text style={styles.logoutText}>ออกจากระบบ</Text>
        </TouchableOpacity>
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
  editButton: {
    padding: 5,
  },
  scrollContent: {
    padding: 20,
  },
  profileCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  avatarContainer: {
    position: "relative",
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  cameraButton: {
    position: "absolute",
    bottom: 10,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  changePhotoText: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "600",
  },
  infoSection: {
    gap: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  infoLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
    color: "#1E293B",
    fontWeight: "600",
    flex: 2,
    textAlign: "right",
  },
  infoInput: {
    fontSize: 16,
    color: "#1E293B",
    fontWeight: "600",
    flex: 2,
    textAlign: "right",
    borderBottomWidth: 1,
    borderBottomColor: "#3B82F6",
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFF",
  },
  actionsSection: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 16,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EF4444",
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF",
    marginLeft: 8,
  },
});
