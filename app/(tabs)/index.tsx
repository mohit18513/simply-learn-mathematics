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
  currentSum: number;
  score: number;
  isCorrect: boolean | null;
  timeLeft: number;
  gameActive: boolean;
}

export default function AdditionGame() {
  const [gameState, setGameState] = useState<GameState>({
    target: 0,
    numbers: [],
    selectedNumbers: [],
    currentSum: 0,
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
    // Generate 6 random numbers between 1-20
    const numbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 20) + 1);
    
    // Randomly select 2-4 numbers to create the target sum
    const numToSelect = Math.floor(Math.random() * 3) + 2; // 2-4 numbers
    const selectedIndices: number[] = [];
    
    while (selectedIndices.length < numToSelect) {
      const index = Math.floor(Math.random() * 6);
      if (!selectedIndices.includes(index)) {
        selectedIndices.push(index);
      }
    }
    
    const target = selectedIndices.reduce((sum, index) => sum + numbers[index], 0);
    
    setGameState(prev => ({
      ...prev,
      target,
      numbers,
      selectedNumbers: new Array(6).fill(false),
      currentSum: 0,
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
    
    const newSum = newSelected.reduce((sum, selected, i) => 
      selected ? sum + gameState.numbers[i] : sum, 0);

    const isCorrect = newSum === gameState.target;
    
    setGameState(prev => ({
      ...prev,
      selectedNumbers: newSelected,
      currentSum: newSum,
      isCorrect: newSum === gameState.target ? true : null,
      score: isCorrect ? prev.score + 1 : prev.score,
      gameActive: isCorrect ? false : prev.gameActive,
    }));

    if (isCorrect) {
      setTimeout(() => {
        Alert.alert(
          'Excellent! 🎉', 
          `You found the correct combination!\nTarget: ${gameState.target}\nYour sum: ${newSum}`,
          [{ text: 'Next Puzzle', onPress: generateGame }]
        );
      }, 500);
    }
  };

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      selectedNumbers: new Array(6).fill(false),
      currentSum: 0,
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
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Addition Challenge</Text>
            <View style={styles.scoreContainer}>
              <Trophy size={20} color="#fbbf24" />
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
            <Target size={32} color="#fbbf24" />
            <Text style={styles.targetLabel}>Target Number</Text>
            <Text style={styles.targetNumber}>{gameState.target}</Text>
          </View>

          <View style={styles.currentSumContainer}>
            <Text style={styles.currentSumLabel}>Current Sum</Text>
            <Text style={[
              styles.currentSum,
              gameState.isCorrect === true && styles.correctText
            ]}>
              {gameState.currentSum}
            </Text>
          </View>

          <Text style={styles.instructionText}>
            Select numbers that add up to the target:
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
    fontSize: 28,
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
    color: '#fbbf24',
    fontSize: 48,
    fontWeight: 'bold',
  },
  currentSumContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  currentSumLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  currentSum: {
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
    backgroundColor: '#3b82f6',
    borderColor: '#1e40af',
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