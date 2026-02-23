import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { StatsCard } from '../components/stats/StatsCard';
import ApiService from '../services/ApiService';

export const StatsScreen = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await ApiService.stats.getMembersPerTrainer();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Statistici</Text>
        <Text style={styles.subtitle}>Distribuția membrilor pe antrenori</Text>
      </View>

      {/* Stats List */}
      {loading ? (
        <LoadingSpinner />
      ) : stats.length === 0 ? (
        <EmptyState icon="📊" message="Nu există date statistice" />
      ) : (
        <FlatList
          data={stats}
          keyExtractor={(item) => item.trainerId.toString()}
          renderItem={({ item }) => <StatsCard stat={item} />}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  listContent: {
    padding: 15,
  },
});