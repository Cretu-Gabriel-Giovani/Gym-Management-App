import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  Modal, Alert, TextInput, SafeAreaView, Platform, KeyboardAvoidingView 
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import ApiService from '../services/ApiService';

// Configurare limbă română
LocaleConfig.locales['ro'] = {
  monthNames: ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'],
  monthNamesShort: ['Ian','Feb','Mar','Apr','Mai','Iun','Iul','Aug','Sep','Oct','Noi','Dec'],
  dayNames: ['Duminică','Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă'],
  dayNamesShort: ['Dum','Lun','Mar','Mie','Joi','Vin','Sâm'],
  today: 'Azi'
};
LocaleConfig.defaultLocale = 'ro';

const AVAILABLE_HOURS = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", 
  "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"
];

export const CalendarScreen = () => {
  const [selectedDate, setSelectedDate] = useState('');
  const [appointments, setAppointments] = useState({});
  
  // --- STATE-URI PENTRU NAVIGARE ÎN INTERIORUL MODALULUI ---
  const [modalVisible, setModalVisible] = useState(false);
  const [currentView, setCurrentView] = useState('form'); // 'form' | 'selectMember' | 'selectTrainer' | 'selectHour'
  
  // Date Backend
  const [trainers, setTrainers] = useState([]);
  const [members, setMembers] = useState([]);

  // Selecțiile Utilizatorului
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedHour, setSelectedHour] = useState('10:00');

  // Search State
  const [searchText, setSearchText] = useState('');

  const loadData = async () => {
    try {
      const appData = await ApiService.appointments.getAll();
      const trData = await ApiService.trainers.getAll();
      const memData = await ApiService.members.getAll();

      const formatted = {};
      appData.forEach(app => {
        if(app.startTime) {
           const dateKey = app.startTime.split('T')[0];
           if (!formatted[dateKey]) formatted[dateKey] = [];
           formatted[dateKey].push(app);
        }
      });
      setAppointments(formatted);
      setTrainers(trData || []);
      setMembers(memData || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { loadData(); }, []);

  // Resetare și deschidere formular
  const openForm = (day) => {
    setSelectedDate(day.dateString);
    setSelectedMember(null);
    setSelectedTrainer(null);
    setSelectedHour('10:00');
    setCurrentView('form'); // Resetăm mereu la formular
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!selectedTrainer || !selectedMember) {
        Alert.alert("Eroare", "Te rog completează toate câmpurile.");
        return;
    }

    const startDateTime = `${selectedDate}T${selectedHour}:00`;
    const h = parseInt(selectedHour.split(':')[0]);
    const endH = (h + 1).toString().padStart(2, '0');
    const endDateTime = `${selectedDate}T${endH}:00:00`;

    const newApp = {
      title: `${selectedMember.name} - ${selectedTrainer.name}`,
      startTime: startDateTime,
      endTime: endDateTime,
      trainerId: selectedTrainer.id,
      memberId: selectedMember.id
    };

    try {
        await ApiService.appointments.create(newApp);
        setModalVisible(false); // Închidem modalul
        loadData();
        Alert.alert("Succes", "Programare salvată!");
    } catch (error) {
        Alert.alert("Eroare", "Nu s-a putut salva.");
    }
  };

  // --- RENDERIZARE DINAMICĂ ÎN FUNCȚIE DE "currentView" ---
  
  // 1. VEDEREA FORMULAR PRINCIPAL
  const renderFormView = () => (
    <View style={styles.viewContent}>
        <Text style={styles.modalTitle}>Adaugă Programare</Text>
        <Text style={styles.modalSubtitle}>{selectedDate}</Text>

        <Text style={styles.label}>Ora</Text>
        <TouchableOpacity style={styles.inputBtn} onPress={() => setCurrentView('selectHour')}>
            <Text style={styles.inputText}>{selectedHour}</Text>
            <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Membru</Text>
        <TouchableOpacity style={styles.inputBtn} onPress={() => { setSearchText(''); setCurrentView('selectMember'); }}>
            <Text style={[styles.inputText, !selectedMember && {color:'#999'}]}>
                {selectedMember ? selectedMember.name : "Selectează Membru"}
            </Text>
            <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Antrenor</Text>
        <TouchableOpacity style={styles.inputBtn} onPress={() => { setSearchText(''); setCurrentView('selectTrainer'); }}>
            <Text style={[styles.inputText, !selectedTrainer && {color:'#999'}]}>
                {selectedTrainer ? selectedTrainer.name : "Selectează Antrenor"}
            </Text>
            <Text style={styles.arrow}>▼</Text>
        </TouchableOpacity>

        <View style={styles.btnRow}>
            <TouchableOpacity style={styles.btnCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnTextCancel}>Anulează</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
                <Text style={styles.btnTextSave}>Salvează</Text>
            </TouchableOpacity>
        </View>
    </View>
  );

  // 2. VEDEREA LISTĂ DE SELECȚIE (Generică pentru Membri/Antrenori)
  const renderSelectionView = (data, onSelect, title) => {
    const filtered = data.filter(item => item.name.toLowerCase().includes(searchText.toLowerCase()));
    
    return (
        <View style={styles.viewContentFull}>
            <View style={styles.selectionHeader}>
                <TouchableOpacity onPress={() => setCurrentView('form')} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Înapoi</Text>
                </TouchableOpacity>
                <Text style={styles.selectionTitle}>{title}</Text>
            </View>
            
            <View style={styles.searchContainer}>
                <TextInput 
                    style={styles.searchInput} 
                    placeholder="Caută..." 
                    value={searchText}
                    onChangeText={setSearchText}
                    autoFocus={true}
                />
            </View>

            <FlatList 
                data={filtered}
                keyExtractor={item => item.id.toString()}
                keyboardShouldPersistTaps="handled"
                renderItem={({item}) => (
                    <TouchableOpacity 
                        style={styles.listItem} 
                        onPress={() => {
                            onSelect(item);
                            setCurrentView('form'); // Ne întoarcem automat la formular
                        }}
                    >
                        <Text style={styles.listItemText}>{item.name}</Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
  };

  // 3. VEDEREA LISTĂ ORE
  const renderHourView = () => (
    <View style={styles.viewContentFull}>
         <View style={styles.selectionHeader}>
            <TouchableOpacity onPress={() => setCurrentView('form')} style={styles.backButton}>
                <Text style={styles.backButtonText}>← Înapoi</Text>
            </TouchableOpacity>
            <Text style={styles.selectionTitle}>Alege Ora</Text>
        </View>
        <FlatList 
            data={AVAILABLE_HOURS}
            keyExtractor={item => item}
            renderItem={({item}) => (
                <TouchableOpacity 
                    style={styles.listItem} 
                    onPress={() => {
                        setSelectedHour(item);
                        setCurrentView('form');
                    }}
                >
                    <Text style={styles.listItemText}>{item}</Text>
                </TouchableOpacity>
            )}
        />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar Manager</Text>
      </View>

      <Calendar
        onDayPress={openForm}
        markedDates={{
          ...Object.keys(appointments).reduce((acc, date) => ({
            ...acc, [date]: { marked: true, dotColor: '#4CAF50' }
          }), {}),
          [selectedDate]: { selected: true, selectedColor: '#4CAF50' }
        }}
        theme={{ todayTextColor: '#4CAF50', arrowColor: '#4CAF50' }}
      />
      
      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>
            {selectedDate ? `Activități pe ${selectedDate}` : 'Selectează o dată'}
        </Text>
        <FlatList
          data={appointments[selectedDate] || []}
          keyExtractor={(item, index) => index.toString()}
          ListEmptyComponent={<Text style={{color:'#999', marginTop:10}}>Nu există programări.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTime}>
                  {item.startTime ? item.startTime.split('T')[1].slice(0,5) : ''}
              </Text>
              <View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  {item.trainer && <Text style={styles.cardSubtitle}>Antrenor: {item.trainer.name}</Text>}
              </View>
            </View>
          )}
        />
      </View>

      {/* --- UN SINGUR MODAL CARE ÎȘI SCHIMBĂ CONȚINUTUL --- */}
      <Modal 
        visible={modalVisible} 
        animationType="slide" 
        presentationStyle="pageSheet" // Arată bine pe iOS
        onRequestClose={() => {
            if (currentView !== 'form') setCurrentView('form');
            else setModalVisible(false);
        }}
      >
        <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
            {currentView === 'form' && renderFormView()}
            {currentView === 'selectMember' && renderSelectionView(members, setSelectedMember, "Alege Membru")}
            {currentView === 'selectTrainer' && renderSelectionView(trainers, setSelectedTrainer, "Alege Antrenor")}
            {currentView === 'selectHour' && renderHourView()}
        </SafeAreaView>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { padding: 20, backgroundColor: '#fff', alignItems: 'center', paddingTop: Platform.OS === 'android' ? 40 : 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  
  listContainer: { flex: 1, padding: 20 },
  listTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, alignItems: 'center', elevation: 2 },
  cardTime: { fontWeight: 'bold', color: '#4CAF50', marginRight: 15, width: 50 },
  cardTitle: { fontWeight: 'bold', fontSize: 16 },
  cardSubtitle: { color: '#666', fontSize: 12 },

  // STILURI MODAL INTERN
  viewContent: { padding: 20, flex: 1 },
  viewContentFull: { flex: 1 },
  
  modalTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginTop: 10 },
  modalSubtitle: { color: '#666', textAlign: 'center', marginBottom: 30 },

  label: { marginTop: 15, marginBottom: 5, fontWeight: '600', color: '#333' },
  inputBtn: { 
    flexDirection: 'row', justifyContent: 'space-between', padding: 15, 
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8, backgroundColor: '#fafafa' 
  },
  inputText: { fontSize: 16, color: '#333' },
  arrow: { color: '#666' },

  btnRow: { flexDirection: 'row', marginTop: 40, gap: 15 },
  btnCancel: { flex: 1, padding: 15, borderRadius: 8, backgroundColor: '#f0f0f0', alignItems: 'center' },
  btnSave: { flex: 1, padding: 15, borderRadius: 8, backgroundColor: '#4CAF50', alignItems: 'center' },
  btnTextCancel: { fontWeight: 'bold', color: '#555' },
  btnTextSave: { fontWeight: 'bold', color: '#fff' },

  // STILURI PENTRU LISTELE DE SELECTIE
  selectionHeader: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  backButton: { padding: 10 },
  backButtonText: { color: '#007AFF', fontSize: 16, fontWeight: 'bold' },
  selectionTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 20 },
  
  searchContainer: { padding: 10, backgroundColor: '#f0f0f0' },
  searchInput: { backgroundColor: '#fff', padding: 10, borderRadius: 8, fontSize: 16 },

  listItem: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  listItemText: { fontSize: 16, color: '#333' }
}); 