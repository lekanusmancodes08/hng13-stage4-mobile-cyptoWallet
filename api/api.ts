// api/coinGeckoService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const BASE_URL = 'https://api.coingecko.com/api/v3';
const CACHE_DURATION = 8 * 60 * 1000; // 5 minutes

interface CacheItem<T> {
  data: T;
  timestamp: number;
}

class CoinGeckoService {
  private async getCachedData<T>(key: string): Promise<T | null> {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const { data, timestamp }: CacheItem<T> = JSON.parse(cached);
      const isExpired = Date.now() - timestamp > CACHE_DURATION;

      if (isExpired) {
        await AsyncStorage.removeItem(key);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Cache read error:', error);
      return null;
    }
  }

  private async setCachedData<T>(key: string, data: T): Promise<void> {
    try {
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheItem));
    } catch (error) {
      console.error('Cache write error:', error);
    }
  }

  private async fetchWithCache<T>(
    url: string,
    cacheKey: string,
    forceRefresh = false
  ): Promise<T> {
    // Check network connectivity
    const netInfo = await NetInfo.fetch();
    const isConnected = netInfo.isConnected && netInfo.isInternetReachable;

    // Try cache first if not forcing refresh
    if (!forceRefresh) {
      const cached = await this.getCachedData<T>(cacheKey);
      if (cached) {
        console.log('Returning cached data for:', cacheKey);
        return cached;
      }
    }

    // If offline and no cache, throw error
    if (!isConnected) {
      throw new Error('No internet connection and no cached data available');
    }

    // Fetch fresh data
    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      
      // Cache the fresh data
      await this.setCachedData(cacheKey, data);
      
      return data;
    } catch (error) {
      // Try to return stale cache if fetch fails
      const staleCache = await this.getCachedData<T>(cacheKey);
      if (staleCache) {
        console.log('Returning stale cache due to fetch error');
        return staleCache;
      }
      throw error;
    }
  }

  async getCoins(
    page: number = 1,
    perPage: number = 20,
    orderBy: string = 'market_cap_desc',
    forceRefresh = false
  ) {
    const params = new URLSearchParams({
      vs_currency: 'usd',
      order: orderBy,
      per_page: perPage.toString(),
      page: page.toString(),
      sparkline: 'true',
      price_change_percentage: '24h',
    });

    const url = `${BASE_URL}/coins/markets?${params}`;
    const cacheKey = `coins_${page}_${perPage}_${orderBy}`;

    return this.fetchWithCache(url, cacheKey, forceRefresh);
  }

  async getCoinById(id: string, forceRefresh = false) {
    const params = new URLSearchParams({
      vs_currency: 'usd',
      sparkline: 'true',
      price_change_percentage: '24h,7d,30d',
      localization: 'false',
    });

    const url = `${BASE_URL}/coins/${id}?${params}`;
    const cacheKey = `coin_${id}`;

    return this.fetchWithCache(url, cacheKey, forceRefresh);
  }

  async searchCoins(query: string) {
    if (!query.trim()) return [];

    const url = `${BASE_URL}/search?query=${encodeURIComponent(query)}`;
    const cacheKey = `search_${query.toLowerCase()}`;

    const data = await this.fetchWithCache(url, cacheKey) as { coins: any[] };
    return data.coins?.slice(0, 20) || [];
  }

  async getCoinMarketChart(id: string, days: number = 7, forceRefresh = false) {
    const params = new URLSearchParams({
      vs_currency: 'usd',
      days: days.toString(),
      interval: days <= 1 ? 'hourly' : 'daily',
    });

    const url = `${BASE_URL}/coins/${id}/market_chart?${params}`;
    const cacheKey = `chart_${id}_${days}`;

    return this.fetchWithCache(url, cacheKey, forceRefresh);
  }

  async clearCache() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(
        key => key.startsWith('coins_') || 
               key.startsWith('coin_') || 
               key.startsWith('search_') ||
               key.startsWith('chart_')
      );
      await AsyncStorage.multiRemove(cacheKeys);
      console.log('Cache cleared successfully');
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }
}

export const coinGeckoAPI = new CoinGeckoService();