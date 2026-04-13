import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ResultsScreen({ score, totalQuestions, answeredCount = totalQuestions, onRestart }) {
  const [bestScore, setBestScore] = useState(0);
  const percentage = Math.round((score / totalQuestions) * 100);
  const wrongCount = answeredCount - score;
  const jumpedCount = totalQuestions - answeredCount;
  
  useEffect(() => {
    if (percentage > 70) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    loadAndSaveHighScore();
  }, []);

  const loadAndSaveHighScore = async () => {
    try {
      const storedHighScore = await AsyncStorage.getItem('@high_score');
      const currentHighScore = storedHighScore ? parseInt(storedHighScore, 10) : 0;
      
      if (score > currentHighScore) {
        await AsyncStorage.setItem('@high_score', score.toString());
        setBestScore(score);
      } else {
        setBestScore(currentHighScore);
      }
    } catch (e) {
      console.error('Failed to load or save high score', e);
    }
  };

  const radius = 55;
    const strokeWidth = 10;
    const circumference = 2 * Math.PI * radius;
    const greenPortion = circumference * (score / totalQuestions);
    const greenAndJumpedPortion = circumference * ((score + jumpedCount) / totalQuestions);

    return (
      <View style={styles.container}>
        {/* Header Text */}
        <Text style={styles.pageTitle}>You did it! Quiz complete.</Text>

        {/* Stats Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            {/* Left: Circular Progress indicating partial right/wrong segments */}
            <View style={styles.circleContainer}>
              <Svg width="120" height="120" viewBox="0 0 120 120">
                {/* White Backing Circle (Wrong portion) */}
                <Circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#FFFFFF"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
                {/* Jumped Progress Arc (Jumped + Right portion backing) */}
                <Circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#FCD34D"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - greenAndJumpedPortion}
                  strokeLinecap="butt"
                  transform="rotate(-90 60 60)"
                />
                {/* Green Progress Arc (Right portion) */}
                <Circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#34A853"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - greenPortion}
                  strokeLinecap="butt"
                  transform="rotate(-90 60 60)"
                />
              </Svg>
              
              <View style={styles.circleTextContainer}>
                <Text style={styles.scoreText}>{score}/{totalQuestions}</Text>
                <Text style={styles.percentText}>{percentage}%</Text>
              </View>
            </View>

            {/* Right: Score Breakdown */}
            <View style={styles.statsContainer}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Right</Text>
                <Text style={[styles.statValue, { color: '#34A853' }]}>{score}</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Wrong</Text>
                <Text style={styles.statValue}>{wrongCount}</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Jumped</Text>
                <Text style={[styles.statValue, { color: '#FCD34D' }]}>{jumpedCount}</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Best</Text>
                <Text style={[styles.statValue, { color: '#60A5FA' }]}>{bestScore}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity 
          style={styles.moreBtn} 
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onRestart();
          }} 
          activeOpacity={0.8}
        >
          <Text style={styles.moreBtnText}>More Questions</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#13151A',
      padding: 24,
      paddingTop: 80,
      alignItems: 'center',
    },
    pageTitle: {
      width: '100%',
      fontSize: 26,
      fontWeight: '600',
      color: '#FFFFFF',
      marginBottom: 30,
      textAlign: 'left',
    },
    card: {
      width: '100%',
      backgroundColor: '#1C1F26',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#2A2D35',
      marginBottom: 40,
    },
    cardContent: {
      padding: 24,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    circleContainer: {
      width: 120,
      height: 120,
      justifyContent: 'center',
      alignItems: 'center',
    },
    circleTextContainer: {
      position: 'absolute',
      justifyContent: 'center',
      alignItems: 'center',
    },
    scoreText: {
      color: '#E5E7EB',
      fontSize: 26,
      fontWeight: '700',
      marginBottom: 2,
    },
    percentText: {
      color: '#9CA3AF',
      fontSize: 16,
      fontWeight: '600',
    },
    statsContainer: {
      flex: 1,
      marginLeft: 32,
      justifyContent: 'center',
    },
    statRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    statLabel: {
      color: '#9CA3AF',
      fontSize: 16,
      fontWeight: '500',
    },
    statValue: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '700',
    },
    moreBtn: {
      width: '100%',
      backgroundColor: '#4F46E5',
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    moreBtnText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: 0.5,
    }
  });
