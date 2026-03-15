import { Ionicons } from "@expo/vector-icons";
import { onValue, ref, runTransaction } from "firebase/database";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { usePoints } from "../context/PointsContext";
import { useUserAuth } from "../context/UserAuthContext";
import { useVoteContext } from "../context/VoteContext";
import { realtimeDb } from "../firebase";

const { width } = Dimensions.get("window");

export default function VoteDetail({ navigation, route }) {
  const [choice, setChoice] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const { addPoints } = usePoints();
  const { user, isAdmin } = useUserAuth();
  const { recordVote } = useVoteContext();

  useEffect(() => {
    const id = route?.params?.id;
    if (!id) {
      setLoading(false);
      return;
    }

    const db = realtimeDb;
    const itemRef = ref(db, `votes/${id}`);
    const unsub = onValue(itemRef, (snap) => {
      setItem(snap.val() || null);
      setLoading(false);
    });
    return () => unsub();
  }, [route?.params?.id]);

  const handleVote = async () => {
    if (!choice || voting) return;

    // Optimistic UI: Update immediately
    const isJoin = choice === "join";
    setVoting(true);

    // Show success modal immediately (optimistic)
    setModalVisible(true);

    const id = route?.params?.id;
    if (id && user && (user.email || user.uid === "admin-hardcoded")) {
      try {
        const db = realtimeDb;

        // Use Vote Context to record vote (handles all Firebase operations)
        const success = await recordVote(
          id,
          choice,
          item?.title || "Unknown Vote",
          user?.email || "admin@gmail.com",
          addPoints, // Pass the addPoints function
        );

        if (success) {
          // Update vote count with increment (atomic operation)
          const countRef = ref(db, `votes/${id}/votesCount`);
          await runTransaction(countRef, (current) => (current || 0) + 1);

          // Grant points for joining (never deduct)
          if (isJoin) {
            addPoints(10);
          }
        }
      } catch (err) {
        console.error("Vote error:", err);
        // Could show error modal here if needed
      } finally {
        setVoting(false);
      }
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2C6BED" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {/* Header Image Section */}
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                item?.image ||
                "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
            }}
            style={styles.headerImage}
          />
          <View style={styles.imageOverlay} />

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Content Section */}
        <View style={styles.contentCard}>
          <View style={styles.dragIndicator} />

          <Text style={styles.title}>{item?.title || "ไม่พบชื่อโครงการ"}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Ionicons name="time-outline" size={16} color="#64748B" />
              <Text style={styles.infoText}>
                {item?.date || "ไม่ระบุระยะเวลา"}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Admin View All Votes Button */}
          {isAdmin() && (
            <TouchableOpacity
              style={styles.adminButton}
              onPress={() =>
                navigation.navigate("ViewAllVotes", {
                  voteId: route?.params?.id,
                })
              }
            >
              <Ionicons name="list-outline" size={20} color="#FFF" />
              <Text style={styles.adminButtonText}>ดูโหวตทั้งหมด (Admin)</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.sectionTitle}>เกี่ยวกับโครงการนี้</Text>
          <Text style={styles.description}>
            {item?.description || "ไม่มีรายละเอียดเพิ่มเติมสำหรับโครงการนี้"}
          </Text>

          <Text style={[styles.sectionTitle, { marginTop: 30 }]}>
            กรุณาเลือกความเห็นของคุณ
          </Text>

          <View style={styles.optionsContainer}>
            {item?.type === "multichoice" ? (
              item?.options?.map((opt, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.optionCard,
                    choice === opt && styles.optionCardActive,
                  ]}
                  onPress={() => setChoice(opt)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.optionIconContainer,
                      choice === opt && styles.optionIconActive,
                    ]}
                  >
                    <Ionicons
                      name={
                        choice === opt ? "radio-button-on" : "radio-button-off"
                      }
                      size={24}
                      color={choice === opt ? "#FFF" : "#2C6BED"}
                    />
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      choice === opt && styles.optionTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <>
                <TouchableOpacity
                  style={[
                    styles.optionCard,
                    choice === "join" && styles.optionCardActive,
                  ]}
                  onPress={() => setChoice("join")}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.optionIconContainer,
                      choice === "join" && styles.optionIconActive,
                    ]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={choice === "join" ? "#FFF" : "#2C6BED"}
                    />
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      choice === "join" && styles.optionTextActive,
                    ]}
                  >
                    เข้าร่วมโครงการ
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.optionCard,
                    choice === "not" && styles.optionCardActiveNot,
                  ]}
                  onPress={() => setChoice("not")}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.optionIconContainer,
                      choice === "not" && styles.optionIconActiveNot,
                    ]}
                  >
                    <Ionicons
                      name="close-circle"
                      size={24}
                      color={choice === "not" ? "#FFF" : "#64748B"}
                    />
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      choice === "not" && styles.optionTextActiveNot,
                    ]}
                  >
                    ไม่เข้าร่วม
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[
            styles.voteButton,
            (!choice || voting) && styles.voteButtonDisabled,
          ]}
          onPress={handleVote}
          disabled={!choice || voting}
        >
          {voting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.voteButtonText}>ส่งผลการโหวต</Text>
              <Ionicons
                name="send"
                size={18}
                color="#FFF"
                style={{ marginLeft: 8 }}
              />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Modern Success Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIconContainer}>
              <Ionicons
                name={
                  choice === "join" ? "checkmark-done-circle" : "close-circle"
                }
                size={80}
                color={choice === "join" ? "#10B981" : "#EF4444"}
              />
            </View>
            <Text style={styles.modalTitle}>
              {choice === "join" ? "โหวตสำเร็จ!" : "โหวตสำเร็จ!"}
            </Text>
            <Text style={styles.modalSub}>
              {choice === "join"
                ? `คุณเลือก "${choice}" รับ 10 คะแนน!`
                : `คุณเลือก "${choice}" ไม่ได้รับคะแนน`}
            </Text>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                setModalVisible(false);
                navigation.navigate("Vote");
              }}
            >
              <Text style={styles.closeBtnText}>กลับไปที่หน้ารายการ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF",
  },
  imageContainer: {
    height: 300,
    width: "100%",
  },
  headerImage: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  contentCard: {
    marginTop: -30,
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 25,
    paddingTop: 15,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 25,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E293B",
    lineHeight: 32,
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  infoBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#64748B",
    marginLeft: 6,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 10,
  },
  adminButton: {
    backgroundColor: "#10B981",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginVertical: 15,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  adminButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  description: {
    fontSize: 15,
    color: "#475569",
    lineHeight: 24,
  },
  optionsContainer: {
    marginTop: 15,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  optionCardActive: {
    borderColor: "#2C6BED",
    backgroundColor: "#F0F7FF",
  },
  optionCardActiveNot: {
    borderColor: "#64748B",
    backgroundColor: "#F8FAFC",
  },
  optionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F0F7FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  optionIconActive: {
    backgroundColor: "#2C6BED",
  },
  optionIconActiveNot: {
    backgroundColor: "#64748B",
  },
  optionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#64748B",
  },
  optionTextActive: {
    color: "#2C6BED",
  },
  optionTextActiveNot: {
    color: "#1E293B",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 25,
    paddingBottom: Platform.OS === "ios" ? 40 : 30,
    paddingTop: 15,
    backgroundColor: "#F8FAFC",
    borderTopWidth: 1,
    borderColor: "#F1F5F9",
  },
  voteButton: {
    backgroundColor: "#2C6BED",
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#2C6BED",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  voteButtonDisabled: {
    backgroundColor: "#D1D9E6",
    shadowOpacity: 0,
  },
  voteButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  modalContent: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 32,
    padding: 30,
    alignItems: "center",
  },
  successIconContainer: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 10,
  },
  modalSub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 25,
  },
  closeBtn: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
  },
  closeBtnText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  userVoteSummaryBox: {
    backgroundColor: "#F0FDF4",
    borderWidth: 2,
    borderColor: "#10B981",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    marginBottom: 20,
    alignItems: "center",
  },
  userVoteSummaryLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10B981",
    marginBottom: 4,
  },
  userVoteSummaryCount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#065F46",
  },
});
