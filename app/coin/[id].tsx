// app/coin/[id].tsx
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Dimensions} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '@/hooks/ThemeContext';
import { coinGeckoAPI } from '@/api/api';
import { useFavorites } from '@/hooks/useFavorites';
import { ArrowLeft, TrendingUp, TrendingDown, Star } from 'lucide-react-native';

const { width } = Dimensions.get('window');

type TimeRange = '1' | '7' | '30' | '90' | '365';

export default function CoinDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [coin, setCoin] = useState<any>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('7');
  const [isLoading, setIsLoading] = useState(true);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFav = isFavorite(id);

  useEffect(() => {fetchCoinData();}, [id]);

  useEffect(() => {
    if (coin) {
      fetchChartData();
    }
  }, [timeRange, coin]);

  const fetchCoinData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await coinGeckoAPI.getCoinById(id);
      setCoin(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load coin details');
      console.error('Fetch coin error:', err);
    } finally {
      setIsLoading(false);
    }
  };

const fetchChartData = async () => {
  setIsChartLoading(true);
  try {
    const data = await coinGeckoAPI.getCoinMarketChart(id, parseInt(timeRange)) as { prices: number[][] };
    const prices = data.prices.map((p) => p[1]);
    setChartData(prices);
  } catch (err) {
    console.error('Chart fetch error:', err);
  } finally {
    setIsChartLoading(false);
  }
};


  const renderTimeRangeButton = (range: TimeRange, label: string) => {
    const isActive = timeRange === range;
    return (
      <TouchableOpacity
        style={[
          styles.timeButton,
          {
            backgroundColor: isActive ? theme.primary : theme.surface,
            borderColor: isActive ? theme.primary : theme.border,
          },
        ]}
        onPress={() => setTimeRange(range)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.timeButtonText,
            { color: isActive ? '#fff' : theme.text },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error || !coin) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <Text style={[styles.errorText, { color: theme.incorrect }]}>
          {error || 'Coin not found'}
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: theme.primary }]}
          onPress={fetchCoinData}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const priceChange = coin.market_data?.price_change_percentage_24h || 0;
  const isPositive = priceChange >= 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Image source={{ uri: coin.image?.small }} style={styles.headerImage} />
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>{coin.name}</Text>
            <Text style={[styles.headerSymbol, { color: theme.textSecondary }]}>
              {coin.symbol?.toUpperCase()}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => toggleFavorite(id)} style={styles.favoriteButton}>
          <Star
            size={24}
            color={isFav ? '#0e157cff' : theme.textSecondary}
            fill={isFav ? '#0e1633ff' : 'none'}
            strokeWidth={2}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Price Section */}
        <View style={styles.priceSection}>
          <Text style={[styles.currentPrice, { color: theme.text }]}>
            ${coin.market_data?.current_price?.usd?.toLocaleString() || 'N/A'}
          </Text>
          <View style={styles.priceChangeContainer}>
            {isPositive ? (
              <TrendingUp size={20} color={theme.correct} />
            ) : (
              <TrendingDown size={20} color={theme.incorrect} />
            )}
            <Text style={[styles.priceChangeText, { color: isPositive ? theme.correct : theme.incorrect }]}>
              {isPositive ? '+' : ''}{priceChange.toFixed(2)}% (24h)
            </Text>
          </View>
        </View>

        {/* Chart */}
        <View style={[styles.chartContainer, { backgroundColor: theme.cardBg }]}>
          <View style={styles.timeRangeContainer}>
            {renderTimeRangeButton('1', '1D')}
            {renderTimeRangeButton('7', '1W')}
            {renderTimeRangeButton('30', '1M')}
            {renderTimeRangeButton('90', '3M')}
            {renderTimeRangeButton('365', '1Y')}
          </View>

          {isChartLoading ? (
            <View style={styles.chartLoadingContainer}>
              <ActivityIndicator size="small" color={theme.primary} />
            </View>
          ) : chartData ? (
            <LineChart
              data={{
                labels: [],
                datasets: [{ data: chartData }],
              }}
              width={width - 32}
              height={220}
              chartConfig={{
                backgroundColor: theme.cardBg,
                backgroundGradientFrom: theme.cardBg,
                backgroundGradientTo: theme.cardBg,
                decimalPlaces: 2,
                color: (opacity = 1) => theme.primary,
                labelColor: (opacity = 1) => theme.textSecondary,
                style: { borderRadius: 16 },
                propsForDots: {
                  r: '0',
                },
              }}
              bezier
              style={styles.chart}
              withHorizontalLabels={false}
              withVerticalLabels={false}
              withInnerLines={false}
              withOuterLines={false}
              withDots={false}
            />
          ) : null}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Market Cap</Text>
            <Text style={[styles.statValue, { color: theme.text }]}>
              ${(coin.market_data?.market_cap?.usd / 1e9).toFixed(2)}B
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>24h Volume</Text>
            <Text style={[styles.statValue, { color: theme.text }]}>
              ${(coin.market_data?.total_volume?.usd / 1e9).toFixed(2)}B
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>24h High</Text>
            <Text style={[styles.statValue, { color: theme.correct }]}>
              ${coin.market_data?.high_24h?.usd?.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>24h Low</Text>
            <Text style={[styles.statValue, { color: theme.incorrect }]}>
              ${coin.market_data?.low_24h?.usd?.toFixed(2)}
            </Text>
          </View>
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginLeft: 10,
  },
  headerImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSymbol: {
    fontSize: 13,
    fontWeight: '500',
  },
  favoriteButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  priceSection: {
    padding: 24,
    alignItems: 'center',
  },
  currentPrice: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 8,
  },
  priceChangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceChangeText: {
    fontSize: 18,
    fontWeight: '600',
  },
  chartContainer: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  timeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  timeButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chartLoadingContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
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
});