import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useScheduling } from "../context/SchedulingContext";
import { useUserAuth } from "../context/UserAuthContext";

// Get Thailand timezone date
const getThailandDate = () => {
  const now = new Date();
  // Convert to Thailand timezone (UTC+7)
  const thailandTime = new Date(
    now.getTime() + 7 * 60 * 60 * 1000 + now.getTimezoneOffset() * 60 * 1000,
  );
  return thailandTime;
};

export default function AddExamScreen({ navigation, route }) {
  const { user } = useUserAuth();
  const { addExam, updateExam } = useScheduling();
  const editingExam = route?.params?.exam;

  const [examData, setExamData] = useState({
    title: editingExam?.title || "",
    subject: editingExam?.subject || "",
    date: editingExam?.date ? new Date(editingExam.date) : getThailandDate(),
    time: editingExam?.time || "09:00",
    duration: editingExam?.duration || "2",
    room: editingExam?.room || "",
    description: editingExam?.description || "",
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  // Update current time display
  const [currentTime, setCurrentTime] = useState(getThailandDate());

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(getThailandDate());
    };

    // Update immediately
    updateTime();

    // Set up interval for real-time updates
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      setExamData((prev) => ({ ...prev, date: selectedDate }));
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === "ios");
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, "0");
      const minutes = selectedTime.getMinutes().toString().padStart(2, "0");
      setExamData((prev) => ({ ...prev, time: `${hours}:${minutes}` }));
    }
  };

  const validateExamData = () => {
    if (!examData.title.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณากรอกชื่อการสอบ");
      return false;
    }
    if (!examData.subject.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณากรอกรายวิชา");
      return false;
    }
    if (!examData.room.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณากรอกห้องสอบ");
      return false;
    }
    if (!examData.duration || examData.duration <= 0) {
      Alert.alert("ข้อผิดพลาด", "กรุณาระบุระยะเวลาสอบที่ถูกต้อง");
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateExamData()) return;

    if (!user || (!user?.email && user.uid !== "admin-hardcoded")) {
      Alert.alert("ข้อผิดพลาด", "กรุณาเข้าสู่ระบบก่อนจัดตารางสอบ");
      return;
    }

    setLoading(true);

    try {
      const examToSave = {
        ...examData,
        date: examData.date.toISOString(),
        teacherName: user.displayName || "Teacher",
      };

      let success;
      if (editingExam) {
        success = await updateExam(editingExam.id, examToSave, user?.email);
      } else {
        success = await addExam(examToSave, user?.email);
      }

      if (success) {
        Alert.alert(
          "สำเร็จ",
          editingExam
            ? "อัปเดตตารางสอบเรียบร้อยแล้ว"
            : "จัดตารางสอบเรียบร้อยแล้ว",
          [
            {
              text: "ตกลง",
              onPress: () => navigation.goBack(),
            },
          ],
        );
      } else {
        Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกตารางสอบได้ กรุณาลองใหม่");
      }
    } catch (error) {
      Alert.alert("ข้อผิดพลาด", "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {editingExam ? "แก้ไขตารางสอบ" : "จัดตารางสอบ"}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Current Time Display */}
        <View style={styles.currentTimeDisplay}>
          <Ionicons name="time-outline" size={16} color="#3B82F6" />
          <Text style={styles.currentTimeText}>
            {currentTime.toLocaleString("th-TH", {
              timeZone: "Asia/Bangkok",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            })}{" "}
            น. (เวลาประเทศไทย)
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.form}>
            {/* Exam Title */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>ชื่อการสอบ *</Text>
              <TextInput
                style={styles.input}
                value={examData.title}
                onChangeText={(text) =>
                  setExamData((prev) => ({ ...prev, title: text }))
                }
                placeholder="เช่น สอบกลางภาค วิชาคณิตศาสตร์"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Subject */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>รายวิชา *</Text>
              <TextInput
                style={styles.input}
                value={examData.subject}
                onChangeText={(text) =>
                  setExamData((prev) => ({ ...prev, subject: text }))
                }
                placeholder="เช่น คณิตศาสตร์"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>วันที่สอบ *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color="#64748B" />
                <Text style={styles.dateText}>
                  {examData.date.toLocaleDateString("th-TH", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Time */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>เวลาเริ่มสอบ *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time-outline" size={20} color="#64748B" />
                <Text style={styles.dateText}>{examData.time} น.</Text>
                <Ionicons name="chevron-forward" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Duration */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>ระยะเวลาสอบ (ชั่วโมง) *</Text>
              <TextInput
                style={styles.input}
                value={examData.duration.toString()}
                onChangeText={(text) =>
                  setExamData((prev) => ({ ...prev, duration: text }))
                }
                placeholder="เช่น 2"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
              />
            </View>

            {/* Room */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>ห้องสอบ *</Text>
              <TextInput
                style={styles.input}
                value={examData.room}
                onChangeText={(text) =>
                  setExamData((prev) => ({ ...prev, room: text }))
                }
                placeholder="เช่น ห้อง 201"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Description */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>รายละเอียดเพิ่มเติม</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={examData.description}
                onChangeText={(text) =>
                  setExamData((prev) => ({ ...prev, description: text }))
                }
                placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับการสอบ..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? "กำลังบันทึก..." : editingExam ? "อัปเดต" : "บันทึก"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Date Picker */}
        {showDatePicker && (
          <DateTimePicker
            value={examData.date}
            mode="date"
            display="default"
            onChange={handleDateChange}
            minimumDate={new Date()}
            style={styles.picker}
          />
        )}

        {/* Time Picker */}
        {showTimePicker && (
          <DateTimePicker
            value={new Date(`2000-01-01T${examData.time}:00`)}
            mode="time"
            display="default"
            onChange={handleTimeChange}
            style={styles.picker}
          />
        )}
      </KeyboardAvoidingView>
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
    paddingVertical: 15,
    backgroundColor: "#FFF",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    flex: 1,
    textAlign: "center",
  },
  currentTimeDisplay: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
    padding: 8,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 8,
  },
  currentTimeText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500",
    marginLeft: 4,
  },
  scrollContent: {
    padding: 20,
  },
  form: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: "#1F2937",
    backgroundColor: "#F9FAFB",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#F9FAFB",
  },
  dateText: {
    fontSize: 16,
    color: "#1F2937",
  },
  saveButton: {
    backgroundColor: "#3B82F6",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  saveButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  picker: {
    marginVertical: 20,
  },
});
