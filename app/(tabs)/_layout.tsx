import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useTheme } from '@/hooks/ThemeContext';

export default function TabLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: true,
        headerShown: false,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "500" },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          backgroundColor: theme.bg,
          borderTopWidth: 0,
          position: "absolute",
          elevation: 6,
          height: 50,
          paddingBottom: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.1,
          shadowRadius: 40,
        },
      }}
    >
      <Tabs.Screen name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ size, color }) => <Ionicons name="home" size={size} color={color} />
        }}
      />
      <Tabs.Screen name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ size, color }) => <Ionicons name="star" size={size} color={color} />
        }}
      />
    </Tabs>
  );
}