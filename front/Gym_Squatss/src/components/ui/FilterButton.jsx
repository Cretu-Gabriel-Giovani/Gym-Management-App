import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export const FilterButton = ({ active, onPress, children }) => {
  return (
    <TouchableOpacity
      style={[styles.button, active && styles.activeButton]}
      onPress={onPress}
    >
      <Text style={[styles.text, active && styles.activeText]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    marginRight: 10,
  },
  activeButton: {
    backgroundColor: '#4CAF50',
  },
  text: {
    color: '#333',
    fontWeight: '600',
  },
  activeText: {
    color: '#fff',
  },
});