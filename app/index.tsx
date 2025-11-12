import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from '@/hooks/ThemeContext';
import GradientText from "@/components/GradientText";

const { width } = Dimensions.get('window');

export default function LoginScreen() {
const router = useRouter();
const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Image
        source={require('@/assets/images/Crypto portfolio-pana.png')}
        style={styles.image}
        resizeMode="contain"
      />
      <Text style={[styles.title, { fontFamily: 'Poppins_700Bold', color: theme.primary }]}>
        See the Future in Real Time
      </Text>

      <Text style={[styles.subtitle, { fontFamily: 'Poppins_400Regular', color: theme.primary }]}>
        Track live crypto prices and trends as it happens.
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={() => router.push("/(tabs)/dashboard")}
      >
        <Text style={styles.buttonText}>Get started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: '90%', height: "50%", marginBottom: 10 },
  title: { fontSize: 29, marginBottom: 1 },
  subtitle: { fontSize: 18,  marginBottom: 64, },
  button: { width: width * 0.85, paddingVertical: 15, borderRadius: 8, justifyContent: 'center', alignItems: 'center',},
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
