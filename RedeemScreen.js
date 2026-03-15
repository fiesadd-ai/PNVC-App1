import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { usePoints } from "../context/PointsContext";
import { useUserAuth } from "../context/UserAuthContext";

const REWARDS = [
  { id: 1, title: "ส่วนลดร้านกาแฟ 10 บาท", cost: 10, icon: "coffee" },
  { id: 2, title: "ฟรีสมุดโน้ตวิทยาลัย", cost: 20, icon: "book-open-variant" },
  { id: 3, title: "บัตรรับประทานอาหาร 50 บาท", cost: 50, icon: "food" },
  { id: 4, title: "เสื้อยืด PNVC Limited", cost: 100, icon: "tshirt-crew" },
];

export default function RedeemScreen({ navigation }) {
  const { points: currentPoints, subtractPoints } = usePoints();
  const { user } = useUserAuth();

  const handleRedeem = async (reward) => {
    if (currentPoints >= reward.cost) {
      await subtractPoints(reward.cost, user?.email || "admin@gmail.com");
      Alert.alert(
        "แลกรางวัลสำเร็จ!",
        `คุณได้แลก ${reward.title} โดยใช้แต้มไป ${reward.cost} คะแนน`,
        [{ text: "ตกลง" }],
      );
    } else {
      Alert.alert(
        "แต้มไม่เพียงพอ",
        `คุณต้องการแต้ม ${reward.cost} คะแนน แต่มีเพียง ${currentPoints} คะแนน`,
        [{ text: "ตกลง" }],
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1A294A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>แลกรางวัล</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Points Display */}
        <View style={styles.pointsBanner}>
          <Ionicons name="star" size={22} color="#FFD700" />
          <Text style={styles.pointsBannerText}>แต้มของคุณ: </Text>
          <Text style={styles.pointsBannerValue}>{currentPoints} คะแนน</Text>
        </View>

        {/* Rewards List */}
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>รางวัลที่สามารถแลกได้</Text>
          {REWARDS.map((reward) => {
            const canRedeem = currentPoints >= reward.cost;
            return (
              <View key={reward.id} style={styles.rewardCard}>
                <View
                  style={[
                    styles.rewardIconBg,
                    canRedeem && styles.rewardIconBgActive,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={reward.icon}
                    size={30}
                    color={canRedeem ? "#2B6BF3" : "#AAA"}
                  />
                </View>
                <View style={styles.rewardInfo}>
                  <Text style={styles.rewardTitle}>{reward.title}</Text>
                  <Text
                    style={[
                      styles.rewardCost,
                      !canRedeem && styles.rewardCostDisabled,
                    ]}
                  >
                    {reward.cost} คะแนน
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.redeemButton,
                    !canRedeem && styles.redeemButtonDisabled,
                  ]}
                  disabled={!canRedeem}
                  onPress={() => handleRedeem(reward)}
                >
                  <Text style={styles.redeemButtonText}>
                    {canRedeem ? "แลก" : "ไม่พอ"}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingTop: 20,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A294A",
  },
  pointsBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#001E6C",
    paddingVertical: 14,
    margin: 16,
    borderRadius: 14,
  },
  pointsBannerText: {
    color: "#E0F2FE",
    fontSize: 15,
    marginLeft: 8,
  },
  pointsBannerValue: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "bold",
  },
  content: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 14,
  },
  rewardCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  rewardIconBg: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  rewardIconBgActive: {
    backgroundColor: "#E6EFFF",
  },
  rewardInfo: {
    flex: 1,
  },
  rewardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  rewardCost: {
    fontSize: 13,
    color: "#FF9800",
    fontWeight: "600",
  },
  rewardCostDisabled: {
    color: "#AAA",
  },
  redeemButton: {
    backgroundColor: "#2B6BF3",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  redeemButtonDisabled: {
    backgroundColor: "#DDD",
  },
  redeemButtonText: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "bold",
  },
});
