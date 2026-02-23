import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { useMembers } from '../hooks/useMembers';
import { useTrainers } from '../hooks/useTrainers';
import { useMembershipTypes } from '../hooks/useMembershipTypes';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { MemberCard } from '../components/members/MemberCard';
import { MemberForm } from '../components/members/MemberForm';
import ApiService from '../services/ApiService';

const COLORS = {
  primary: '#2E7D32',
  bg: '#F5F7FA',
  white: '#FFFFFF',
  text: '#333333',
  textSecondary: '#888888',
  border: '#E0E0E0',
  red: '#D32F2F',
};

export const DashboardScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTrainerId, setFilterTrainerId] = useState(null);
  const [filterTypeId, setFilterTypeId] = useState(null);
  const [showExpiredOnly, setShowExpiredOnly] = useState(false);
  const [sortAscending, setSortAscending] = useState(false);

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [filterModalType, setFilterModalType] = useState(null); 

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const { members, loading, refresh } = useMembers(); 
  const { trainers } = useTrainers();
  const { membershipTypes } = useMembershipTypes();

  // --- FILTRARE ---
  const filteredMembers = useMemo(() => {
    let result = members.filter((member) => {
      const matchesSearch = 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTrainer = filterTrainerId 
        ? member.trainer?.id === filterTrainerId || member.trainerId === filterTrainerId
        : true;

      const matchesType = filterTypeId
        ? member.membershipType?.id === filterTypeId || member.membershipTypeId === filterTypeId
        : true;

      let matchesExpired = true;
      if (showExpiredOnly) {
        const today = new Date();
        const expiryDate = member.expiryDate ? new Date(member.expiryDate) : null;
        if (expiryDate && expiryDate < today) {
            matchesExpired = true;
        } else {
            matchesExpired = false;
        }
      }

      return matchesSearch && matchesTrainer && matchesType && matchesExpired;
    });

    if (sortAscending) {
        result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [members, searchQuery, filterTrainerId, filterTypeId, showExpiredOnly, sortAscending]);

  // --- HANDLERS ---
  const handleCreateMember = async (data) => {
    try {
      await ApiService.members.create(data);
      setShowFormModal(false);
      refresh();
      Alert.alert('Succes', 'Membru adăugat cu succes!');
    } catch (error) {
      Alert.alert('Eroare', error.message);
    }
  };

  const handleUpdateMember = async (data) => {
    try {
      await ApiService.members.update(editingMember.id, data);
      setShowFormModal(false);
      setEditingMember(null);
      refresh();
      Alert.alert('Succes', 'Membru actualizat cu succes!');
    } catch (error) {
      Alert.alert('Eroare', error.message);
    }
  };

  // --- FUNCTIA DE STERGERE ---
  const handleDeleteMember = async (id) => {
    Alert.alert('Confirmare Ștergere', 'Ești sigur că vrei să ștergi acest membru definitiv?', [
      { text: 'Nu', style: 'cancel' },
      {
        text: 'Da, Șterge',
        style: 'destructive',
        onPress: async () => {
          try {
            await ApiService.members.delete(id);
            // Inchidem modalul daca era deschis
            setShowFormModal(false); 
            setEditingMember(null);
            refresh(); // Reincarcam lista
            Alert.alert('Succes', 'Membru a fost șters!');
          } catch (error) {
            console.error(error);
            Alert.alert('Eroare la ștergere', error.message);
          }
        },
      },
    ]);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setShowFormModal(true);
  };

  const openCreateModal = () => {
    setEditingMember(null);
    setShowFormModal(true);
  };

  const renderFilterOptions = () => {
    const isTrainer = filterModalType === 'trainer';
    const data = isTrainer ? trainers : membershipTypes;
    
    return (
      <View style={{ paddingBottom: 20, width: '100%' }}>
        <TouchableOpacity 
          style={styles.filterOptionItem} 
          onPress={() => {
             isTrainer ? setFilterTrainerId(null) : setFilterTypeId(null);
             setFilterModalOpen(false);
          }}
        >
          <Text style={[styles.filterOptionText, { fontWeight: 'bold' }]}>Toți / Orice</Text>
        </TouchableOpacity>

        {data.map(item => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.filterOptionItem}
            onPress={() => {
                isTrainer ? setFilterTrainerId(item.id) : setFilterTypeId(item.id);
                setFilterModalOpen(false);
            }}
          >
            <Text style={styles.filterOptionText}>
                {item.name || item.type || 'Fără nume'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>{filteredMembers.length} membri găsiți</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={openCreateModal}>
          <Text style={styles.addButtonText}>+ Adaugă</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH SECTION */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
            <TextInput 
                style={styles.searchInput}
                placeholder="Caută după nume sau email..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#999"
            />
            {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Text style={{color: '#999', fontWeight:'bold', fontSize: 16}}>X</Text>
                </TouchableOpacity>
            )}
        </View>

        <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}
        >
            <TouchableOpacity 
                style={[styles.filterPill, sortAscending && styles.filterPillActive]}
                onPress={() => setSortAscending(!sortAscending)}
            >
                <Text style={[styles.filterPillText, sortAscending && styles.filterPillTextActive]}>
                    {sortAscending ? 'Sortat A-Z' : 'Sortează A-Z'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[
                    styles.filterPill, 
                    showExpiredOnly && { backgroundColor: '#FFEBEE', borderColor: COLORS.red }
                ]}
                onPress={() => setShowExpiredOnly(!showExpiredOnly)}
            >
                <Text style={[
                    styles.filterPillText, 
                    showExpiredOnly && { color: COLORS.red, fontWeight: '700' }
                ]}>
                    {showExpiredOnly ? 'Doar Expirați' : 'Expirați'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.filterPill, filterTrainerId && styles.filterPillActive]}
                onPress={() => { setFilterModalType('trainer'); setFilterModalOpen(true); }}
            >
                <Text style={[styles.filterPillText, filterTrainerId && styles.filterPillTextActive]}>
                    {filterTrainerId 
                        ? `Antrenor: ${trainers.find(t => t.id === filterTrainerId)?.name || '...'}`
                        : 'Antrenor'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.filterPill, filterTypeId && styles.filterPillActive]}
                onPress={() => { setFilterModalType('type'); setFilterModalOpen(true); }}
            >
                <Text style={[styles.filterPillText, filterTypeId && styles.filterPillTextActive]}>
                     {filterTypeId 
                        ? `Tip: ${membershipTypes.find(t => t.id === filterTypeId)?.name || '...'}`
                        : 'Tip Ab.'}
                </Text>
            </TouchableOpacity>
        </ScrollView>
      </View>

      {/* LISTA */}
      {loading ? (
        <LoadingSpinner />
      ) : filteredMembers.length === 0 ? (
        <EmptyState message="Nu am găsit membri conform criteriilor." />
      ) : (
        <FlatList
          data={filteredMembers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MemberCard
              member={item}
              onEdit={openEditModal}
              onDelete={handleDeleteMember} // Pasam functia si aici pentru carduri
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* MODAL FORMULAR */}
      <Modal
        visible={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingMember ? 'Editează Membru' : 'Adaugă Membru Nou'}
      >
        <MemberForm
          member={editingMember}
          trainers={trainers}
          membershipTypes={membershipTypes}
          onSubmit={editingMember ? handleUpdateMember : handleCreateMember}
          onCancel={() => setShowFormModal(false)}
          onDelete={handleDeleteMember} // Pasam functia de stergere catre Formular
        />
      </Modal>

      {/* MODAL FILTRE */}
      <Modal
        visible={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        title={filterModalType === 'trainer' ? 'Alege Antrenor' : 'Alege Tip Abonament'}
      >
        {renderFilterOptions()}
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: COLORS.white },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.primary, letterSpacing: 0.5 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  addButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4 },
  addButtonText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  searchSection: { backgroundColor: COLORS.white, paddingHorizontal: 0, paddingBottom: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, zIndex: 1, marginBottom: 10 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 12, height: 44, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB', marginHorizontal: 20 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text, height: '100%' },
  filterScrollContent: { paddingHorizontal: 20, gap: 10 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E0E0E0', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  filterPillActive: { backgroundColor: '#E8F5E9', borderColor: COLORS.primary },
  filterPillText: { fontSize: 13, fontWeight: '600', color: '#666' },
  filterPillTextActive: { color: COLORS.primary, fontWeight: '700' },
  listContent: { padding: 15, paddingTop: 5 },
  filterOptionItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', width: '100%', alignItems: 'center' },
  filterOptionText: { fontSize: 16, color: '#000000', textAlign: 'center', fontWeight: '500' },
});