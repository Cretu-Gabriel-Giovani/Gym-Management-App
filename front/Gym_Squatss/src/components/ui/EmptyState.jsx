import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const EmptyState = ({ icon, message }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.5,
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});