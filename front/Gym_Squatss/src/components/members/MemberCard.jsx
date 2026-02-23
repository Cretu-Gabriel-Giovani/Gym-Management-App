import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export const MemberCard = ({ member, onEdit }) => {
  
  const getInitials = (name) => {
    return name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '??';
  };

  const getAvatarColor = (type) => {
    const typeLower = type?.toLowerCase() || '';
    if (typeLower.includes('gold')) return '#FFD700';
    if (typeLower.includes('silver')) return '#C0C0C0';
    if (typeLower.includes('bronze')) return '#CD7F32';
    return '#4CAF50';
  };

  // Verificăm dacă e expirat
  const isExpired = () => {
    if (!member.expiryDate) return false; // Dacă nu are dată, nu e expirat
    const today = new Date();
    const expiry = new Date(member.expiryDate);
    // Resetăm ora pentru comparație corectă doar pe zile
    today.setHours(0,0,0,0);
    return today > expiry;
  };

  const expired = isExpired();

  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        expired ? styles.cardExpired : {} // Aplicăm stil roșu dacă e expirat
      ]} 
      onPress={() => onEdit(member)} 
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: getAvatarColor(member.membershipType?.type) }]}>
          <Text style={styles.avatarText}>{getInitials(member.name)}</Text>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.name}>{member.name}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{member.membershipType?.type}</Text>
            </View>
          </View>
          
          <Text style={styles.email}>{member.email}</Text>
          
          <View style={styles.footerRow}>
             <Text style={styles.trainerLabel}>Antrenor: </Text>
             <Text style={styles.trainerName}>{member.trainer?.name || 'Neselectat'}</Text>
          </View>

          {/* Afișare Dată și Alertă */}
          <View style={styles.expiryContainer}>
            <Text style={[styles.expiryText, expired && styles.expiredTextRed]}>
               {expired ? '⚠️ EXPIRAT: ' : 'Expiră: '} 
               {member.expiryDate || 'N/A'}
            </Text>
          </View>

        </View>
        <Text style={styles.chevron}>›</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  cardExpired: {
    borderColor: '#ff4444',
    borderWidth: 2,
    backgroundColor: '#fff5f5' // Ușor fundal roșcat
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  infoContainer: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 8 },
  name: { fontSize: 16, fontWeight: '700', color: '#1a1a1a' },
  badge: { backgroundColor: '#f0f9f0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, borderWidth: 1, borderColor: '#d0e5d0' },
  badgeText: { fontSize: 10, fontWeight: '600', color: '#2e7d32', textTransform: 'uppercase' },
  email: { fontSize: 13, color: '#888', marginBottom: 6 },
  footerRow: { flexDirection: 'row', alignItems: 'center' },
  trainerLabel: { fontSize: 12, color: '#999' },
  trainerName: { fontSize: 12, color: '#555', fontWeight: '500' },
  chevron: { fontSize: 24, color: '#ddd', fontWeight: '300', marginLeft: 10, marginTop: -5 },
  
  // Stiluri noi pentru dată
  expiryContainer: { marginTop: 5 },
  expiryText: { fontSize: 12, color: '#666' },
  expiredTextRed: { color: '#d32f2f', fontWeight: 'bold' }
});