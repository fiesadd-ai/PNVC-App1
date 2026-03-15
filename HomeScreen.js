import { Ionicons } from "@expo/vector-icons";
import { onValue, ref } from "firebase/database";
import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Image,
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
import {
    CloudAnimation,
    RainAnimation,
    StormAnimation,
} from "../components/WeatherAnimations";
import { usePoints } from "../context/PointsContext";
import { useUserAuth } from "../context/UserAuthContext";
import { useVoteContext } from "../context/VoteContext";
import { useWeather } from "../context/WeatherContext";
import { realtimeDb } from "../firebase";

const { width } = Dimensions.get("window");

const AVATARS = [
  { id: "1", source: require("../../img/1.jpg") },
  { id: "2", source: require("../../img/3.png") },
];

const SERVICES = [
  {
    id: 1,
    name: "Vote",
    icon: "archive-outline",
    color: "#E0F2FE",
    screen: "Vote",
  },
  {
    id: 2,
    name: "Redeem",
    icon: "gift-outline",
    color: "#F0F9FF",
    screen: "Redeem",
  },
  {
    id: 3,
    name: "My Calendar",
    icon: "calendar-outline",
    color: "#ECFDF5",
    screen: "Calendar",
  },
  {
    id: 4,
    name: "Place",
    icon: "location-outline",
    color: "#FFFBEB",
    screen: "Place",
  },
  {
    id: 5,
    name: "Reservation",
    icon: "hand-left-outline",
    color: "#F5F3FF",
    screen: "Reservation",
  },
  {
    id: 6,
    name: "Dormitory",
    icon: "bed-outline",
    color: "#FFF1F2",
    screen: "Dormitory",
  },
  {
    id: 7,
    name: "Game Leaderboard",
    icon: "trophy-outline",
    color: "#FEF3C7",
    screen: "GameCenter",
  },
  {
    id: 8,
    name: "Student Loan Fund",
    icon: "cash-outline",
    color: "#F0FDF4",
    screen: "StudentLoan",
  },
  {
    id: 9,
    name: "ข้อมูลวิทยาลัย",
    icon: "business-outline",
    color: "#F0FDF4",
    screen: "Campus",
  },
  {
    id: 10,
    name: "Enrollment",
    icon: "stats-chart-outline",
    color: "#F1F5F9",
    screen: "Enrollment",
  },
];

const CARD_LINKS = [
  {
    id: 1,
    title: "📘 College Facebook",
    subtitle: "🔵 เพจข่าวสารของวิทยาลัย",
    emoji: "📘",
    gradientStart: "#1877F2",
    gradientEnd: "#3B82F6",
    url: "https://www.facebook.com/pnvcnews",
  },
  {
    id: 2,
    title: "🌐 College Website",
    subtitle: "🔗 เว็บไซต์หลักของวิทยาลัย",
    emoji: "🌐",
    gradientStart: "#059669",
    gradientEnd: "#047857",
    url: "http://www.pnvc.ac.th/",
  },
];

const WHATS_NEW = [
  {
    id: 1,
    title: "🌟 แคมปัสขอแชร์",
    subtitle: "📚 มัดรวม 5 วิธีฮีลใจช่วงสอบย่อย",
    emoji: "🎁",
    gradientStart: "#1D4ED8",
    gradientEnd: "#6D28D9",
  },
  {
    id: 2,
    title: "🎓 ปัจฉิมนิเทศ",
    subtitle: "🎉 โครงการปัจฉิมนิเทศนักศึกษา 2568",
    emoji: "🎓",
    gradientStart: "#0E7490",
    gradientEnd: "#1D4ED8",
  },
  {
    id: 3,
    title: "✨ กิจกรรมเด่น",
    subtitle: "🎵 ชมรมดนตรีเปิดรับสมาชิกใหม่",
    emoji: "🎶",
    gradientStart: "#047857",
    gradientEnd: "#0369A1",
  },
];

