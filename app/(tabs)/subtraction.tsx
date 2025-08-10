import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RefreshCw, Target, Trophy, Clock } from 'lucide-react-native';

interface GameState {
  target: number;
  numbers: number[];
  selectedNumbers: boolean[];
  currentDifference: number;
  score: number;
  isCorrect: boolean | null;
  timeLeft: number;
  gameActive: boolean;
}

export default function SubtractionGame() {
  const [gameState, setGameState] = useState<GameState>({
    target: 0,
    numbers: [],
    selectedNumbers: [],
    currentDifference: 0,
    score: 0,
    isCorrect: null,
    timeLeft: 10,
    gameActive: false,
  });

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (gameState.gameActive && gameState.timeLeft > 0 && gameState.isCorrect === null) {
      interval = setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 1) {
            Alert.alert(
              'Time\'s Up! ⏰',
              `The correct answer was ${prev.target}`,
              [{ text: 'Try Again', onPress: generateGame }]
            );
            return { ...prev, timeLeft: 0, gameActive: false };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState.gameActive, gameState.timeLeft, gameState.isCorrect]);

  const generateGame = () => {
    // Generate numbers for subtraction puzzle
    const numbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 25) + 5); // 5-30
    
    // Sort numbers in descending order to make subtraction more logical
    numbers.sort((a, b) => b - a);
    
    // Create target by selecting largest number and subtracting 1-3 others
    const largestIndex = 0;
    const numToSubtract = Math.floor(Math.random() * 3) + 1; // 1-3 numbers
    const subtractIndices: number[] = [];
    
    while (subtractIndices.length < numToSubtract) {
      const index = Math.floor(Math.random() * 5) + 1; // Don't include the largest
      if (!subtractIndices.includes(index)) {
        subtractIndices.push(index);
      }
    }
    
    const target = numbers[largestIndex] - subtractIndices.reduce((sum, index) => sum + numbers[index], 0);
    
    // Ensure target is positive
    if (target <= 0) {
      return generateGame(); // Regenerate if target is not positive
    }
    
    setGameState(prev => ({
      ...prev,
      target,
      numbers,
      selectedNumbers: new Array(6).fill(false),
      currentDifference: 0,
      isCorrect: null,
      timeLeft: 10,
      gameActive: true,
    }));
  };

  useEffect(() => {
    generateGame();
  }, []);

  const toggleNumber = (index: number) => {
    if (gameState.isCorrect !== null || !gameState.gameActive || gameState.timeLeft === 0) return;

    const newSelected = [...gameState.selectedNumbers];
    newSelected[index] = !newSelected[index];
    
    const selectedNums = gameState.numbers.filter((_, i) => newSelected[i]);
    
    let newDifference = 0;
    if (selectedNums.length > 0) {
      // Sort selected numbers in descending order
      selectedNums.sort((a, b) => b - a);
      // Start with largest and subtract the rest
      newDifference = selectedNums[0];
      for (let i = 1; i < selectedNums.length; i++) {
        newDifference -= selectedNums[i];
      }
    }

    const isCorrect = newDifference === gameState.target && selectedNums.length > 1;
    
    setGameState(prev => ({
      ...prev,
      selectedNumbers: newSelected,
      currentDifference: newDifference,
      isCorrect: isCorrect ? true : null,
      score: isCorrect ? prev.score + 1 : prev.score,
      gameActive: isCorrect ? false : prev.gameActive,
    }));

    if (isCorrect) {
      setTimeout(() => {
        Alert.alert(
          'Brilliant! 🎉', 
          `You found the correct combination!\nTarget: ${gameState.target}\nYour result: ${newDifference}\nTime remaining: ${gameState.timeLeft}s`,
          [{ text: 'Next Puzzle', onPress: generateGame }]
        );
      }, 500);
    }
  };

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      selectedNumbers: new Array(6).fill(false),
      currentDifference: 0,
      isCorrect: null,
      timeLeft: 10,
      gameActive: true,
    }));
  };

  const getButtonStyle = (index: number) => {
    const isSelected = gameState.selectedNumbers[index];
    const isCorrect = gameState.isCorrect;
    
    if (isSelected && isCorrect === true) {
      return [styles.numberButton, styles.correctButton];
    } else if (isSelected) {
      return [styles.numberButton, styles.selectedButton];
    }
    return [styles.numberButton];
  };

  const getTimerColor = () => {
    if (gameState.timeLeft <= 3) return '#ef4444';
    if (gameState.timeLeft <= 6) return '#f59e0b';
    return '#10b981';
  };

  const selectedCount = gameState.selectedNumbers.filter(Boolean).length;

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#ff6b6b', '#feca57']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Subtraction Challenge</Text>
            <View style={styles.scoreContainer}>
              <Trophy size={20} color="#ff9f43" />
              <Text style={styles.score}>Score: {gameState.score}</Text>
            </View>
          </View>

          <View style={styles.timerContainer}>
            <Clock size={24} color={getTimerColor()} />
            <Text style={[styles.timerText, { color: getTimerColor() }]}>
              {gameState.timeLeft}s
            </Text>
          </View>

          <View style={styles.targetContainer}>
            <Target size={32} color="#ff9f43" />
            <Text style={styles.targetLabel}>Target Number</Text>
            <Text style={styles.targetNumber}>{gameState.target}</Text>
          </View>

          <View style={styles.currentDifferenceContainer}>
            <Text style={styles.currentDifferenceLabel}>
              Current Result {selectedCount > 0 ? `(${selectedCount} numbers)` : ''}
            </Text>
            <Text style={[
              styles.currentDifference,
              gameState.isCorrect === true && styles.correctText
            ]}>
              {selectedCount > 0 ? gameState.currentDifference : '—'}
            </Text>
          </View>

          <Text style={styles.instructionText}>
            Select numbers where largest minus others equals target:
          </Text>

          <View style={styles.numbersGrid}>
            {gameState.numbers.map((number, index) => (
              <TouchableOpacity
                key={index}
                style={getButtonStyle(index)}
                onPress={() => toggleNumber(index)}
                disabled={gameState.isCorrect !== null || !gameState.gameActive || gameState.timeLeft === 0}
              >
                <Text style={[
                  styles.numberText,
                  gameState.selectedNumbers[index] && styles.selectedText
                ]}>
                  {number}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <RefreshCw size={20} color="#ffffff" />
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.newGameButton} onPress={generateGame}>
              <Text style={styles.newGameButtonText}>New Puzzle</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  score: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  timerText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  targetContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  targetLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  targetNumber: {
    color: '#ff9f43',
    fontSize: 48,
    fontWeight: 'bold',
  },
  currentDifferenceContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  currentDifferenceLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  currentDifference: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  correctText: {
    color: '#10b981',
  },
  instructionText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: '500',
  },
  numbersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  numberButton: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selectedButton: {
    backgroundColor: '#ff6b6b',
    borderColor: '#e55656',
  },
  correctButton: {
    backgroundColor: '#10b981',
    borderColor: '#047857',
  },
  numberText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  selectedText: {
    color: '#ffffff',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  newGameButton: {
    flex: 1,
    backgroundColor: 'rgba(34, 197, 94, 0.9)',
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newGameButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});