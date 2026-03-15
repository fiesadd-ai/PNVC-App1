import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import React, { useRef, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function CameraScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState("back");
  const [flash, setFlash] = useState("off");
  const [lastPhoto, setLastPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const cameraRef = useRef(null);

  // Safe camera initialization
  const initializeCamera = () => {
    try {
      setCameraError(null);
    } catch (error) {
      console.log("Camera initialization error:", error);
      setCameraError("Camera initialization failed");
    }
  };

  // Open device gallery
  const openGallery = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("ต้องการสิทธิ์", "กรุณาอนุญาตให้แอปเข้าถึงคลังภาพ");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });
      if (!result.canceled) {
        setLastPhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.log("Gallery error:", error);
      Alert.alert("ข้อผิดพลาด", "ไม่สามารถเปิดคลังภาพได้");
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={80} color="#64748B" />
          <Text style={styles.permissionText}>กำลังตรวจสอบสิทธิ์...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerBtn}
          >
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Camera</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={80} color="#94A3B8" />
          <Text style={styles.permissionTitle}>ต้องการสิทธิ์ใช้กล้อง</Text>
          <Text style={styles.permissionSub}>
            กรุณาอนุญาตให้แอปเข้าถึงกล้องเพื่อถ่ายภาพได้
          </Text>
          <TouchableOpacity
            style={styles.permissionBtn}
            onPress={requestPermission}
          >
            <Ionicons name="camera" size={20} color="#FFF" />
            <Text style={styles.permissionBtnText}>อนุญาตให้เข้าถึงกล้อง</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current && !isLoading) {
      try {
        setIsLoading(true);
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.85,
          skipProcessing: false,
        });
        setLastPhoto(photo.uri);
        setIsLoading(false);
      } catch (err) {
        setIsLoading(false);
        console.log("Camera take picture error:", err);
        Alert.alert("ข้อผิดพลาด", "ไม่สามารถถ่ายภาพได้ในขณะนี้");
      }
    }
  };

  const toggleFacing = () =>
    setFacing((f) => (f === "back" ? "front" : "back"));
  const toggleFlash = () =>
    setFlash((f) => (f === "off" ? "on" : f === "on" ? "auto" : "off"));
  const flashIcon =
    flash === "off" ? "flash-off" : flash === "on" ? "flash" : "flash-outline";

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Camera</Text>
        <TouchableOpacity style={styles.headerBtn} onPress={toggleFlash}>
          <Ionicons name={flashIcon} size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Camera View */}
      <CameraView
        style={styles.camera}
        facing={facing}
        flash={flash}
        ref={cameraRef}
        enableTorch={flash === "on"}
        mode="picture"
      >
        {/* Grid Overlay */}
        <View style={styles.gridOverlay} pointerEvents="none">
          <View
            style={[styles.gridLine, { top: "33%", width: "100%", height: 1 }]}
          />
          <View
            style={[styles.gridLine, { top: "66%", width: "100%", height: 1 }]}
          />
          <View
            style={[styles.gridLine, { left: "33%", height: "100%", width: 1 }]}
          />
          <View
            style={[styles.gridLine, { left: "66%", height: "100%", width: 1 }]}
          />
        </View>

        {/* Focus Box Decoration */}
        <View style={styles.focusBox} pointerEvents="none">
          <View
            style={[
              styles.focusCorner,
              { top: 0, left: 0, borderLeftWidth: 3, borderTopWidth: 3 },
            ]}
          />
          <View
            style={[
              styles.focusCorner,
              { top: 0, right: 0, borderRightWidth: 3, borderTopWidth: 3 },
            ]}
          />
          <View
            style={[
              styles.focusCorner,
              { bottom: 0, left: 0, borderLeftWidth: 3, borderBottomWidth: 3 },
            ]}
          />
          <View
            style={[
              styles.focusCorner,
              {
                bottom: 0,
                right: 0,
                borderRightWidth: 3,
                borderBottomWidth: 3,
              },
            ]}
          />
        </View>
      </CameraView>

      {/* Controls Bar */}
      <View style={styles.controls}>
        {/* Gallery Button — large like a thumbnail frame */}
        <TouchableOpacity style={styles.galleryBtn} onPress={openGallery}>
          {lastPhoto ? (
            <Image source={{ uri: lastPhoto }} style={styles.galleryBtnImage} />
          ) : (
            <View style={styles.galleryBtnPlaceholder}>
              <Ionicons name="images" size={30} color="#FFF" />
              <Text style={styles.galleryBtnLabel}>คลัง{"\n"}ภาพ</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Shutter Button */}
        <TouchableOpacity
          style={[styles.shutterBtn, isLoading && { opacity: 0.5 }]}
          onPress={takePicture}
          disabled={isLoading}
        >
          <View style={styles.shutterInner} />
        </TouchableOpacity>

        {/* Flip Camera */}
        <TouchableOpacity style={styles.flipBtn} onPress={toggleFacing}>
          <Ionicons name="camera-reverse-outline" size={34} color="#FFF" />
          <Text style={styles.flipLabel}>
            {facing === "back" ? "กล้องหลัง" : "กล้องหน้า"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: Platform.OS === "android" ? 40 : 15,
    backgroundColor: "rgba(0,0,0,0.6)",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  camera: { flex: 1 },
  gridOverlay: { ...StyleSheet.absoluteFillObject },
  gridLine: { position: "absolute", backgroundColor: "rgba(255,255,255,0.12)" },
  focusBox: {
    position: "absolute",
    width: 180,
    height: 180,
    top: "50%",
    left: "50%",
    marginTop: -90,
    marginLeft: -90,
  },
  focusCorner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: "#FFF",
    borderRadius: 2,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: Platform.OS === "android" ? 95 : 105,
    backgroundColor: "#111",
  },
  // Gallery button — large & visible
  galleryBtn: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: "#1E293B",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  galleryBtnImage: {
    width: 72,
    height: 72,
    borderRadius: 14,
  },
  galleryBtnPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  galleryBtnLabel: {
    color: "#94A3B8",
    fontSize: 11,
    textAlign: "center",
    marginTop: 3,
  },
  shutterBtn: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#FFF",
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#FFF",
  },
  flipBtn: {
    width: 72,
    height: 72,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#1E293B",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  flipLabel: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 3,
    textAlign: "center",
  },
  // Permission screen
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    backgroundColor: "#0F172A",
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    marginTop: 25,
    textAlign: "center",
  },
  permissionSub: {
    fontSize: 14,
    color: "#94A3B8",
    marginTop: 10,
    textAlign: "center",
    lineHeight: 22,
  },
  permissionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0EA5E9",
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 16,
    marginTop: 30,
    gap: 10,
  },
  permissionBtnText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },
  permissionText: { color: "#94A3B8", marginTop: 15, fontSize: 15 },
});
