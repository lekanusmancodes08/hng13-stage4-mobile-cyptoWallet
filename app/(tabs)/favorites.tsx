// app/(tabs)/favorites.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '@/hooks/ThemeContext';
import { useFavorites } from '@/hooks/useFavorites';
import { coinGeckoAPI } from '@/api/api'
import CoinCard from '@/components/coinCard'
import EmptyState from '@/components/emptyState'
import { Heart, AlertCircle, Trash2 } from 'lucide-react-native';

interface Coin {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  price_change_percentage_24h?: number;
  market_cap?: number;
}

export default function Favorites() {
  const { theme } = useTheme();
  const { favorites, isLoaded, clearFavorites } = useFavorites();
  const [coins, setCoins] = useState<Coin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded) {
      fetchFavoriteCoins();
    }
  }, [favorites, isLoaded]);

  const fetchFavoriteCoins = async (forceRefresh = false) => {
    if (favorites.length === 0) {
      setCoins([]);
      setIsLoading(false);
      return;
    }

    setError(null);

    try {
      // Fetch all coins to filter favorites
    const allCoins = (await coinGeckoAPI.getCoins(1, 250, 'market_cap_desc', forceRefresh)) as Coin[];

      
      // Filter only favorited coins
const favoriteCoins = allCoins.filter((coin: Coin) =>
  favorites.includes(coin.id)
);

      // Sort by favorite order (most recently added first)
      const sortedCoins = favoriteCoins.sort((a: Coin, b: Coin) => {
        const aIndex = favorites.indexOf(a.id);
        const bIndex = favorites.indexOf(b.id);
        return bIndex - aIndex;
      });

      setCoins(sortedCoins);
    } catch (err: any) {
      setError(err.message || 'Failed to load favorite coins');
      console.error('Fetch favorites error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchFavoriteCoins(true);
  };

  const handleClearAll = () => {
    if (favorites.length > 0) {
      clearFavorites();
    }
  };

  // Loading state
  if (isLoading && !isRefreshing) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Loading favorites...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Favorites</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            {favorites.length} {favorites.length === 1 ? 'coin' : 'coins'}
          </Text>
        </View>
        {favorites.length > 0 && (
          <TouchableOpacity
            style={[styles.clearButton, { backgroundColor: theme.surface }]}
            onPress={handleClearAll}
            activeOpacity={0.7}
          >
            <Trash2 size={16} color={theme.incorrect} />
            <Text style={[styles.clearButtonText, { color: theme.incorrect }]}>
              Clear All
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {error && coins.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          iconColor={theme.incorrect}
          title="Failed to Load Favorites"
          subtitle={error}
          actionLabel="Retry"
          onAction={() => fetchFavoriteCoins(true)}
        />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No Favorites Yet"
          subtitle="Start adding coins to your favorites by tapping the heart icon on any coin card"
        />
      ) : (
        <FlatList
          data={coins}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <CoinCard coin={item} />}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
});