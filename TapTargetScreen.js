import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect, useRef } from "react";
import { 
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Animated,
  Platform
} from "react-native";
import { usePoints } from "../context/PointsContext";

const MAX_LEVEL = 20;

export default function TapTargetScreen({ navigation }) {
  const { addPoints } = usePoints();
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  // Target coordinates and size
  const [targetPos, setTargetPos] = useState({ top: '50%', left: '50%' });
  const [targetSize, setTargetSize] = useState(100);

  // For disappearing target
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const timeoutRef = useRef(null);

  const spawnTarget = (currentLevel) => {
    // Generate random position between 10% and 80% to keep it mostly on screen
    const top = Math.floor(Math.random() * 70) + 10;
    const left = Math.floor(Math.random() * 70) + 10;
    setTargetPos({ top: `${top}%`, left: `${left}%` });

    // Decrease size as level increases
    const newSize = Math.max(30, 100 - (currentLevel * 3));
    setTargetSize(newSize);

    // Make target blink/fade faster at higher levels
    fadeAnim.setValue(1);
    const fadeDuration = Math.max(400, 2000 - (currentLevel * 80));
    
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: fadeDuration,
      useNativeDriver: true,
    }).start();

    // If they don't click it before it fades completely, they lose
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        endGame(false);
      }
    }, fadeDuration + 100);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setLevel(1);
    setScore(0);
    setTimeLeft(10);
    spawnTarget(1);
  };

  useEffect(() => {
    let timer;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (isPlaying && timeLeft === 0) {
      endGame(false);
    }
    return () => {
      clearInterval(timer);
      clearTimeout(timeoutRef.current);
    };
  }, [isPlaying, timeLeft]);

  const handleTap = () => {
    if (!isPlaying) return;
    
    clearTimeout(timeoutRef.current);
    // Stop the fade animation
    Animated.timing(fadeAnim).stop();

    const pointsEarned = 1;
    addPoints(pointsEarned);
    setScore(prev => prev + pointsEarned);

    if (level < MAX_LEVEL) {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      // Give slightly less total time per level, minimum 2 seconds
      setTimeLeft(Math.max(2, 10 - Math.floor(nextLevel / 3)));
      spawnTarget(nextLevel);
    } else {
      endGame(true);
    }
  };

  const endGame = (won) => {
    setIsPlaying(false);
    setGameOver(true);
    clearTimeout(timeoutRef.current);
    if (won) {
      Alert.alert("ปฏิกิริยาไวแสง!", `คุณเคลียร์เกมได้ครบ ${MAX_LEVEL} ระดับ\nรับคะแนนสะสม ${score} แต้ม!`);
    } else {
      Alert.alert("พลาดเป้า!", `คุณจบเกมที่ด่าน ${level}\nได้รับคะแนนทั้งสิ้น ${score} แต้ม`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reflex ({level}/{MAX_LEVEL})</Text>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>{score} pt</Text>
        </View>
      </View>

      <View style={styles.content}>
        {!isPlaying && !gameOver ? (
          <View style={styles.introContainer}>
            <Ionicons name="flash" size={80} color="#F59E0B" />
            <Text style={styles.title}>Tap Target</Text>
            <Text style={styles.desc}>ทดสอบปฏิกิริยาตอบสนองของคุณ! แตะเป้าหมายให้ทันก่อนที่มันจะหายไป มีทั้งหมด {MAX_LEVEL} ด่าน</Text>
            <TouchableOpacity style={styles.startBtn} onPress={startGame}>
              <Text style={styles.startBtnText}>เริ่มเกมเลย</Text>
            </TouchableOpacity>
          </View>
        ) : gameOver ? (
          <View style={styles.introContainer}>
            <Ionicons name={level === MAX_LEVEL ? "trophy" : "close-circle"} size={80} color={level === MAX_LEVEL ? "#F59E0B" : "#EF4444"} />
            <Text style={styles.title}>{level === MAX_LEVEL ? "เทพเจ้าความไว!" : "เกมโอเวอร์!"}</Text>
            <Text style={styles.desc}>คะแนนที่ได้: {score} แต้ม</Text>
            <TouchableOpacity style={styles.startBtn} onPress={startGame}>
              <Text style={styles.startBtnText}>เล่นอีกครั้ง</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.gameArea}>
            <View style={styles.timerBar}>
              <View style={[styles.timerFill, { width: `${(timeLeft / 10) * 100}%`, backgroundColor: timeLeft <= 3 ? "#EF4444" : "#F59E0B" }]} />
            </View>
            <Text style={styles.timerText}>เวลาในด่านนี้: {timeLeft} วิ</Text>

            <View style={styles.playZone}>
              <Animated.View style={{
                position: 'absolute',
                top: targetPos.top,
                left: targetPos.left,
                opacity: fadeAnim,
              }}>
                <TouchableOpacity 
                  activeOpacity={0.5} 
                  onPress={handleTap}
                  style={[styles.targetBtn, { width: targetSize, height: targetSize, borderRadius: targetSize / 2 }]}
                >
                  <Ionicons name="contract" size={targetSize * 0.4} color="#FFF" />
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFBEB" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#FEF3C7",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  scoreBadge: { backgroundColor: "#FEF3C7", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  scoreText: { color: "#D97706", fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  introContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", color: "#0F172A", marginTop: 20, marginBottom: 10 },
  desc: { textAlign: "center", color: "#475569", fontSize: 16, lineHeight: 24, paddingHorizontal: 20, marginBottom: 30 },
  startBtn: { backgroundColor: "#F59E0B", paddingHorizontal: 40, paddingVertical: 15, borderRadius: 20, elevation: 5 },
  startBtnText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  gameArea: { flex: 1, alignItems: "center" },
  timerBar: { width: "100%", height: 10, backgroundColor: "#E2E8F0", borderRadius: 5, overflow: "hidden", marginBottom: 10 },
  timerFill: { height: "100%", borderRadius: 5 },
  timerText: { fontSize: 16, fontWeight: "bold", color: "#64748B", marginBottom: 10 },
  playZone: { flex: 1, width: "100%", position: "relative", backgroundColor: "#FEF3C7", borderRadius: 20, overflow: "hidden", borderWidth: 2, borderColor: "#FDE68A" },
  targetBtn: { backgroundColor: "#EF4444", justifyContent: "center", alignItems: "center", elevation: 5, shadowColor: "#EF4444", shadowOpacity: 0.5, shadowRadius: 10, borderWidth: 3, borderColor: "#B91C1C" },
});
