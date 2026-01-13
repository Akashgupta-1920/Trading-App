import { MaterialIcons as Icon } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../src/context/ThemeContext";

const MarketplaceScreen = () => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = [
    { id: "all", name: "All" },
    { id: "momentum", name: "Momentum" },
    { id: "mean-reversion", name: "Mean Reversion" },
    { id: "breakout", name: "Breakout" },
    { id: "scalping", name: "Scalping" },
    { id: "options", name: "Options" },
  ];

  const strategies = [
    {
      id: 1,
      name: "Momentum Master",
      author: "QuantPro",
      rating: 4.8,
      users: 1245,
      price: 4999,
      returns: 42.5,
      category: "momentum",
      description: "Advanced momentum strategy for NIFTY 50",
    },
    {
      id: 2,
      name: "Swing King",
      author: "AlgoTrader",
      rating: 4.6,
      users: 892,
      price: 2999,
      returns: 28.3,
      category: "mean-reversion",
      description: "Swing trading strategy for stocks",
    },
    {
      id: 3,
      name: "Option Hedge Pro",
      author: "Derivatives Expert",
      rating: 4.9,
      users: 567,
      price: 7999,
      returns: 18.7,
      category: "options",
      description: "Advanced options hedging strategy",
    },
    {
      id: 4,
      name: "Scalper Pro",
      author: "Intraday King",
      rating: 4.5,
      users: 2341,
      price: 3999,
      returns: 35.2,
      category: "scalping",
      description: "High-frequency scalping strategy",
    },
  ];

  const filteredStrategies = strategies.filter((strategy) => {
    const matchesSearch =
      strategy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strategy.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || strategy.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Strategy Marketplace
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Buy & sell profitable strategies
        </Text>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
        <Icon name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search strategies..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Icon name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    selectedCategory === category.id
                      ? colors.primary
                      : "transparent",
                },
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Text
                style={[
                  styles.categoryText,
                  {
                    color:
                      selectedCategory === category.id
                        ? colors.primary
                        : colors.text,
                  },
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Strategy Grid */}
      <View style={styles.strategiesGrid}>
        {filteredStrategies.map((strategy) => (
          <TouchableOpacity
            key={strategy.id}
            style={[styles.strategyCard, { backgroundColor: colors.card }]}
          >
            <View style={styles.strategyHeader}>
              <View>
                <Text style={[styles.strategyName, { color: colors.text }]}>
                  {strategy.name}
                </Text>
                <Text
                  style={[
                    styles.strategyAuthor,
                    { color: colors.textSecondary },
                  ]}
                >
                  by {strategy.author}
                </Text>
              </View>
              <View style={styles.ratingContainer}>
                <Icon name="star" size={16} color="#f59e0b" />
                <Text style={[styles.rating, { color: colors.text }]}>
                  {strategy.rating}
                </Text>
              </View>
            </View>

            <Text
              style={[
                styles.strategyDescription,
                { color: colors.textSecondary },
              ]}
            >
              {strategy.description}
            </Text>

            <View style={styles.strategyStats}>
              <View style={styles.stat}>
                <Icon name="people" size={16} color={colors.textSecondary} />
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {strategy.users.toLocaleString()}
                </Text>
              </View>
              <View style={styles.stat}>
                <Icon name="trending-up" size={16} color={colors.success} />
                <Text style={[styles.statValue, { color: colors.success }]}>
                  {strategy.returns}%
                </Text>
              </View>
            </View>

            <View style={styles.strategyFooter}>
              <Text style={[styles.price, { color: colors.text }]}>
                ₹{strategy.price.toLocaleString()}
              </Text>
              <TouchableOpacity style={styles.buyButton}>
                <Text style={styles.buyButtonText}>Buy Now</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Top Strategies */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Top Rated Strategies
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {strategies
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3)
            .map((strategy) => (
              <View
                key={strategy.id}
                style={[
                  styles.topStrategyCard,
                  { backgroundColor: colors.card },
                ]}
              >
                <View style={styles.topStrategyHeader}>
                  <Text
                    style={[styles.topStrategyName, { color: colors.text }]}
                  >
                    {strategy.name}
                  </Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>TOP</Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.topStrategyAuthor,
                    { color: colors.textSecondary },
                  ]}
                >
                  {strategy.author}
                </Text>
                <Text
                  style={[styles.topStrategyReturns, { color: colors.success }]}
                >
                  +{strategy.returns}% returns
                </Text>
              </View>
            ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 2,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "500",
  },
  strategiesGrid: {
    paddingHorizontal: 16,
  },
  strategyCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  strategyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  strategyName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  strategyAuthor: {
    fontSize: 12,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "600",
  },
  strategyDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  strategyStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
  },
  statValue: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
  },
  strategyFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 20,
    fontWeight: "bold",
  },
  buyButton: {
    backgroundColor: "#00d4aa",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buyButtonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  section: {
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  topStrategyCard: {
    width: 200,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
  },
  topStrategyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  topStrategyName: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  badge: {
    backgroundColor: "#f59e0b",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "bold",
  },
  topStrategyAuthor: {
    fontSize: 12,
    marginBottom: 8,
  },
  topStrategyReturns: {
    fontSize: 14,
    fontWeight: "600",
  },
});

export default MarketplaceScreen;
