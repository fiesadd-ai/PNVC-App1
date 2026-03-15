import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
    Linking,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";

export default function PlaceScreen({ navigation }) {
  const mapRef = useRef(null);
  const [region, setRegion] = useState({
    latitude: 6.8682, // PNVC Pattani coordinate
    longitude: 101.2501,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  const pnvcLocation = {
    latitude: 6.8682,
    longitude: 101.2501,
  };

  const address = "10 ถนนหนองจิก ตำบลสะบารัง, ปัตตานี, ประเทศไทย 94000";

  const handleOpenMap = () => {
    const url = Platform.select({
      ios: `maps:0,0?q=${address}`,
      android: `geo:0,0?q=${address}`,
    });
    Linking.openURL(url);
  };

  const handleGetDirections = () => {
    const url = Platform.select({
      ios: `maps:0,0?q=daddr${pnvcLocation.latitude},${pnvcLocation.longitude}`,
      android: `google.navigation:q=${pnvcLocation.latitude},${pnvcLocation.longitude}`,
    });
    Linking.openURL(url);
  };

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          ...region,
          latitudeDelta: region.latitudeDelta * 0.5,
          longitudeDelta: region.longitudeDelta * 0.5,
        },
        1000,
      );
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          ...region,
          latitudeDelta: region.latitudeDelta * 2,
          longitudeDelta: region.longitudeDelta * 2,
        },
        1000,
      );
    }
  };

  const handleResetToPNVC = () => {
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: pnvcLocation.latitude,
          longitude: pnvcLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );
    }
  };

  const handleRegionChange = (newRegion) => {
    setRegion(newRegion);
  };

  const handleMapReady = () => {
    console.log("Map is ready!");
    setMapReady(true);
    setMapError(false);
  };

  const handleMapError = (error) => {
    console.log("Map error:", error);
    setMapError(true);
  };

  useEffect(() => {
    console.log("PlaceScreen mounted, setting up map...");
  }, []);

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

        <Text style={styles.headerTitle}>ที่อยู่อาคาร</Text>

        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.addressCard}>
            <View style={styles.iconBox}>
              <Ionicons name="location" size={24} color="#2C6BED" />
            </View>

            <View style={styles.addressInfo}>
              <Text style={styles.addressLabel}>สำนักงานใหญ่ PNVC</Text>

              <Text style={styles.addressText}>{address}</Text>
            </View>
          </View>

          <Text style={styles.mapTitle}>แผนที่แบบโต้ตอบ</Text>

          {/* Enhanced Interactive Map */}
          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              style={styles.mapFrame}
              initialRegion={{
                latitude: 6.8682,
                longitude: 101.2501,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              onMapReady={handleMapReady}
              onMapError={handleMapError}
              showsUserLocation={true}
              showsMyLocationButton={true}
              showsCompass={true}
              showsScale={true}
              showsBuildings={true}
              showsTraffic={true}
              zoomEnabled={true}
              scrollEnabled={true}
              rotateEnabled={true}
              pitchEnabled={true}
              toolbarEnabled={true}
              loadingEnabled={true}
              loadingBackgroundColor="#F8FAFC"
              loadingIndicatorColor="#2C6BED"
              mapType="standard"
              minZoomLevel={1}
              maxZoomLevel={20}
            >
              <Marker
                coordinate={{
                  latitude: 6.8682,
                  longitude: 101.2501,
                }}
                title="สำนักงานใหญ่ PNVC"
                description="วิทยาลัยชุมนาคมอิสลาม ปัตตานี"
                pinColor="#2C6BED"
              />
            </MapView>

            {/* Loading Indicator */}
            {!mapReady && !mapError && (
              <View style={styles.loadingOverlay}>
                <Text style={styles.loadingText}>กำลังโหลดแผนที่...</Text>
              </View>
            )}

            {/* Error Display */}
            {mapError && (
              <View style={styles.errorOverlay}>
                <Ionicons name="warning" size={24} color="#EF4444" />
                <Text style={styles.errorText}>ไม่สามารถโหลดแผนที่ได้</Text>
                <Text style={styles.errorSubText}>
                  กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต
                </Text>
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={() => setMapError(false)}
                >
                  <Text style={styles.retryText}>ลองใหม่</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Map Control Buttons */}
            <View style={styles.mapControls}>
              <TouchableOpacity
                style={styles.controlBtn}
                onPress={handleZoomIn}
              >
                <Ionicons name="add" size={20} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.controlBtn}
                onPress={handleZoomOut}
              >
                <Ionicons name="remove" size={20} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.controlBtn}
                onPress={handleResetToPNVC}
              >
                <Ionicons name="location" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>

            {/* Map Action Buttons */}
            <View style={styles.mapActions}>
              <TouchableOpacity
                style={styles.mapActionBtn}
                onPress={handleGetDirections}
              >
                <Ionicons name="navigate" size={16} color="#FFF" />
                <Text style={styles.mapActionText}>นำทาง</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.mapActionBtn}
                onPress={handleOpenMap}
              >
                <Ionicons name="map" size={16} color="#FFF" />
                <Text style={styles.mapActionText}>แผนที่</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={20} color="#64748B" />

              <Text style={styles.infoValue}>073-xxx-xxxx</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={20} color="#64748B" />

              <Text style={styles.infoValue}>เปิดทำการ: 08:30 - 16:30 น.</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.mainActionBtn}
            onPress={handleGetDirections}
          >
            <Ionicons
              name="navigate"
              size={20}
              color="#FFF"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.mainActionText}>นำทางตอนนี้</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { flex: 1 },

  header: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    paddingHorizontal: 20,

    paddingVertical: 15,

    backgroundColor: "#FFF",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },

  backBtn: { padding: 8 },

  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },

  scrollContent: { padding: 25 },

  addressCard: {
    flexDirection: "row",

    backgroundColor: "#FFF",

    padding: 20,

    borderRadius: 24,

    marginBottom: 30,

    elevation: 4,

    shadowColor: "#000",

    shadowOpacity: 0.05,

    shadowRadius: 10,
  },

  iconBox: {
    width: 48,

    height: 48,

    borderRadius: 14,

    backgroundColor: "#E0F2FE",

    justifyContent: "center",

    alignItems: "center",

    marginRight: 15,
  },

  addressInfo: { flex: 1 },

  addressLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 4,
  },

  addressText: { fontSize: 14, color: "#64748B", lineHeight: 20 },

  mapTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 15,
  },

  mapContainer: {
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 15,
    marginBottom: 30,
    width: "100%",
    height: 350,
  },

  mapFrame: {
    width: "100%",
    height: 350,
    position: "relative",
  },

  mapMock: { flex: 1, backgroundColor: "#F1F5F9" },

  gridLine: { position: "absolute", backgroundColor: "#E2E8F0" },

  pinWrapper: { position: "absolute", alignItems: "center" },

  pinShadow: {
    width: 20,
    height: 6,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 10,
    position: "absolute",
    bottom: 0,
  },

  roadText: {
    position: "absolute",
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
  },

  openMapBtn: {
    position: "absolute",

    top: 15,

    left: 15,

    backgroundColor: "#2C6BED",

    flexDirection: "row",

    alignItems: "center",

    paddingHorizontal: 12,

    paddingVertical: 8,

    borderRadius: 8,

    elevation: 4,
  },

  openMapBtnText: { color: "#FFF", fontSize: 12, fontWeight: "bold" },

  mapControls: {
    position: "absolute",

    bottom: 15,

    right: 15,

    backgroundColor: "#FFF",

    borderRadius: 8,

    padding: 5,

    elevation: 4,
  },

  controlBtn: {
    width: 40,
    height: 40,
    backgroundColor: "#2C6BED",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 5,
  },

  mapActions: {
    position: "absolute",
    top: 15,
    left: 15,
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 5,
    elevation: 4,
  },

  mapActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2C6BED",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 5,
  },

  mapActionText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 4,
  },

  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(248, 250, 252, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
  },

  errorOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(248, 250, 252, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  errorText: {
    fontSize: 16,
    color: "#EF4444",
    fontWeight: "500",
    marginTop: 10,
    marginBottom: 8,
    textAlign: "center",
  },

  errorSubText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 15,
    paddingHorizontal: 20,
  },

  retryBtn: {
    backgroundColor: "#2C6BED",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },

  retryText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },

  infoSection: { marginBottom: 30 },

  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },

  infoValue: { fontSize: 15, color: "#475569", marginLeft: 12 },

  mainActionBtn: {
    backgroundColor: "#2C6BED",

    borderRadius: 16,

    paddingVertical: 18,

    alignItems: "center",
  },

  mainActionText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
