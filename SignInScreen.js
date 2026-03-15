import { Ionicons } from "@expo/vector-icons";
import {
    Image,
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

export default function SignInScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex1}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>Account Setting</Text>
            </View>
            <View style={styles.headerPlaceholder} />
          </View>

          {/* Logo & Title */}
          <View style={styles.logoContainer}>
            <Image
              source={require("../../img/3.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.titleBlue}>PNVC</Text>
            <Text style={styles.titleDark}>Account Setting</Text>
          </View>

          {/* Inputs */}
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <TextInput
                style={styles.input}
                placeholder="ชื่อ-นามสกุล"
                placeholderTextColor="#A0A0A0"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Employee ID{"\n"}(IP)</Text>
              <TextInput
                style={styles.input}
                placeholder="รหัสพนักงาน"
                placeholderTextColor="#A0A0A0"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email{"\n"}Address</Text>
              <TextInput
                style={styles.input}
                placeholder="อีเมลสำหรับติดต่อ"
                placeholderTextColor="#A0A0A0"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone{"\n"}Number</Text>
              <TextInput
                style={styles.input}
                placeholder="เบอร์โทรศัพท์"
                placeholderTextColor="#A0A0A0"
                keyboardType="phone-pad"
              />
            </View>

            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => navigation.navigate("Login")}
            >
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  flex1: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 30,
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitleContainer: {
    alignItems: "center",
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 10,
  },
  headerPlaceholder: {
    width: 34,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
  },
  titleBlue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2B6BF3",
    marginBottom: 5,
  },
  titleDark: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A294A",
  },
  formContainer: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 12,
    color: "#6B7A99",
    marginBottom: 5,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8ECF4",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
  },
  nextButton: {
    backgroundColor: "#001E6C",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 20,
  },
  nextButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
