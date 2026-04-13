import * as Haptics from 'expo-haptics';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ChoiceButton({ option, letter, isSelected, isCorrect, hasAnswered, onSelect }) {

  const handlePress = () => {
    if (!hasAnswered) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onSelect(option);
    }
  };

  let borderColor = 'transparent';
  let textColor = '#D1D5DB';

  if (hasAnswered) {
    if (isCorrect) {
      if (isSelected) {
        borderColor = '#10B981';
      } else {
        borderColor = '#059669'; // Subtler green if they didn't pick it but it's correct
      }
      textColor = '#E5E7EB';
    } else if (isSelected) {
      borderColor = '#EF4444';
      textColor = '#E5E7EB';
    }
  }

  const opacity = hasAnswered && !isCorrect && !isSelected ? 0.5 : 1;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handlePress}
      disabled={hasAnswered}
      style={[
        styles.button,
        {
          borderColor: borderColor,
          opacity: opacity,
        }
      ]}
    >
      <View style={styles.contentWrap}>
        <Text style={[styles.optionText, { color: textColor }]}>
          {letter}.  {option}
        </Text>
      </View>
      
      {/* Inline Feedback */}
      {hasAnswered && isCorrect && isSelected && (
        <View style={styles.feedbackWrap}>
          <Text style={styles.successTitle}>✓  That's right!</Text>
          <Text style={styles.feedbackBody}>
            The material notes that this is the correct answer according to the source text.
          </Text>
        </View>
      )}

      {hasAnswered && isCorrect && !isSelected && (
        <View style={styles.feedbackWrap}>
          <Text style={styles.successTitle}>✓  Correct Answer</Text>
        </View>
      )}
      
      {hasAnswered && isSelected && !isCorrect && (
        <View style={styles.feedbackWrap}>
          <Text style={styles.errorTitle}>✗  Incorrect</Text>
          <Text style={styles.feedbackBody}>
            While possible, the text identifies a different primary choice.
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#22252A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  contentWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  feedbackWrap: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  successTitle: {
    color: '#10B981',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 6,
  },
  errorTitle: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 6,
  },
  feedbackBody: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 20,
    paddingLeft: 4,
  }
});
