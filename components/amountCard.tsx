import React from 'react';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeftRight, ShoppingBag, DollarSign, Type } from 'lucide-react-native'; 
import { useTheme } from "@/hooks/ThemeContext"

export default function AmountCard() {
  const actions = [
    { label: 'Swap', icon: ArrowLeftRight },
    { label: 'Buy', icon: ShoppingBag },
    { label: 'Sell', icon: DollarSign },
    { label: 'Type', icon: Type },
  ];

const { theme } = useTheme();

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.cardBg,       // replaces "#fff"
    borderWidth: 1,
    borderColor: theme.border,           // replaces "#ddd"
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: theme.shadow,           // replaces "#000"
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    marginTop: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 1,
  },
  coinInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  coinName: {
    fontSize: 46,
    fontWeight: "600",
    color: theme.text,                   // replaces "#000"
  },
  coinSymbol: {
    fontSize: 14,
    color: theme.textSecondary,          // replaces "#888"
    textTransform: "uppercase",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.text,                   // replaces "#000"
  },
  priceChange: {
    fontSize: 14,
    fontWeight: "500",
  },
  bottomContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 1,
  },
  actionCard: {
    flex: 1,
    backgroundColor: theme.surface,      // replaces "#f5f5f5"
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,                              // spacing between icon & text
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.text,                   // replaces "#000"
  },
});

  return (
    <View style={styles.card}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.coinInfo}>
          <View style={{ flex: 1 }}>
            <Text style={styles.coinName} numberOfLines={1}>$0.00</Text>
            <Text style={styles.coinSymbol}>+200 USD</Text>
          </View>
        </View>
      </View>

      {/* Price Section */}
      <View style={{ marginBottom: 2}}>
        <Text style={styles.price}> </Text>
        <Text style={styles.priceChange}> </Text>
      </View>

      {/* Action Buttons (Bottom Cards) */}
      <View style={styles.bottomContainer}>
        {actions.map(({ label, icon: Icon }, index) => (
          <TouchableOpacity key={index} style={styles.actionCard}>
            <Icon size={22} color="#000" />
            <Text style={styles.actionText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

