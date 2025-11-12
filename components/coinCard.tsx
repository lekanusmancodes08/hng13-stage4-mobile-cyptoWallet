import React from "react"
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native"
import { useRouter } from "expo-router"
import { Star } from "lucide-react-native"
import { useFavorites } from "@/hooks/useFavorites"
import { useTheme } from "@/hooks/ThemeContext"

interface Coin {
  id: string
  name: string
  symbol: string
  image: string
  current_price: number
  price_change_percentage_24h?: number
  market_cap?: number
}

interface CoinCardProps {
  coin: Coin
}

export default function CoinCard({ coin }: CoinCardProps) {
  const { theme } = useTheme();


  const router = useRouter()
  const { favorites, isLoaded, toggleFavorite } = useFavorites()
  const isFavorite = isLoaded && favorites.includes(coin.id)

  const priceChange = coin.price_change_percentage_24h || 0
  const isPositive = priceChange >= 0



const handlePress = (coin: Coin) => {
  router.push({
    pathname: '/coin/[id]',
    params: { id: coin.id }
  });
};

  
  const handleFavorite = (e: any) => {
    e.stopPropagation()
    toggleFavorite(coin.id)
  }

  const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.cardBg,   // replaces "#fff"
    borderWidth: 1,
    borderColor: theme.border,       // replaces "#ddd"
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: theme.shadow,       // replaces "#000"
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  coinInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  coinImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  coinName: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.text,               // replaces "#000"
  },
  coinSymbol: {
    fontSize: 12,
    color: theme.textSecondary,      // replaces "#888"
    textTransform: "uppercase",
  },
  favoriteBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: theme.surface,  // gives subtle background for icons/buttons
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.text,               // replaces "#000"
  },
  priceChange: {
    fontSize: 14,
    fontWeight: "500",
  },
  marketCap: {
    fontSize: 12,
    color: theme.textSecondary,      // replaces "#666"
  },
});


  return (
    <TouchableOpacity  onPress={() => handlePress(coin)} style={styles.card} activeOpacity={0.8}>
      {/* Header Row */}
      <View style={styles.header}>
        <View style={styles.coinInfo}>
          <Image
            source={{ uri: coin.image || "https://via.placeholder.com/40" }}
            style={styles.coinImage}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.coinName} numberOfLines={1}>
              {coin.name}
            </Text>
            <Text style={styles.coinSymbol}>{coin.symbol?.toUpperCase()}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={handleFavorite} style={styles.favoriteBtn}>
          <Star
            size={20}
            color={isFavorite ? "#1f1d86ff" : "#888"}
            fill={isFavorite ? "#2416a8ff" : "none"}
          />
        </TouchableOpacity>
      </View>

      {/* Price Section */}
      <View style={{ marginBottom: 6 }}>
        <Text style={styles.price}>
          ${coin.current_price?.toFixed(2) || "N/A"}
        </Text>
        <Text style={[styles.priceChange, { color: isPositive ? "green" : "red" }]}>
          {isPositive ? "+" : ""}
          {priceChange.toFixed(2)}%
        </Text>
      </View>

      {/* Market Cap */}
      {coin.market_cap && (
        <Text style={styles.marketCap}>
          Market Cap: ${(coin.market_cap / 1e9).toFixed(2)}B
        </Text>
      )}
    </TouchableOpacity>
  )
}

