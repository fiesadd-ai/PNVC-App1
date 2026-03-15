import { Ionicons } from "@expo/vector-icons";
import { push, ref, serverTimestamp } from "firebase/database";
import React, { useState } from "react";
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
import { realtimeDb } from "../firebase";

export default function CreateVoteScreen({ navigation }) {
  const [topic, setTopic] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [type, setType] = useState("multichoice"); // or 'binary'
  const [options, setOptions] = useState(["", ""]); // For multichoice

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, ""]);
    }
  };

  const updateOption = (text, index) => {
    const newOpts = [...options];
    newOpts[index] = text;
    setOptions(newOpts);
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      const newOpts = options.filter((_, i) => i !== index);
      setOptions(newOpts);
    }
  };

  const handleSubmit = async () => {
    if (!topic.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณาระบุหัวข้อโหวต");
      return;
    }
    if (!dateRange.trim()) {
      Alert.alert("ข้อผิดพลาด", "กรุณาระบุระยะเวลา (เช่น 01-15 เม.ย.)");
      return;
    }

    const payload = {
      title: topic,
      date: dateRange,
      type: type,
      totalVotes: 0,
      createdAt: serverTimestamp(),
    };

    if (type === "multichoice") {
      const validOptions = options.filter((opt) => opt.trim());
      if (validOptions.length < 2) {
        Alert.alert("ข้อผิดพลาด", "กรุณาระบุตัวเลือกอย่างน้อย 2 ตัวเลือก");
        return;
      }
      payload.options = validOptions.map((opt, i) => ({
        id: (i + 1).toString(),
        text: opt,
        votes: 0,
      }));
    } else {
      // Binary option defaults are usually join/not join
      payload.yesVotes = 0;
      payload.noVotes = 0;
    }

    try {
      const db = realtimeDb;
      const votesRef = ref(db, "votes");
      await push(votesRef, payload);
      Alert.alert("สำเร็จ!", "สร้างโหวตใหม่เรียบร้อยแล้ว", [
        { text: "ตกลง", onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      console.error(e);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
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
        <Text style={styles.headerTitle}>สร้างโหวตใหม่</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.label}>
            หัวข้อโหวต <Text style={styles.req}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="เช่น กิจกรรมรับน้องปี 2568"
            value={topic}
            onChangeText={setTopic}
          />

          <Text style={styles.label}>
            ระยะเวลา <Text style={styles.req}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="เช่น 01 - 10 พ.ค. 2568"
            value={dateRange}
            onChangeText={setDateRange}
          />

          <Text style={styles.label}>
            ประเภทการโหวต <Text style={styles.req}>*</Text>
          </Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={[
                styles.typeBtn,
                type === "multichoice" && styles.typeBtnActive,
              ]}
              onPress={() => setType("multichoice")}
            >
              <Ionicons
                name="list"
                size={20}
                color={type === "multichoice" ? "#2C6BED" : "#64748B"}
              />
              <Text
                style={[
                  styles.typeText,
                  type === "multichoice" && styles.typeTextActive,
                ]}
              >
                หลายตัวเลือก
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeBtn,
                type === "binary" && styles.typeBtnActive,
              ]}
              onPress={() => setType("binary")}
            >
              <Ionicons
                name="git-compare"
                size={20}
                color={type === "binary" ? "#2C6BED" : "#64748B"}
              />
              <Text
                style={[
                  styles.typeText,
                  type === "binary" && styles.typeTextActive,
                ]}
              >
                เห็นด้วย/ไม่เห็นด้วย
              </Text>
            </TouchableOpacity>
          </View>

          {type === "multichoice" && (
            <View style={styles.optionsSection}>
              <Text style={styles.label}>ตัวเลือก</Text>
              {options.map((opt, idx) => (
                <View key={idx} style={styles.optRow}>
                  <View style={styles.optIndexBox}>
                    <Text style={styles.optIndex}>{idx + 1}</Text>
                  </View>
                  <TextInput
                    style={styles.optInput}
                    placeholder={`ตัวเลือกที่ ${idx + 1}`}
                    value={opt}
                    onChangeText={(t) => updateOption(t, idx)}
                  />
                  {options.length > 2 && (
                    <TouchableOpacity
                      onPress={() => removeOption(idx)}
                      style={styles.removeBtn}
                    >
                      <Ionicons name="close-circle" size={24} color="#EF4444" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              {options.length < 5 && (
                <TouchableOpacity
                  style={styles.addOptBtn}
                  onPress={handleAddOption}
                >
                  <Ionicons name="add" size={20} color="#2C6BED" />
                  <Text style={styles.addOptText}>เพิ่มตัวเลือก</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>สร้างและเผยแพร่โหวต</Text>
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
  card: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 30,
  },
  label: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 10,
    marginTop: 15,
  },
  req: { color: "#EF4444" },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    color: "#0F172A",
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    marginHorizontal: 5,
  },
  typeBtnActive: {
    borderColor: "#2C6BED",
    backgroundColor: "#EFF6FF",
  },
  typeText: {
    marginLeft: 8,
    fontWeight: "600",
    color: "#64748B",
    fontSize: 13,
  },
  typeTextActive: {
    color: "#2C6BED",
  },
  optionsSection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  optRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  optIndexBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  optIndex: { fontWeight: "bold", color: "#64748B" },
  optInput: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
  },
  removeBtn: { padding: 5, marginLeft: 5 },
  addOptBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#BAE6FD",
    borderRadius: 12,
    marginTop: 5,
    backgroundColor: "#F0F9FF",
  },
  addOptText: {
    color: "#0284C7",
    fontWeight: "bold",
    marginLeft: 8,
  },
  submitBtn: {
    backgroundColor: "#10B981",
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#10B981",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  submitBtnText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
