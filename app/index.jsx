import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import ChoiceButton from '../components/ChoiceButton';
import LoadingScreen from '../components/LoadingScreen';
import ResultsScreen from '../components/ResultsScreen';

const API_URL = "https://opentdb.com/api.php?amount=10&category=18&type=multiple";
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuizApp() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userAnswers, setUserAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    setQuizFinished(false);
    setUserAnswers({});
    setCurrentIndex(0);
    setScore(0);

    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      const formatted = data.results.map((q) => ({
        question: decodeEntities(q.question),
        options: [...q.incorrect_answers, q.correct_answer]
          .map(opt => decodeEntities(opt)),
        correctAnswer: decodeEntities(q.correct_answer),
      }));
      setQuestions(formatted);
    } catch (e) {
      console.error(e);

    } finally {
      setLoading(false);
    }
  };

  const decodeEntities = (str) => {
    return str
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&rsquo;/g, "'")
      .replace(/&ldquo;/g, '"')
      .replace(/&rdquo;/g, '"');
  };

  const handleAnswer = (option) => {
    if (userAnswers[currentIndex]) return;

    const isCorrect = option === questions[currentIndex].correctAnswer;

    if (isCorrect) {
      setScore(s => s + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    setUserAnswers({ ...userAnswers, [currentIndex]: option });
  };

  const nextQuestion = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex === questions.length - 1) {
      setQuizFinished(true);
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevQuestion = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (loading) return <LoadingScreen />;

  if (quizFinished) return (
    <ResultsScreen
      score={score}
      totalQuestions={questions.length}
      answeredCount={Object.keys(userAnswers).length}
      onRestart={fetchQuestions}
    />
  );

  if (!questions.length) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#13151A' }}>
        <Text style={{ color: '#fff', fontSize: 18, marginBottom: 16 }}>Failed to load questions</Text>
        <TouchableOpacity onPress={fetchQuestions} style={{ padding: 12, backgroundColor: '#4F46E5', borderRadius: 8 }}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentQ = questions[currentIndex];
  const hasAnswered = !!userAnswers[currentIndex];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Programming Questions</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* COUNTER & QUESTION */}
        <View style={styles.questionContainer}>
          <Text style={styles.counterText}>{currentIndex + 1} / {questions.length}</Text>
          <Text style={styles.questionText}>{currentQ.question}</Text>
        </View>

        {/* OPTIONS */}
        <View style={styles.optionsContainer}>
          {currentQ.options.map((option, index) => (
            <ChoiceButton
              key={`${currentIndex}-${index}`}
              option={option}
              letter={LETTERS[index]}
              isSelected={userAnswers[currentIndex] === option}
              isCorrect={option === currentQ.correctAnswer}
              hasAnswered={hasAnswered}
              onSelect={handleAnswer}
            />
          ))}
        </View>
      </ScrollView>

      {/* FOOTER */}
      <View style={styles.footer}>
        <View style={styles.footerRight}>
          <TouchableOpacity 
            style={[styles.navBtn, styles.backBtn, currentIndex === 0 && styles.disabledBtnHidden]} 
            onPress={prevQuestion}
            disabled={currentIndex === 0}
            activeOpacity={0.8}
          >
            <Text style={styles.backBtnText}>Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.navBtn, styles.nextBtn]} 
            onPress={nextQuestion}
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>
              {currentIndex === questions.length - 1 ? "Done" : "Next"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#13151A'
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#13151A',
    borderBottomWidth: 1,
    borderBottomColor: '#2A2D35',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 120,
  },
  questionContainer: {
    marginBottom: 30,
  },
  counterText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 16,
  },
  questionText: {
    fontSize: 22,
    lineHeight: 32,
    fontWeight: '600',
    color: '#F3F4F6'
  },
  optionsContainer: {
    marginBottom: 10,
  },
  footer: { 
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingHorizontal: 24,
    backgroundColor: '#1C1F26', 
    borderTopWidth: 1, 
    borderTopColor: '#2A2D35',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  footerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  navBtn: {
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#374151',
  },
  backBtnText: {
    color: '#D1D5DB',
    fontWeight: '600',
    fontSize: 15,
  },
  disabledBtnHidden: {
    opacity: 0,
  },
  nextBtn: { 
    backgroundColor: '#4F46E5',
  },
  nextBtnText: { 
    color: '#FFFFFF', 
    fontWeight: '600', 
    fontSize: 15,
  }
});