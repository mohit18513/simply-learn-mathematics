import { Tabs } from 'expo-router';
import { Calculator, Plus, Minus, Divide } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1f2937',
          borderTopColor: '#374151',
          height: 80,
          paddingBottom: 20,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#60a5fa',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Addition',
          tabBarIcon: ({ size, color }) => (
            <Plus size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="subtraction"
        options={{
          title: 'Subtraction',
          tabBarIcon: ({ size, color }) => (
            <Minus size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="multiplication"
        options={{
          title: 'Multiplication',
          tabBarIcon: ({ size, color }) => (
            <Calculator size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="division"
        options={{
          title: 'Division',
          tabBarIcon: ({ size, color }) => (
            <Divide size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}