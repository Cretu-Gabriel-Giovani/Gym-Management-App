import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  SafeAreaView,
  Keyboard,
  StatusBar,
  ActivityIndicator
} from 'react-native';

// --- CONFIGURARE API (INDEPENDENT) ---
const API_URL = 'http://192.168.1.217:8081/api/chat'; 

const COLORS = {
  primary: '#2E7D32',
  bg: '#F5F7FA',
  white: '#FFFFFF',
  userMsg: '#2E7D32',
  aiMsg: '#FFFFFF',
  textDark: '#1F2937',
  error: '#FFEBEE'
};

export const ChatScreen = () => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // FIX: Initializam cu null
  const flatListRef = useRef(null); 
  
  const [messages, setMessages] = useState([
    { id: '1', text: 'Salut! Sunt asistentul managerului. Cu ce începem?', sender: 'ai' },
  ]);

  // Scroll automat la ultimul mesaj cand apare tastatura
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      // FIX: Folosim operatorul ?. pentru siguranta
      flatListRef.current?.scrollToEnd({ animated: true });
    });
    return () => keyboardDidShowListener.remove();
  }, []);

 const handleSend = async () => {
    if (inputText.trim().length === 0) return;

    // 1. Afisam mesajul utilizatorului
    const userText = inputText;
    const userMsg = { id: Date.now().toString(), text: userText, sender: 'user' };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
        console.log(`Trimitem la: ${API_URL}`);
        
        const response = await fetch(API_URL, { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: userText }) 
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // --- DEBUG: Vezi in consola Metro ce vine de la server ---
        console.log("RĂSPUNS BACKEND:", data); 

        // --- FIX: Verificăm toate posibilitățile de nume ---
        // Serverul poate trimite: botResponse, message, response, sau text
        const responseText = data.botResponse || data.message || data.response || data.text || "✅ Comandă executată, dar serverul nu a returnat text.";

        const aiMsg = { 
            id: (Date.now() + 1).toString(), 
            text: responseText, 
            sender: 'ai' 
        };
        setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
        console.error("Eroare Chat:", error);
        const errorMsg = { 
            id: (Date.now() + 1).toString(), 
            text: `⚠️ Eroare: ${error.message}`, 
            sender: 'ai',
            isError: true
        };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsLoading(false);
    }
  };

  const renderMessageItem = ({ item }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageRow, isUser ? styles.rowUser : styles.rowAi]}>
        {!isUser && (
          <View style={styles.avatarCircle}>
             <Text style={styles.avatarText}>AI</Text>
          </View>
        )}
        <View style={[
          styles.bubble, 
          isUser ? styles.bubbleUser : styles.bubbleAi,
          item.isError && { backgroundColor: COLORS.error, borderColor: 'red' }
        ]}>
          <Text style={[
            styles.messageText, 
            isUser ? styles.textUser : styles.textAi,
            item.isError && { color: '#D32F2F' }
          ]}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      
      <View style={styles.header}>
        <View style={styles.headerStatusDot} />
        <Text style={styles.headerTitle}>Asistent Manager AI</Text>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} 
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          // FIX: Verificare ?.
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            isLoading ? (
                <View style={{ padding: 10, marginLeft: 40 }}>
                    <ActivityIndicator size="small" color="#2E7D32" />
                </View>
            ) : null
          }
        />

        <View style={styles.inputWrapper}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Scrie o comandă..."
              placeholderTextColor="#999"
              multiline
              maxLength={200}
            />
            <TouchableOpacity 
              style={[styles.sendButton, { opacity: inputText.length > 0 ? 1 : 0.5 }]} 
              onPress={handleSend}
              disabled={inputText.length === 0 || isLoading}
            >
               <Text style={styles.sendButtonText}>TRIMITE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  keyboardContainer: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border, elevation: 2 },
  headerStatusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CAF50', marginRight: 8 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textDark },
  listContent: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 24 },
  messageRow: { flexDirection: 'row', marginBottom: 20, alignItems: 'flex-end' },
  rowUser: { justifyContent: 'flex-end' },
  rowAi: { justifyContent: 'flex-start' },
  avatarCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center', marginRight: 10, marginBottom: 4 },
  avatarText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  bubble: { maxWidth: '80%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18 },
  bubbleUser: { backgroundColor: COLORS.userMsg, borderBottomRightRadius: 2 },
  bubbleAi: { backgroundColor: COLORS.aiMsg, borderBottomLeftRadius: 2, borderWidth: 1, borderColor: COLORS.border },
  messageText: { fontSize: 15, lineHeight: 22 },
  textUser: { color: COLORS.white },
  textAi: { color: COLORS.textDark },
  inputWrapper: { backgroundColor: COLORS.bg, padding: 10, paddingBottom: Platform.OS === 'ios' ? 10 : 10 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 24, paddingHorizontal: 6, paddingVertical: 6, borderWidth: 1, borderColor: '#E0E0E0', elevation: 3 },
  textInput: { flex: 1, fontSize: 16, color: COLORS.textDark, maxHeight: 100, paddingHorizontal: 12, paddingVertical: 8 },
  sendButton: { backgroundColor: COLORS.primary, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 16, marginLeft: 6, minWidth: 80, alignItems: 'center' },
  sendButtonText: { color: '#FFF', fontSize: 13, fontWeight: '800' },
});