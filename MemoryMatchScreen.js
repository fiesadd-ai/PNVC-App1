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
  Dimensions,
  Platform
} from "react-native";
import { usePoints } from "../context/PointsContext";

const { width } = Dimensions.get("window");
const MAX_LEVEL = 15;
const ICONS = ["car", "airplane", "bicycle", "bus", "boat", "rocket", "train", "subway", "moon", "sunny", "star", "snow", "flame", "water", "leaf", "planet"];

export default function MemoryMatchScreen({ navigation }) {
  const { addPoints } = usePoints();
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const generateCards = (currentLevel) => {
    // Determine pairs based on level. Start with 2 pairs (4 cards). Add 1 pair every 2 levels. Max 8 pairs (16 cards).
    const numPairs = Math.min(2 + Math.floor(currentLevel / 2), 8);
    const selectedIcons = ICONS.slice(0, numPairs);
    const deck = [...selectedIcons, ...selectedIcons]
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({ id: index, icon }));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setLevel(1);
    setScore(0);
    setTimeLeft(30);
    generateCards(1);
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

  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      if (cards[first].icon === cards[second].icon) {
        setMatched([...matched, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  }, [flipped]);

  useEffect(() => {
    if (cards.length > 0 && matched.length === cards.length) {
      // Level cleared
      const pointsEarned = 1;
      addPoints(pointsEarned);
      setScore(prev => prev + pointsEarned);

      if (level < MAX_LEVEL) {
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setTimeLeft(30 - Math.floor(nextLevel / 2) + cards.length / 2); // Adjust time
        generateCards(nextLevel);
      } else {
        endGame(true);
      }
    }
  }, [matched]);

  const handleCardPress = (index) => {
    if (flipped.length < 2 && !flipped.includes(index) && !matched.includes(index)) {
      setFlipped([...flipped, index]);
    }
  };

  const endGame = (won) => {
    setIsPlaying(false);
    setGameOver(true);
    if (won) {
      Alert.alert("ยอดเยี่ยม!", `คุณเคลียร์เกมจับคู่ทั้ง ${MAX_LEVEL} ด่าน\nรับคะแนนสะสม ${score} แต้ม!`);
    } else {
      Alert.alert("หมดเวลา", `คุณแพ้ที่ด่าน ${level}\nได้รับแต้มสะสมทั้งหมด ${score} แต้ม`);
    }
  };

  // Calculate card width dynamically based on grid size
  const getCardStyle = () => {
    const totalCards = cards.length;
    let columns = 2; // Default 2x2
    if (totalCards > 12) columns = 4;
    else if (totalCards > 6) columns = 3;

    const margin = 5;
    const cardWidth = (width - 60 - (columns * margin * 2)) / columns; // 60 is total horizontal padding
    return { width: cardWidth, height: cardWidth + 20, margin };
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Memory ({level}/{MAX_LEVEL})</Text>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>{score} pt</Text>
        </View>
      </View>

      <View style={styles.content}>
        {!isPlaying && !gameOver ? (
           <View style={styles.introContainer}>
             <Ionicons name="apps" size={80} color="#EF4444" />
             <Text style={styles.title}>Memory Match</Text>
             <Text style={styles.desc}>เปิดการ์ดจับคู่ให้หมดก่อนเวลาจะหมด! มีทั้หมด {MAX_LEVEL} ด่าน รับ 1 แต้มทุกครั้งที่ผ่านด่าน</Text>
             <TouchableOpacity style={styles.startBtn} onPress={startGame}>
               <Text style={styles.startBtnText}>เริ่มเกมเลย</Text>
             </TouchableOpacity>
           </View>
        ) : gameOver ? (
           <View style={styles.introContainer}>
             <Ionicons name={level === MAX_LEVEL ? "trophy" : "time-outline"} size={80} color={level === MAX_LEVEL ? "#F59E0B" : "#EF4444"} />
             <Text style={styles.title}>{level === MAX_LEVEL ? "ความจำขั้นเทพ!" : "เวลาหมด!"}</Text>
             <Text style={styles.desc}>คะแนนรวม: {score} แต้ม</Text>
             <TouchableOpacity style={styles.startBtn} onPress={startGame}>
               <Text style={styles.startBtnText}>เล่นอีกครั้ง</Text>
             </TouchableOpacity>
           </View>
        ) : (
           <View style={styles.gameArea}>
             <View style={styles.timerBar}>
                <View style={[styles.timerFill, { width: `${Math.min((timeLeft / 30) * 100, 100)}%`, backgroundColor: timeLeft <= 5 ? "#EF4444" : "#22C55E" }]} />
             </View>
             <Text style={styles.timerText}>เวลาเหลือ: {timeLeft} วินาที</Text>
             
             <View style={styles.grid}>
               {cards.map((card, index) => {
                 const isFlipped = flipped.includes(index) || matched.includes(index);
                 const cardStyle = getCardStyle();
                 return (
                   <TouchableOpacity 
                     key={card.id} 
                     style={[styles.card, cardStyle, isFlipped && styles.cardFlipped]} 
                     onPress={() => handleCardPress(index)}
                     activeOpacity={0.8}
                   >
                     {isFlipped ? (
                        <Ionicons name={card.icon} size={40} color="#EF4444" />
                     ) : (
                        <Ionicons name="help" size={40} color="#FCA5A5" />
                     )}
                   </TouchableOpacity>
                 );
               })}
             </View>
           </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FEF2F2" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#FEE2E2",
    paddingTop: Platform.OS === "android" ? 40 : 15,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  scoreBadge: { backgroundColor: "#FEE2E2", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  scoreText: { color: "#B91C1C", fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  introContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", color: "#0F172A", marginTop: 20, marginBottom: 10 },
  desc: { textAlign: "center", color: "#475569", fontSize: 16, lineHeight: 24, paddingHorizontal: 20, marginBottom: 30 },
  startBtn: { backgroundColor: "#EF4444", paddingHorizontal: 40, paddingVertical: 15, borderRadius: 20, elevation: 5 },
  startBtnText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  gameArea: { flex: 1, alignItems: "center" },
  timerBar: { width: "100%", height: 10, backgroundColor: "#E2E8F0", borderRadius: 5, overflow: "hidden", marginBottom: 10, marginTop: 10 },
  timerFill: { height: "100%", borderRadius: 5 },
  timerText: { fontSize: 16, fontWeight: "bold", color: "#64748B", marginBottom: 30 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", width: "100%" },
  card: { backgroundColor: "#FFF", borderRadius: 15, justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: "#FECACA", elevation: 2 },
  cardFlipped: { backgroundColor: "#FEF2F2", borderColor: "#FCA5A5" }
});
