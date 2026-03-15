import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect } from "react";
import { 
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  Platform
} from "react-native";
import { usePoints } from "../context/PointsContext";

const MAX_LEVEL = 10;

export default function MathQuizScreen({ navigation }) {
  const { addPoints } = usePoints();
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState({ text: "", answer: 0 });
  const [options, setOptions] = useState([]);
  const [timeLeft, setTimeLeft] = useState(20);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const generateQuestion = (currentLevel) => {
    // Difficulty scales with level
    const maxNum = currentLevel * 10;
    const operators = ["+", "-", "*"];
    const op = operators[Math.floor(Math.random() * (currentLevel > 5 ? 3 : 2))]; 
    
    let a = Math.floor(Math.random() * maxNum) + 1;
    let b = Math.floor(Math.random() * maxNum) + 1;
    let ans = 0;

    // Ensure no negative answers for simple subtraction
    if (op === "-" && a < b) {
      const temp = a;
      a = b;
      b = temp;
    }

    if (op === "+") ans = a + b;
    if (op === "-") ans = a - b;
    if (op === "*") {
      a = Math.floor(Math.random() * (currentLevel * 2)) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      ans = a * b;
    }

    setQuestion({ text: `${a} ${op} ${b} = ?`, answer: ans });

    // Generate options
    const newOptions = [ans];
    while (newOptions.length < 4) {
      const offset = Math.floor(Math.random() * 10) + 1;
      const fakeAns = Math.random() > 0.5 ? ans + offset : ans - offset;
      if (!newOptions.includes(fakeAns) && fakeAns >= 0) {
        newOptions.push(fakeAns);
      }
    }
    // Shuffle
    setOptions(newOptions.sort(() => Math.random() - 0.5));
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setLevel(1);
    setScore(0);
    setTimeLeft(20);
    generateQuestion(1);
  };

  useEffect(() => {
    let timer;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (isPlaying && timeLeft === 0) {
      endGame(false);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  const handleAnswer = (selectedAns) => {
    if (selectedAns === question.answer) {
      const pointsEarned = 1;
      addPoints(pointsEarned); // Immediately give 1 point per level beat
      setScore(prev => prev + pointsEarned);
      
      if (level < MAX_LEVEL) {
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setTimeLeft(20 - Math.floor(nextLevel / 2)); // Less time each level
        generateQuestion(nextLevel);
      } else {
        endGame(true);
      }
    } else {
      endGame(false); // Wrong answer ends game instantly
    }
  };

  const endGame = (won) => {
    setIsPlaying(false);
    setGameOver(true);
    if (won) {
      Alert.alert("ยินดีด้วย!", `คุณเคลียร์เกมครบ ${MAX_LEVEL} ระดับ\nรับคะแนนสะสม ${score} แต้ม!`);
    } else {
      Alert.alert("เกมโอเวอร์", `คุณพลาดที่ระดับ ${level}\nได้รับคะแนนทั้งสิ้น ${score} แต้ม`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Math Quiz ({level}/{MAX_LEVEL})</Text>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>{score} pt</Text>
        </View>
      </View>

      <View style={styles.content}>
        {!isPlaying && !gameOver ? (
          <View style={styles.introContainer}>
            <Ionicons name="calculator" size={80} color="#0EA5E9" />
            <Text style={styles.title}>Math Genius</Text>
            <Text style={styles.desc}>ตอบคำถามคณิตศาสตร์ให้ถูกต้องภายในเวลาที่กำหนด มีทั้งหมด {MAX_LEVEL} ด่าน เอาชนะให้ได้เพื่อแต้มรางวัล!</Text>
            <TouchableOpacity style={styles.startBtn} onPress={startGame}>
              <Text style={styles.startBtnText}>เริ่มเกมเลย</Text>
            </TouchableOpacity>
          </View>
        ) : gameOver ? (
          <View style={styles.introContainer}>
            <Ionicons name={level === MAX_LEVEL ? "trophy" : "sad-outline"} size={80} color={level === MAX_LEVEL ? "#F59E0B" : "#EF4444"} />
            <Text style={styles.title}>{level === MAX_LEVEL ? "สุดยอดอัจฉริยะ!" : "จบเกม!"}</Text>
            <Text style={styles.desc}>คะแนนที่ได้: {score} แต้ม</Text>
            <TouchableOpacity style={styles.startBtn} onPress={startGame}>
              <Text style={styles.startBtnText}>เล่นอีกครั้ง</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.gameArea}>
            <View style={styles.timerBar}>
              <View style={[styles.timerFill, { width: `${(timeLeft / 20) * 100}%`, backgroundColor: timeLeft <= 5 ? "#EF4444" : "#22C55E" }]} />
            </View>
            <Text style={styles.timerText}>เวลาเหลือ: {timeLeft} วินาที</Text>

            <View style={styles.questionBox}>
              <Text style={styles.questionText}>{question.text}</Text>
            </View>

            <View style={styles.optionsGrid}>
              {options.map((opt, i) => (
                <TouchableOpacity key={i} style={styles.optionBtn} onPress={() => handleAnswer(opt)}>
                  <Text style={styles.optionText}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F9FF" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0F2FE",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  scoreBadge: { backgroundColor: "#DBEAFE", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  scoreText: { color: "#1D4ED8", fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  introContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", color: "#0F172A", marginTop: 20, marginBottom: 10 },
  desc: { textAlign: "center", color: "#475569", fontSize: 16, lineHeight: 24, paddingHorizontal: 20, marginBottom: 30 },
  startBtn: { backgroundColor: "#0EA5E9", paddingHorizontal: 40, paddingVertical: 15, borderRadius: 20, elevation: 5 },
  startBtnText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  gameArea: { flex: 1, alignItems: "center", justifyContent: "center" },
  timerBar: { width: "100%", height: 10, backgroundColor: "#E2E8F0", borderRadius: 5, overflow: "hidden", marginBottom: 10 },
  timerFill: { height: "100%", borderRadius: 5 },
  timerText: { fontSize: 16, fontWeight: "bold", color: "#64748B", marginBottom: 30 },
  questionBox: { backgroundColor: "#FFF", width: "100%", paddingVertical: 50, borderRadius: 20, alignItems: "center", elevation: 5, marginBottom: 40 },
  questionText: { fontSize: 40, fontWeight: "bold", color: "#0F172A" },
  optionsGrid: { width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  optionBtn: { width: "45%", backgroundColor: "#FFF", paddingVertical: 20, borderRadius: 15, alignItems: "center", marginBottom: 15, borderWidth: 2, borderColor: "#BAE6FD" },
  optionText: { fontSize: 24, fontWeight: "bold", color: "#0369A1" },
});
