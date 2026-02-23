import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Modal,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

export const MemberForm = ({
  member,
  trainers = [],
  membershipTypes = [],
  onSubmit,
  onCancel,
  onDelete, 
}) => {
  // --- STATE ---
  const [formData, setFormData] = useState({
    name: member?.name || '',
    email: member?.email || '',
    // AICI E SCHIMBAREA: Initializam cu null sau string gol, nu fortam valoare
    trainerId: member?.trainer?.id?.toString() || '',
    membershipTypeId: member?.membershipType?.id?.toString() || '',
  });

  const [showTrainerPicker, setShowTrainerPicker] = useState(false);
  const [showMembershipPicker, setShowMembershipPicker] = useState(false);

  // --- SUBMIT ---
  const handleSubmit = () => {
    // Validam doar Nume, Email si Tip Abonament (Antrenor e optional)
    if (!formData.name || !formData.email || !formData.membershipTypeId) {
      Alert.alert('Incomplet', 'Te rog completează Nume, Email și Tipul de Abonament!');
      return;
    }

    // Construim obiectul payload
    const payload = {
      name: formData.name,
      email: formData.email,
      // AICI E SCHIMBAREA: Trimitem obiect trainer doar daca s-a selectat ceva valid
      trainer: formData.trainerId ? { id: parseInt(formData.trainerId) } : null,
      membershipType: { id: parseInt(formData.membershipTypeId) },
    };

    onSubmit(payload);
  };

  // --- DELETE CONFIRMATION ---
  const handleDeleteConfirm = () => {
    Alert.alert(
      'Șterge Membru',
      'Ești sigur că vrei să ștergi acest membru? Acțiunea este ireversibilă.',
      [
        { text: 'Anulează', style: 'cancel' },
        { 
          text: 'Șterge', 
          style: 'destructive', 
          onPress: () => onDelete && onDelete(member.id) 
        },
      ]
    );
  };

  // --- HELPER FUNCTIONS ---
  const getItemLabel = (item, type) => {
    if (!item) return '';
    if (type === 'trainer') return item.name;
    if (type === 'membership') return `${item.type} - ${item.price} RON`;
    return '';
  };

  const getSelectedLabel = (collection, selectedId, type) => {
    if (!selectedId) return type === 'trainer' ? "Fără antrenor (Opțional)" : "Selectează abonament";
    const item = collection.find(t => t.id.toString() === selectedId);
    return item ? getItemLabel(item, type) : "";
  };

  // --- COMPONENTA MODAL PICKER (iOS) ---
  const renderIOSPickerModal = (visible, setVisible, selectedValue, onValueChange, items, type) => {
    return (
      <Modal visible={visible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={styles.doneButton}>Gata</Text>
              </TouchableOpacity>
            </View>
            
            <Picker
              selectedValue={selectedValue}
              onValueChange={onValueChange}
              style={{ height: 200 }}
            >
              {/* OPTIUNEA GOALA / FARA ANTRENOR */}
              <Picker.Item 
                  label={type === 'trainer' ? "Fără antrenor" : "Alege abonament..."} 
                  value="" 
                  color={type === 'trainer' ? "#000" : "#999"} 
              />
              
              {items.map((item) => (
                <Picker.Item
                  key={item.id}
                  label={getItemLabel(item, type)}
                  value={item.id.toString()}
                  color="#000"
                />
              ))}
            </Picker>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.form}>
        
        {/* NUME */}
        <Text style={styles.label}>Nume *</Text>
        <TextInput
          style={styles.input}
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          placeholder="Introduceți numele"
          placeholderTextColor="#999"
        />

        {/* EMAIL */}
        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          value={formData.email}
          onChangeText={(text) => setFormData({ ...formData, email: text })}
          placeholder="email@example.com"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* ANTRENOR (OPTIONAL) */}
        <Text style={styles.label}>Antrenor (Opțional)</Text>
        {Platform.OS === 'ios' ? (
          <>
            <TouchableOpacity 
              style={styles.selectorButton} 
              onPress={() => setShowTrainerPicker(true)}
            >
              <Text style={[styles.selectorText, !formData.trainerId && styles.placeholderText]}>
                {getSelectedLabel(trainers, formData.trainerId, 'trainer')}
              </Text>
            </TouchableOpacity>
            {renderIOSPickerModal(
              showTrainerPicker, 
              setShowTrainerPicker, 
              formData.trainerId, 
              (val) => setFormData({ ...formData, trainerId: val }), 
              trainers, 
              'trainer'
            )}
          </>
        ) : (
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.trainerId}
              onValueChange={(value) => setFormData({ ...formData, trainerId: value })}
            >
              {/* AICI ESTE OPTIUNEA FARA ANTRENOR PENTRU ANDROID */}
              <Picker.Item label="Fără antrenor" value="" color="#666" />
              
              {trainers.map((trainer) => (
                <Picker.Item key={trainer.id} label={trainer.name} value={trainer.id.toString()} />
              ))}
            </Picker>
          </View>
        )}

        {/* ABONAMENT */}
        <Text style={styles.label}>Tip Abonament *</Text>
        {Platform.OS === 'ios' ? (
           <>
            <TouchableOpacity 
              style={styles.selectorButton} 
              onPress={() => setShowMembershipPicker(true)}
            >
              <Text style={[styles.selectorText, !formData.membershipTypeId && styles.placeholderText]}>
                {getSelectedLabel(membershipTypes, formData.membershipTypeId, 'membership')}
              </Text>
            </TouchableOpacity>
             {renderIOSPickerModal(
              showMembershipPicker, 
              setShowMembershipPicker, 
              formData.membershipTypeId, 
              (val) => setFormData({ ...formData, membershipTypeId: val }), 
              membershipTypes,
              'membership'
            )}
           </>
        ) : (
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.membershipTypeId}
              onValueChange={(value) => setFormData({ ...formData, membershipTypeId: value })}
            >
              <Picker.Item label="Selectează abonament" value="" color="#999" />
              {membershipTypes.map((type) => (
                <Picker.Item
                  key={type.id}
                  label={`${type.type} - ${type.price} RON`}
                  value={type.id.toString()}
                />
              ))}
            </Picker>
          </View>
        )}

        {/* ZONA BUTOANE */}
        <View style={styles.actionButtonsContainer}>
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
            >
              <Text style={styles.cancelText}>Anulează</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.submitButton]}
              onPress={handleSubmit}
            >
              <Text style={styles.submitText}>
                {member ? 'Actualizează' : 'Adaugă'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Buton STERGE */}
          {member && (
            <TouchableOpacity 
              style={styles.deleteButton} 
              onPress={handleDeleteConfirm}
            >
              <Text style={styles.deleteText}>Șterge acest membru</Text>
            </TouchableOpacity>
          )}
        </View>

      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    gap: 15,
    paddingHorizontal: 5,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    height: 50,
  },
  selectorButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    height: 50,
    justifyContent: 'center',
  },
  selectorText: {
    fontSize: 16,
    color: '#000',
  },
  placeholderText: {
    color: '#999',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  modalHeader: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'flex-end',
    backgroundColor: '#f8f8f8',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  doneButton: {
    color: '#007AFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  actionButtonsContainer: {
    marginTop: 20,
    gap: 15,
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
  },
  cancelText: {
    color: '#333',
    fontWeight: '600',
    fontSize: 16,
  },
  submitText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  deleteText: {
    color: '#D32F2F',
    fontWeight: '600',
    fontSize: 15,
  },
});