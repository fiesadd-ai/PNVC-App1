import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useScheduling } from "../context/SchedulingContext";
import { useUserAuth } from "../context/UserAuthContext";

export default function CalendarScreen({ navigation }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [thailandTime, setThailandTime] = useState(new Date());
  const { user } = useUserAuth();
  const { exams, loading, getExamsForDate, getUpcomingExams } = useScheduling();

  // Get current date in Thailand timezone
  const getThailandDate = () => {
    const now = new Date();
    // Convert to Thailand timezone (UTC+7)
    const thailandTime = new Date(
      now.getTime() + 7 * 60 * 60 * 1000 + now.getTimezoneOffset() * 60 * 1000,
    );
    return thailandTime;
  };

  // Update Thailand time every second
  useEffect(() => {
    const updateTime = () => {
      const thailandDate = getThailandDate();
      setThailandTime(thailandDate);
      setCurrentDate(thailandDate);
    };

    // Update immediately
    updateTime();

    // Set up interval for real-time updates
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Initialize selected date with Thailand time
    setSelectedDate(thailandTime);
  }, [thailandTime]);

  // Get days in month
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday, 1 = Monday, etc.)
  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  // Get month name in Thai
  const getThaiMonthName = (date) => {
    const months = [
      "มกราคม",
      "กุมภาพันธ์",
      "มีนาคม",
      "เมษายน",
      "พฤษภาคม",
      "มิถุนายน",
      "กรกฎาคม",
      "สิงหาคม",
      "กันยายน",
      "ตุลาคม",
      "พฤศจิกายน",
      "ธันวาคม",
    ];
    return months[date.getMonth()];
  };

  // Get Thai year
  const getThaiYear = (date) => {
    return date.getFullYear() + 543;
  };

  // Format date for display
  const formatDate = (date) => {
    return date.getDate();
  };

  // Check if date is today
  const isToday = (date) => {
    const today = getThailandDate();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Check if date is selected
  const isSelected = (date) => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  // Check if date has events
  const hasEvents = (date) => {
    return getExamsForDate(date).length > 0;
  };

  // Navigate to previous month
  const previousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  // Navigate to next month
  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  // Handle date selection
  const handleDatePress = (date) => {
    setSelectedDate(date);
  };

  // Generate calendar grid
  const generateCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const grid = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      grid.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      grid.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
    }

    return grid;
  };

  // Get events for selected date
  const getEventsForSelectedDate = () => {
    return getExamsForDate(selectedDate);
  };

  // Get upcoming events (next 7 days)
  const getUpcomingEvents = () => {
    return getUpcomingExams().slice(0, 7);
  };

  // Format exam time for display
  const formatExamTime = (exam) => {
    const startTime = exam.time;
    const duration = parseInt(exam.duration) || 2;
    const [hours, minutes] = startTime.split(":").map(Number);
    const endHours = hours + duration;
    const endTime = `${endHours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
    return `${startTime} - ${endTime}`;
  };

  const calendarGrid = generateCalendarGrid();
  const selectedDateEvents = getEventsForSelectedDate();
  const upcomingEvents = getUpcomingEvents();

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
        <Text style={styles.headerTitle}>ปฏิทินการสอบ</Text>
        {user && (
          <TouchableOpacity
            onPress={() => navigation.navigate("AddExam")}
            style={styles.addButton}
          >
            <Ionicons name="add-circle" size={24} color="#3B82F6" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Month Selector */}
        <View style={styles.monthCard}>
          <TouchableOpacity onPress={previousMonth} style={styles.navButton}>
            <Ionicons name="chevron-back" size={24} color="#64748B" />
          </TouchableOpacity>
          <Text style={styles.monthTitle}>
            {getThaiMonthName(currentDate)} {getThaiYear(currentDate)}
          </Text>
          <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
            <Ionicons name="chevron-forward" size={24} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Days Header */}
        <View style={styles.daysRow}>
          {["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map((day) => (
            <Text key={day} style={styles.dayHeaderLabel}>
              {day}
            </Text>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.grid}>
          {calendarGrid.map((date, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.gridItem,
                date && isToday(date) && styles.todayItem,
                date && isSelected(date) && styles.selectedItem,
              ]}
              onPress={() => date && handleDatePress(date)}
              disabled={!date}
            >
              {date && (
                <>
                  <Text
                    style={[
                      styles.gridText,
                      isToday(date) && styles.todayText,
                      isSelected(date) && styles.selectedText,
                    ]}
                  >
                    {formatDate(date)}
                  </Text>
                  {hasEvents(date) && (
                    <View
                      style={[
                        styles.dot,
                        isSelected(date) && styles.selectedDot,
                      ]}
                    />
                  )}
                </>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Selected Date Events */}
        {selectedDateEvents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              การสอบวันที่ {formatDate(selectedDate)}{" "}
              {getThaiMonthName(selectedDate)}
            </Text>
            {selectedDateEvents.map((exam) => (
              <View key={exam.id} style={styles.examCard}>
                <View style={styles.examTime}>
                  <Text style={styles.examTimeText}>
                    {formatExamTime(exam)}
                  </Text>
                </View>
                <View style={styles.examContent}>
                  <Text style={styles.examTitle}>{exam.title}</Text>
                  <Text style={styles.examSubject}>{exam.subject}</Text>
                  <Text style={styles.examRoom}>ห้อง: {exam.room}</Text>
                  <Text style={styles.examTeacher}>
                    อาจารย์: {exam.teacherName}
                  </Text>
                </View>
                <View style={styles.examTypeBadge}>
                  <Text style={styles.examTypeText}>การสอบ</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Upcoming Exams */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            การสอบที่จะถึง ({upcomingEvents.length})
          </Text>
          {upcomingEvents.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>
                ไม่มีการสอบที่จะถึงใน 30 วันข้างหน้า
              </Text>
              {user && (
                <TouchableOpacity
                  style={styles.addExamButton}
                  onPress={() => navigation.navigate("AddExam")}
                >
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addExamButtonText}>จัดตารางสอบ</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            upcomingEvents.map((exam) => (
              <TouchableOpacity
                key={exam.id}
                style={styles.upcomingExamCard}
                onPress={() => {
                  setSelectedDate(new Date(exam.date));
                }}
              >
                <View style={styles.upcomingDateBox}>
                  <Text style={styles.upcomingDateText}>
                    {new Date(exam.date).getDate()}
                  </Text>
                  <Text style={styles.upcomingMonthText}>
                    {getThaiMonthName(new Date(exam.date)).substring(0, 2)}
                  </Text>
                </View>
                <View style={styles.upcomingExamInfo}>
                  <Text style={styles.upcomingExamTitle}>{exam.title}</Text>
                  <Text style={styles.upcomingExamSubject}>{exam.subject}</Text>
                  <View style={styles.upcomingTimeRow}>
                    <Ionicons name="time-outline" size={14} color="#64748B" />
                    <Text style={styles.upcomingTimeText}>
                      {formatExamTime(exam)}
                    </Text>
                  </View>
                  <View style={styles.upcomingRoomRow}>
                    <Ionicons
                      name="business-outline"
                      size={14}
                      color="#64748B"
                    />
                    <Text style={styles.upcomingRoomText}>
                      ห้อง {exam.room}
                    </Text>
                  </View>
                </View>
                <View style={styles.upcomingExamBadge}>
                  <Text style={styles.upcomingExamBadgeText}>สอบ</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Current Time Display */}
        <View style={styles.currentTimeCard}>
          <Ionicons name="time-outline" size={20} color="#3B82F6" />
          <View style={styles.currentTimeContainer}>
            <Text style={styles.currentTimeText}>
              {thailandTime.toLocaleString("th-TH", {
                timeZone: "Asia/Bangkok",
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
            <Text style={styles.currentSecondsText}>
              เวลา:{" "}
              {thailandTime.toLocaleTimeString("th-TH", {
                timeZone: "Asia/Bangkok",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })}{" "}
              น. (เวลาประเทศไทย)
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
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
  addButton: { padding: 8 },
  scrollContent: { padding: 20 },
  monthCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  monthTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  dayHeaderLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    width: 40,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  gridItem: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    marginVertical: 2,
  },
  todayItem: {
    backgroundColor: "#3B82F6",
  },
  selectedItem: {
    backgroundColor: "#1E293B",
  },
  gridText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  todayText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  selectedText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#EF4444",
    position: "absolute",
    bottom: 6,
  },
  selectedDot: {
    backgroundColor: "#FFF",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 12,
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  eventTime: {
    minWidth: 80,
    alignItems: "center",
  },
  eventTimeText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  eventContent: {
    flex: 1,
    marginLeft: 12,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  eventDescription: {
    fontSize: 12,
    color: "#64748B",
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  emptyContainer: {
    alignItems: "center",
    padding: 40,
    backgroundColor: "#FFF",
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 12,
    textAlign: "center",
  },
  upcomingEventCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  upcomingDateBox: {
    width: 50,
    height: 50,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  upcomingDateText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },
  upcomingMonthText: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 2,
  },
  upcomingEventInfo: {
    flex: 1,
  },
  upcomingEventTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  upcomingTimeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  upcomingTimeText: {
    fontSize: 12,
    color: "#64748B",
    marginLeft: 4,
  },
  upcomingTypeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  upcomingTypeText: {
    fontSize: 9,
    fontWeight: "bold",
  },
  currentTimeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  currentTimeContainer: {
    flex: 1,
    marginLeft: 8,
  },
  currentTimeText: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "600",
    marginBottom: 2,
  },
  currentSecondsText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  // Exam-specific styles
  examCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  examTime: {
    minWidth: 80,
    alignItems: "center",
  },
  examTimeText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  examContent: {
    flex: 1,
    marginLeft: 12,
  },
  examTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  examSubject: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 2,
  },
  examRoom: {
    fontSize: 11,
    color: "#64748B",
    marginBottom: 2,
  },
  examTeacher: {
    fontSize: 11,
    color: "#64748B",
  },
  examTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#FEF3C7",
  },
  examTypeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#D97706",
  },
  upcomingExamCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  upcomingExamInfo: {
    flex: 1,
  },
  upcomingExamTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 2,
  },
  upcomingExamSubject: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 4,
  },
  upcomingRoomRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  upcomingRoomText: {
    fontSize: 12,
    color: "#64748B",
    marginLeft: 4,
  },
  upcomingExamBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "#FEF3C7",
  },
  upcomingExamBadgeText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#D97706",
  },
  addExamButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
  },
  addExamButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 4,
  },
});
