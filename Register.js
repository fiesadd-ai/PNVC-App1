import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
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
import { useUserAuth } from "../context/UserAuthContext";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signUp, loading: authLoading, clearError } = useUserAuth();
  const navigation = useNavigation();
  const topOffset =
    Platform.OS === "android" ? (StatusBar.currentHeight || 24) + 8 : 10;

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [authLoading]);

  const handleRegister = async () => {
    setError("");

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    if (username.length < 3) {
      setError("ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร");
      return;
    }

    if (password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }

    try {
      setLoading(true);
      const result = await signUp(username, email, password, "user");

      if (result.success) {
        clearError();
        Alert.alert("สมัครสมาชิกสำเร็จ", "คุณสามารถเข้าสู่ระบบได้เลย", [
          { text: "ตกลง", onPress: () => navigation.navigate("Login") },
        ]);
      } else {
        setError(result.error || "Registration failed");
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex1}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.header, { top: topOffset }]}>
            <TouchableOpacity
              onPress={() => navigation.navigate("Main")}
              style={styles.backButton}
            >
              <Text style={styles.backText}>‹ ย้อนกลับ</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.logoContainer}>
            <Image
              source={require("../../img/3.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>สมัครสมาชิก</Text>
            <Text style={styles.subtitle}>
              สร้างบัญชีใหม่เพื่อเข้าใช้งานระบบ
            </Text>
          </View>

          <View style={styles.formContainer}>
            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ชื่อผู้ใช้ (Username)</Text>
              <TextInput
                style={styles.input}
                placeholder="ระบุชื่อผู้ใช้ของคุณ"
                placeholderTextColor="#A0A0A0"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>อีเมล (Email)</Text>
              <TextInput
                style={styles.input}
                placeholder="ระบุอีเมลของคุณ"
                placeholderTextColor="#A0A0A0"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>รหัสผ่าน (Password)</Text>
              <TextInput
                style={styles.input}
                placeholder="ระบุรหัสผ่านของคุณ"
                placeholderTextColor="#A0A0A0"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>ยืนยันรหัสผ่าน</Text>
              <TextInput
                style={styles.input}
                placeholder="ยืนยันรหัสผ่านอีกครั้ง"
                placeholderTextColor="#A0A0A0"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={[
                styles.registerButton,
                loading && styles.registerButtonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.registerButtonText}>
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  "สมัครสมาชิก"
                )}
              </Text>
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <Text style={styles.dividerText}>หรือ</Text>
            </View>

            <TouchableOpacity style={styles.googleButton}>
              <Image
                source={{
                  uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/c1/Google_%22G%22_logo.svg/1024px-Google_%22G%22_logo.svg.png",
                }}
                style={styles.googleIcon}
              />
              <Text style={styles.googleButtonText}>สมัครด้วย Google</Text>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>มีบัญชีอยู่แล้ว? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.loginLink}>เข้าสู่ระบบ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  flex1: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    position: "absolute",
    left: 10,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    color: "#0766f7",
    fontSize: 16,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  formContainer: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    color: "#555",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    backgroundColor: "#F9F9F9",
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 14,
    color: "#333",
  },
  registerButton: {
    backgroundColor: "#2C6BED",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 30,
  },
  registerButtonDisabled: {
    backgroundColor: "#A0A0A0",
  },
  registerButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  dividerContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  dividerText: {
    color: "#A0A0A0",
    fontSize: 13,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 10,
    paddingVertical: 14,
    marginBottom: 40,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleButtonText: {
    color: "#555",
    fontSize: 15,
    fontWeight: "500",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "auto",
  },
  loginText: {
    color: "#666",
    fontSize: 14,
  },
  loginLink: {
    color: "#2C6BED",
    fontSize: 14,
    fontWeight: "bold",
  },
  error: {
    color: "#c00",
    marginBottom: 12,
    textAlign: "center",
  },
});

export default Register;
