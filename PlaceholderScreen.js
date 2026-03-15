import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function PlaceholderScreen({ route, navigation }) {
  const { title, icon, iconFamily, color } = route.params;
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1A294A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.body}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: (color || "#2B6BF3") + "18" },
          ]}
        >
          {iconFamily === "FontAwesome5" ? (
            <FontAwesome5 name={icon} size={48} color={color || "#2B6BF3"} />
          ) : (
            <Ionicons name={icon} size={48} color={color || "#2B6BF3"} />
          )}
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>หน้านี้กำลังอยู่ในระหว่างการพัฒนา</Text>
        <Text style={styles.subtext}>Coming Soon</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FB" },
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
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1A294A" },
  body: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1A294A",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7A99",
    textAlign: "center",
    marginBottom: 6,
  },
  subtext: { fontSize: 13, color: "#A0A0A0" },
});