export default function HomeScreen({ navigation }) {
  const [votesCount, setVotesCount] = useState(0);
  const { user } = useUserAuth();
  const { userVotesCount, refreshVoteCount } = useVoteContext();
  const { points, refreshPoints } = usePoints();
  const { weather, aqi, loading, error, isNight } = useWeather();
  const scrollRef = useRef(null);
  const linksScrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [linksCurrentIndex, setLinksCurrentIndex] = useState(0);
  const cardWidth = width * 0.7 + 20;
  const floatAnim = useRef(new Animated.Value(0)).current;

  // Weather card animations
  const weatherCardAnim = useRef(new Animated.Value(0)).current;
  const aqiCardAnim = useRef(new Animated.Value(0)).current;
  const weatherIconAnim = useRef(new Animated.Value(0)).current;

  // Get weather animation type
  const getWeatherAnimation = () => {
    if (
      weather.condition.includes("rain") ||
      weather.condition.includes("drizzle")
    ) {
      return "rain";
    } else if (weather.condition.includes("thunderstorm")) {
      return "storm";
    } else if (weather.condition.includes("clear")) {
      return "sun";
    } else if (weather.condition.includes("cloud")) {
      return "clouds";
    }
    return null;
  };

  const weatherAnimationType = getWeatherAnimation();

  // Rain X positions
  const RAIN_POSITIONS = [15, 40, 58, 75, 90, 25];

  // Rain/falling sparkle animation - 5 staggered drops
  const rainAnims = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(-50)),
  ).current;
  const rainOpacity = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    rainAnims.forEach((anim, i) => {
      // Start each drop staggered, then loop forever
      try {
        anim.setValue(-60 - i * 80); // staggered starting heights
        rainOpacity[i].setValue(0.9);

        const runDrop = () => {
          try {
            anim.setValue(-60);
            rainOpacity[i].setValue(0.95);
            Animated.parallel([
              Animated.timing(anim, {
                toValue: 580,
                duration: 2600 + i * 350,
                useNativeDriver: true,
              }),
              Animated.sequence([
                Animated.timing(rainOpacity[i], {
                  toValue: 0.95,
                  duration: 300,
                  useNativeDriver: true,
                }),
                Animated.timing(rainOpacity[i], {
                  toValue: 0,
                  duration: 2600 + i * 350 - 300,
                  useNativeDriver: true,
                }),
              ]),
            ]).start(() => runDrop()); // always restart — infinite loop
          } catch (error) {
            console.log("Animation error:", error);
          }
        };

        // Stagger the start of each drop
        setTimeout(() => runDrop(), i * 700);
      } catch (error) {
        console.log("Rain animation setup error:", error);
      }
    });
  }, []);

  // Weather card animations
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(weatherCardAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(weatherCardAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(aqiCardAnim, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(aqiCardAnim, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Weather icon rotation/pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(weatherIconAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(weatherIconAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  // Also keep a small float for the static sparkles
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 6,
          duration: 1400,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  // Auto-scroll every 2.3s
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % WHATS_NEW.length;
        scrollRef.current?.scrollTo({ x: next * cardWidth, animated: true });
        return next;
      });
    }, 2300);
    return () => clearInterval(timer);
  }, [cardWidth]);

  // Staggered auto-scroll for second carousel (starts after 1.15s)
  useEffect(() => {
    const timer = setTimeout(() => {
      const staggeredTimer = setInterval(() => {
        setLinksCurrentIndex((prev) => {
          const next = (prev + 1) % CARD_LINKS.length;
          linksScrollRef.current?.scrollTo({
            x: next * cardWidth,
            animated: true,
          });
          return next;
        });
      }, 2300);
      return () => clearInterval(staggeredTimer);
    }, 1150); // Start after 1.15s for staggered effect
    return () => clearTimeout(timer);
  }, [cardWidth]);

  useEffect(() => {
    const db = realtimeDb;
    const votesRef = ref(db, "votes");
    const unsub = onValue(votesRef, (snap) => {
      const data = snap.val() || {};
      const count = Object.keys(data).length;
      setVotesCount(count);
    });

    return () => unsub();
  }, []);

  // Track user votes using Vote Context
  useEffect(() => {
    if (user && (user.email || user.uid === "admin-hardcoded")) {
      const unsubscribe = refreshVoteCount(user?.email || "admin@gmail.com");
      return unsubscribe;
    }
  }, [user?.email, refreshVoteCount]);

  // Track user points using Points Context
  useEffect(() => {
    if (user && (user.email || user.uid === "admin-hardcoded")) {
      const unsubscribe = refreshPoints(user?.email || "admin@gmail.com");
      return unsubscribe;
    }
  }, [user?.email, refreshPoints]);

  const renderAvatar = (url, size = 48) => {
    if (!url) {
      return (
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: "#E2E8F0",
              justifyContent: "center",
              alignItems: "center",
            },
          ]}
        >
          <Ionicons name="person" size={size * 0.5} color="#64748B" />
        </View>
      );
    }

    // Check if it's a local avatar ID
    const localAvatar = AVATARS.find((a) => a.id === url);
    if (localAvatar) {
      return (
        <Image
          source={localAvatar.source}
          style={{ width: size, height: size }}
        />
      );
    }

    return (
      <Image source={{ uri: url }} style={{ width: size, height: size }} />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Sky Blue Gradient Background - Dynamic based on time */}
        <View
          style={[
            styles.topBarBackground,
            isNight && styles.topBarBackgroundNight,
          ]}
        >
          {/* Weather Animations */}
          <RainAnimation visible={weatherAnimationType === "rain"} />
          <StormAnimation visible={weatherAnimationType === "storm"} />
          <CloudAnimation visible={weatherAnimationType === "clouds"} />

          {/* Static floating sparkles */}
          <Animated.Text
            style={[
              styles.sparkle,
              { top: 70, left: 30, transform: [{ translateY: floatAnim }] },
            ]}
          >
            ✦
          </Animated.Text>
          <Animated.Text
            style={[
              styles.sparkle,
              {
                top: 50,
                right: 40,
                fontSize: 14,
                opacity: 0.7,
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            ✧
          </Animated.Text>
          <Animated.Text
            style={[
              styles.sparkle,
              {
                top: 240,
                right: 70,
                fontSize: 16,
                opacity: 0.5,
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            ✩
          </Animated.Text>
          <Animated.Text
            style={[
              styles.sparkle,
              {
                top: 300,
                left: 20,
                fontSize: 14,
                opacity: 0.5,
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            ✧
          </Animated.Text>
          {/* Falling rain sparkles */}
          {rainAnims.map((anim, i) => (
            <Animated.Text
              key={i}
              style={[
                styles.sparkle,
                {
                  left: `${RAIN_POSITIONS[i]}%`,
                  top: 0,
                  fontSize: [16, 12, 20, 14, 18, 10][i],
                  transform: [{ translateY: anim }],
                  opacity: rainOpacity[i],
                },
              ]}
            >
              {["✦", "✧", "✩", "✦", "✧", "✩"][i]}
            </Animated.Text>
          ))}
        </View>

        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.profileArea}>
            <TouchableOpacity
              style={styles.profileBtn}
              onPress={() => navigation.navigate("Setting")}
            >
              {renderAvatar(user?.photoURL, 48)}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.profileNameBtn}
              onPress={() => navigation.navigate("Profile")}
            >
              <Text style={styles.topNameText} numberOfLines={1}>
                {user?.displayName || user?.username || "User"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.logoContainer}>
            <Image
              source={require("../../img/3.png")}
              style={styles.headerLogo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.headerIconBtn}
              onPress={() => {
                navigation.navigate("Setting");
              }}
            >
              <Ionicons name="settings-outline" size={28} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerIconBtn}
              onPress={() => navigation.navigate("Notification")}
            >
              <Ionicons name="notifications-outline" size={28} color="#FFF" />
              <View style={styles.notifBadge} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Latest Updates Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleWhite}>Latest Updates</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Vote")}>
            <Text style={styles.seeAllWhite}>See</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          scrollEnabled={true}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.whatsNewContent}
          decelerationRate="fast"
          snapToInterval={cardWidth}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
            setCurrentIndex(idx);
          }}
        >
          {WHATS_NEW.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.newsCard, { backgroundColor: item.gradientStart }]}
              activeOpacity={0.9}
              onPress={() => {
                if (item.url) {
                  Linking.openURL(item.url);
                } else {
                  navigation.navigate("Vote");
                }
              }}
            >
              <Text style={styles.newsCardEmoji}>{item.emoji}</Text>
              <View style={styles.newsOverlay}>
                <Text style={styles.newsTitle}>{item.title}</Text>
                <Text style={styles.newsSubtitle}>{item.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {/* Dot Indicators */}
        <View style={styles.dotRow}>
          {WHATS_NEW.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === currentIndex && styles.dotActive]}
            />
          ))}
        </View>

        {/* Stats Widgets */}
        <View style={styles.statsRow}>
          <Animated.View
            style={[
              styles.statBox,
              {
                transform: [
                  {
                    translateY: weatherCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -3],
                    }),
                  },
                ],
              },
            ]}
          >
            <View>
              <Text style={styles.statHeadline}>
                {loading ? "--" : weather.temperature}°
              </Text>
              <Text style={styles.statLabel}>
                {loading
                  ? "Loading..."
                  : weather.description || "The Weather Now"}
              </Text>
            </View>
            <Animated.Text
              style={[
                styles.weatherIcon,
                {
                  transform: [
                    {
                      scale: weatherIconAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.1],
                      }),
                    },
                  ],
                },
              ]}
            >
              {weather.icon}
            </Animated.Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.statBox,
              {
                transform: [
                  {
                    translateY: aqiCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -3],
                    }),
                  },
                ],
              },
            ]}
          >
            <View>
              <Text style={styles.statHeadline}>
                AQI{" "}
                <Text style={{ fontSize: 10, fontWeight: "normal" }}>
                  2.5 PM
                </Text>{" "}
                <Text style={{ color: aqi.color }}>
                  {loading ? "--" : aqi.value}
                </Text>
              </Text>
              <Text
                style={[
                  styles.statLabel,
                  { fontWeight: "800", color: aqi.color },
                ]}
              >
                {loading ? "Loading..." : aqi.level}
              </Text>
            </View>
            <Text style={{ fontSize: 24 }}>
              {aqi.value <= 50 ? "😊" : aqi.value <= 100 ? "😐" : "😷"}
            </Text>
          </Animated.View>
        </View>

        {/* Service Section */}
        <View style={styles.serviceSection}>
          <View style={styles.sectionHeaderDark}>
            <Text style={styles.sectionHeaderTitle}>Service</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllDark}>See</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.servicesGrid}>
            {SERVICES.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.serviceItem}
                onPress={() => {
                  if (item.screen) {
                    navigation.navigate(item.screen);
                  } else {
                    navigation.navigate("ServicePage", {
                      title: item.name,
                      icon: item.icon,
                      color: item.color,
                    });
                  }
                }}
              >
                <View
                  style={[
                    styles.serviceIconContainer,
                    { backgroundColor: item.color },
                  ]}
                >
                  <Ionicons name={item.icon} size={28} color="#0F172A" />
                </View>
                <Text style={styles.serviceText} numberOfLines={1}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Vote Count Section */}
        <View style={styles.bottomSection}>
          <View style={styles.sectionHeaderDark}>
            <Text style={styles.bottomSectionTitle}>
              Votes Count: {votesCount}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Vote")}>
              <Text style={styles.seeAllDark}>View</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.voteSummaryBoxHome}>
            <Text style={styles.voteSummaryLabelHome}>ผลโหวตทั้งหมดของคุณ</Text>
            <Text style={styles.voteSummaryCountHome}>
              คุณโหวตไปแล้ว {userVotesCount} โหวต
            </Text>
          </View>

          {/* College Links Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitleWhite}>College Links</Text>
          </View>

          <ScrollView
            ref={linksScrollRef}
            horizontal
            scrollEnabled={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.whatsNewContent}
            decelerationRate="fast"
            snapToInterval={cardWidth}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
              setLinksCurrentIndex(idx);
            }}
          >
            {CARD_LINKS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.newsCard,
                  { backgroundColor: item.gradientStart },
                ]}
                activeOpacity={0.9}
                onPress={() => Linking.openURL(item.url)}
              >
                <Text style={styles.newsCardEmoji}>{item.emoji}</Text>
                <View style={styles.newsOverlay}>
                  <Text style={styles.newsTitle}>{item.title}</Text>
                  <Text style={styles.newsSubtitle}>{item.subtitle}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Dot Indicators for College Links */}
          <View style={styles.dotRow}>
            {CARD_LINKS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === linksCurrentIndex && styles.dotActive,
                ]}
              />
            ))}
          </View>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderText}>No appointment</Text>
            <View style={styles.graphicOverlay}>
              <View
                style={[
                  styles.graphicBox,
                  { backgroundColor: "#BAE6FD", bottom: 20, right: 40 },
                ]}
              />
              <View
                style={[
                  styles.graphicBox,
                  { backgroundColor: "#FDE047", top: 20, right: 20 },
                ]}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F9FF",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  topBarBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 500,
    backgroundColor: "#0EA5E9",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden",
  },
  sparkle: {
    position: "absolute",
    color: "rgba(255,255,255,0.85)",
    fontSize: 22,
    fontWeight: "bold",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 25,
    paddingTop: Platform.OS === "android" ? 40 : 10,
    marginTop: 10,
    zIndex: 10,
  },
  profileArea: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
  },
  profileBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
  },
  profileNameBtn: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "center",
    paddingLeft: 10,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  topNameText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 4,
    maxWidth: 70,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowRadius: 3,
  },
  logoContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerLogo: {
    width: 75,
    height: 75,
  },
  headerRight: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  headerIconBtn: {
    marginLeft: 15,
  },
  notifBadge: {
    position: "absolute",
    top: 3,
    right: 3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EF4444",
    borderWidth: 2,
    borderColor: "#0EA5E9",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 25,
    marginTop: 25,
    marginBottom: 15,
  },
  sectionTitleWhite: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  seeAllWhite: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
  },
  whatsNewContent: {
    paddingLeft: 25,
    paddingRight: 10,
  },
  newsCard: {
    width: width * 0.7,
    height: 170,
    borderRadius: 28,
    marginRight: 20,
    overflow: "hidden",
    justifyContent: "flex-end",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 6,
    position: "relative",
  },
  newsCardEmoji: {
    position: "absolute",
    top: 15,
    right: 20,
    fontSize: 48,
    opacity: 0.5,
  },
  newsOverlay: {
    backgroundColor: "rgba(0,0,0,0.35)",
    padding: 18,
    paddingTop: 10,
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 22,
  },
  newsTitle: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  newsSubtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  dotRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 3,
  },
  dotActive: {
    backgroundColor: "#FFF",
    width: 20,
    borderRadius: 3,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 25,
    marginTop: 25,
    justifyContent: "space-between",
  },
  statBox: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  statHeadline: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },
  statLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  statIcon: {
    width: 38,
    height: 38,
  },
  weatherIcon: {
    fontSize: 32,
  },
  topBarBackgroundNight: {
    backgroundColor: "#1E3A8A",
  },
  serviceSection: {
    paddingHorizontal: 25,
    marginTop: 35,
  },
  sectionHeaderDark: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionHeaderTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1E293B",
  },
  seeAllDark: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "600",
  },
  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  serviceItem: {
    width: "18%",
    alignItems: "center",
    marginBottom: 25,
  },
  serviceIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
  },
  serviceText: {
    fontSize: 11,
    color: "#475569",
    textAlign: "center",
    fontWeight: "500",
  },
  bottomSection: {
    paddingHorizontal: 25,
    marginTop: 10,
  },
  bottomSectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1E293B",
  },
  placeholderCard: {
    backgroundColor: "#F1F5F9",
    borderRadius: 28,
    height: 140,
    justifyContent: "center",
    paddingHorizontal: 30,
    overflow: "hidden",
  },
  placeholderText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#94A3B8",
  },
  graphicOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
    opacity: 0.4,
  },
  graphicBox: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  voteSummaryBoxHome: {
    backgroundColor: "#F0F7FF",
    borderWidth: 2,
    borderColor: "#2C6BED",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  voteSummaryLabelHome: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2C6BED",
    marginBottom: 4,
  },
  voteSummaryCountHome: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
  },
  // College Links Styles
  collegeLinksSection: {
    marginTop: 16,
    marginBottom: 20,
  },
  collegeLinksTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 12,
    marginLeft: 20,
  },
  collegeLinksContent: {
    paddingLeft: 20,
    paddingRight: 20,
  },
  collegeLinkCard: {
    width: width * 0.65,
    height: 140,
    borderRadius: 16,
    marginRight: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    overflow: "hidden",
  },
  collegeLinkEmoji: {
    fontSize: 28,
    marginBottom: 8,
    textAlign: "center",
  },
  collegeLinkOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  collegeLinkTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFF",
    textAlign: "center",
    marginBottom: 4,
  },
  collegeLinkSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
  },
  collegeLinksDots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
    marginLeft: 20,
  },
  collegeLinkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: 4,
  },
  collegeLinkDotActive: {
    backgroundColor: "#FFF",
  },
});
