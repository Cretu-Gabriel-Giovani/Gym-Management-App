import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar, 
  Platform 
} from 'react-native';

// Importam Ecranele
import { DashboardScreen } from './src/screens/DashboardScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { ChatScreen } from './src/screens/ChatScreen'; 
import { CalendarScreen } from './src/screens/CalendarScreen'; 
import { ChatProvider } from './src/context/ChatContext';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F7FA',
  white: '#FFFFFF',
  navBorder: '#EEEEEE',
  activeNavBg: '#E8F5E9',
  textInactive: '#9E9E9E',
  textActive: '#2E7D32'
};

export default function App() {
  const [activeScreen, setActiveScreen] = useState('dashboard');

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard': return <DashboardScreen />;
      case 'calendar': return <CalendarScreen />;
      case 'stats': return <StatsScreen />;
      case 'chat': return <ChatScreen />;
      default: return <DashboardScreen />;
    }
  };

  const MenuButton = ({ screenName, label }) => {
    const isActive = activeScreen === screenName;
    return (
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => setActiveScreen(screenName)}
        activeOpacity={0.7}
      >
        <View style={[styles.navItemContent, isActive && styles.navItemContentActive]}>
          <Text style={[styles.navText, isActive && styles.navTextActive]}>
            {label}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ChatProvider>
      {/* 1. Header Verde Sus */}
      <SafeAreaView style={{ flex: 0, backgroundColor: COLORS.primary }} />
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* 2. Corpul Aplicatiei */}
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>GYM MANAGEMENT</Text>
        </View>

        <View style={styles.content}>
          {renderScreen()}
        </View>

        <View style={styles.bottomNav}>
          <MenuButton screenName="dashboard" label="DASHBOARD" />
          <MenuButton screenName="calendar" label="CALENDAR" />
          <MenuButton screenName="stats" label="STATISTICI" />
          <MenuButton screenName="chat" label="AI CHAT" />
        </View>
      </SafeAreaView>
    </ChatProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.primary, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif' },
  content: { flex: 1, backgroundColor: COLORS.background },
  bottomNav: { flexDirection: 'row', backgroundColor: COLORS.white, paddingTop: 12, paddingBottom: Platform.OS === 'android' ? 12 : 0, borderTopWidth: 1, borderTopColor: COLORS.navBorder, elevation: 8 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navItemContent: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: 'transparent' },
  navItemContentActive: { backgroundColor: COLORS.activeNavBg },
  navText: { fontSize: 10, fontWeight: '600', color: COLORS.textInactive, letterSpacing: 0.5, textTransform: 'uppercase' },
  navTextActive: { color: COLORS.textActive, fontWeight: '800' },
});