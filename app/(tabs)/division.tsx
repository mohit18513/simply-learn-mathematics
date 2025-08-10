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
  currentQuotient: number;
  score: number;
  isCorrect: boolean | null;
  timeLeft: number;
  gameActive: boolean;
}

export default function DivisionGame() {
  const [gameState, setGameState] = useState<GameState>({
    target: 0,
    numbers: [],
    selectedNumbers: [],
    currentQuotient: 0,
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
    // Generate numbers for division puzzle
    const divisors = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15]; // Good divisors
    const quotients = [2, 3, 4, 5, 6, 7, 8, 9, 10]; // Possible quotients
    
    // Pick a target quotient
    const target = quotients[Math.floor(Math.random() * quotients.length)];
    
    // Pick 1-2 divisors that will create this quotient
    const numDivisors = Math.floor(Math.random() * 2) + 1; // 1-2 divisors
    const selectedDivisors: number[] = [];
    
    for (let i = 0; i < numDivisors; i++) {
      const divisor = divisors[Math.floor(Math.random() * divisors.length)];
      selectedDivisors.push(divisor);
    }
    
    // Calculate the dividend needed
    const totalDivisor = selectedDivisors.reduce((product, num) => product * num, 1);
    const dividend = target * totalDivisor;
    
    // Create the numbers array
    const numbers: number[] = [dividend, ...selectedDivisors];
    
    // Fill the rest with random numbers
    while (numbers.length < 6) {
      const num = Math.floor(Math.random() * 20) + 5; // 5-25
      numbers.push(num);
    }
    
    // Shuffle the array
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    
    setGameState(prev => ({
      ...prev,
      target,
      numbers,
      selectedNumbers: new Array(6).fill(false),
      currentQuotient: 0,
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
    
    let newQuotient = 0;
    if (selectedNums.length > 1) {
      // Sort selected numbers in descending order
      selectedNums.sort((a, b) => b - a);
      // Start with largest and divide by the rest
      newQuotient = selectedNums[0];
      for (let i = 1; i < selectedNums.length; i++) {
        if (selectedNums[i] !== 0) {
          newQuotient = newQuotient / selectedNums[i];
        }
      }
      // Round to handle floating point precision
      newQuotient = Math.round(newQuotient * 100) / 100;
    }

    const isCorrect = newQuotient === gameState.target && selectedNums.length > 1 && Number.isInteger(newQuotient);
    
    setGameState(prev => ({
      ...prev,
      selectedNumbers: newSelected,
      currentQuotient: newQuotient,
      isCorrect: isCorrect ? true : null,
      score: isCorrect ? prev.score + 1 : prev.score,
      gameActive: isCorrect ? false : prev.gameActive,
    }));

    if (isCorrect) {
      setTimeout(() => {
        Alert.alert(
          'Fantastic! 🎉', 
          `You found the correct combination!\nTarget: ${gameState.target}\nYour result: ${newQuotient}\nTime remaining: ${gameState.timeLeft}s`,
          [{ text: 'Next Puzzle', onPress: generateGame }]
        );
      }, 500);
    }
  };

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      selectedNumbers: new Array(6).fill(false),
      currentQuotient: 0,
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
        colors={['#a8edea', '#fed6e3']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Division Challenge</Text>
            <View style={styles.scoreContainer}>
              <Trophy size={20} color="#38bdf8" />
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
            <Target size={32} color="#38bdf8" />
            <Text style={styles.targetLabel}>Target Number</Text>
            <Text style={styles.targetNumber}>{gameState.target}</Text>
          </View>

          <View style={styles.currentQuotientContainer}>
            <Text style={styles.currentQuotientLabel}>
              Current Result {selectedCount > 0 ? `(${selectedCount} numbers)` : ''}
            </Text>
            <Text style={[
              styles.currentQuotient,
              gameState.isCorrect === true && styles.correctText
            ]}>
              {selectedCount > 1 ? gameState.currentQuotient : '—'}
            </Text>
          </View>

          <Text style={styles.instructionText}>
            Select numbers where largest ÷ others equals target:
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
    color: '#38bdf8',
    fontSize: 48,
    fontWeight: 'bold',
  },
  currentQuotientContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  currentQuotientLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  currentQuotient: {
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
    backgroundColor: '#06b6d4',
    borderColor: '#0891b2',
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