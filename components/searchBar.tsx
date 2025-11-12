// components/SearchBar.tsx
import React, { useState, useCallback } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, FlatList, Text, Image,  ActivityIndicator} from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useTheme } from '@/hooks/ThemeContext';
import { coinGeckoAPI } from '@/api/api';
import { useRouter } from 'expo-router';
import { debounce } from '@/utils/debounce';

interface SearchResult {
  id: string;
  name: string;
  symbol: string;
  thumb: string;
  market_cap_rank?: number;
}

export default function SearchBar() {
  const { theme } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const searchCoins = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    try {
      const data = await coinGeckoAPI.searchCoins(searchQuery);
      setResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((text: string) => searchCoins(text), 500),
    []
  );

  const handleChangeText = (text: string) => {
    setQuery(text);
    debouncedSearch(text);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

const handlePress = (coin: any) => { 
  router.push({
    pathname: '/coin/[id]',
    params: { id: coin.id }
  });
};

const handleSelectCoin = (coin: any) => {  // make sure to pass the full coin object
  setQuery('');
  setResults([]);
  setShowResults(false);
  handlePress(coin);  // pass the coin here
};

  return (
    <View style={styles.container}>
      <View style={[styles.searchBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Search size={20} color={theme.textSecondary} />
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder="Search coins..."
          placeholderTextColor={theme.textSecondary}
          value={query}
          onChangeText={handleChangeText}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {isSearching && <ActivityIndicator size="small" color={theme.primary} />}
        {query.length > 0 && !isSearching && (
          <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {showResults && results.length > 0 && (
        <View style={[styles.resultsContainer, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.resultItem, { borderBottomColor: theme.border }]}
                onPress={() => handleSelectCoin(item.id)}
                activeOpacity={0.7}
              >
                <Image source={{ uri: item.thumb }} style={styles.resultImage} />
                <View style={styles.resultText}>
                  <Text style={[styles.resultName, { color: theme.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.resultSymbol, { color: theme.textSecondary }]}>
                    {item.symbol?.toUpperCase()}
                    {item.market_cap_rank && ` • #${item.market_cap_rank}`}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {showResults && results.length === 0 && !isSearching && query.trim() && (
        <View style={[styles.emptyContainer, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No coins found for "{query}"
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  resultsContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    maxHeight: 400,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  resultImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  resultText: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  resultSymbol: {
    fontSize: 13,
    fontWeight: '500',
  },
  emptyContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '500',
  },
});