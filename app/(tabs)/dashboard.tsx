import React, { useState, useEffect } from 'react';
import {View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, ActivityIndicator} from 'react-native';
import { useTheme } from '@/hooks/ThemeContext';
import { coinGeckoAPI } from '@/api/api';
import CoinCard from '@/components/coinCard';
import SearchBar from '@/components/searchBar';
import { TrendingUp, TrendingDown, DollarSign, Filter, FilterXIcon, FunnelIcon, Funnel } from 'lucide-react-native';
import AmountCard from '@/components/amountCard';

interface Coin {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  price_change_percentage_24h?: number;
  market_cap?: number;
  sparkline_in_7d?: {
    price: number[];
  };
}

type SortOption = 'market_cap_desc' | 'market_cap_asc' | 'price_desc' | 'price_asc';

export default function Dashboard() {
  const { theme } = useTheme();
  const [coins, setCoins] = useState<Coin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('market_cap_desc');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchCoins(true);
  }, [sortBy]);

  const fetchCoins = async (reset = false, forceRefresh = false) => {
    if (reset) {
      setIsLoading(true);
      setPage(1);
    }

    setError(null);

    try {
      const currentPage = reset ? 1 : page;
    const data = await coinGeckoAPI.getCoins(currentPage, 50, sortBy, forceRefresh) as Coin[];

      
      if (reset) {
        setCoins(data);
      } else {
        setCoins(prev => [...prev, ...data]);
      }

      setHasMore(data.length === 50);
      if (!reset) setPage(prev => prev + 1);
    } catch (err: any) {
      setError(err.message || 'Failed to load coins. Please try again.');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCoins(true, true);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      fetchCoins(false);
    }
  };

  const renderFooter = () => {
    if (!isLoading || isRefreshing) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={theme.primary} />
      </View>
    );
  };

  if (isLoading && !isRefreshing && coins.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Loading coins...
        </Text>
      </View>
    );
  }

  if (error && coins.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <Text style={[styles.errorText, { color: theme.incorrect }]}>{error}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: theme.primary }]}
          onPress={() => fetchCoins(true)}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

return (
  <View style={[styles.container, { backgroundColor: theme.bg }]}>
    
    {/* Fixed Header */}
    <View>
      <AmountCard />
      <View style={styles.header}>
        <SearchBar />
      </View>
    </View>

    {/* Scrollable Coin List */}
    <FlatList
      data={coins}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CoinCard coin={item} />}
      ListFooterComponent={renderFooter}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={theme.primary}
          colors={[theme.primary]}
        />
      }
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      contentContainerStyle={[styles.listContent, { paddingTop: HEADER_HEIGHT }]}
      showsVerticalScrollIndicator={false}
    />
  </View>
);

}

const HEADER_HEIGHT = 10; // adjust based on AmountCard + SearchBar + padding

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    padding: 2,
    gap: 16,
    marginBottom: 10
  },
  listContent: {
    paddingBottom: 40, // more breathing room
  },
  sortContainer: {
    flexDirection: 'row',
    gap: 1,
  },
  sortButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },

  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  //   paddingVertical: 20,
  //   alignItems: 'center',
  // },
})
