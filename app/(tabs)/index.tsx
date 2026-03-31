import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import * as Speech from 'expo-speech';

const CLAUDE_API_KEY = 'METS_TA_CLE_ICI';

export default function HomeScreen() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');

  const ask = async (text) => {
    if (!text.trim()) return;
    setLoading(true);
    setInput('');
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': CLAUDE_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          system: "Tu es OSONS AI, l'assistant personnel de Bruno Kalabane, solopreneur à Pougny, fondateur d'Osons Agency (agents IA pour PME), danseur et musicien sous le nom OSONS, développeur de la Méthode Kalabane. Réponds en français, sois concis et direct. Tutoie Bruno.",
          messages: newMessages,
        }),
      });

      const data = await res.json();
      const reply = data.content[0].text;
      setMessages([...newMessages, { role: 'assistant', content: reply }]);
      Speech.speak(reply, { language: 'fr-FR', pitch: 0.9, rate: 0.95 });
    } catch (e) {
      setMessages([...newMessages, { role: 'assistant', content: 'Erreur : ' + e.message }]);
    }
    setLoading(false);
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>⚡ OSONS AI</Text>
      <Text style={s.subtitle}>Bonjour Bruno 👋</Text>

      <ScrollView style={s.chat}>
        {messages.length === 0 && (
          <Text style={s.empty}>Pose-moi une question ou appuie sur un bouton rapide</Text>
        )}
        {messages.map((m, i) => (
          <View key={i} style={m.role === 'user' ? s.user : s.ai}>
            <Text style={s.txt}>{m.content}</Text>
          </View>
        ))}
        {loading && <ActivityIndicator color="#FFD700" style={{ margin: 10 }} />}
      </ScrollView>

      <View style={s.quickButtons}>
        {['Post LinkedIn', 'Idée business', 'Idée beat', 'Ma journée'].map((q, i) => (
          <TouchableOpacity key={i} style={s.quick} onPress={() => ask(q)} disabled={loading}>
            <Text style={s.quickTxt}>{q}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.inputRow}>
        <TextInput
          style={s.input}
          value={input}
          onChangeText={setInput}
          placeholder="Tape ta question..."
          placeholderTextColor="#555"
          onSubmitEditing={() => ask(input)}
        />
        <TouchableOpacity style={s.send} onPress={() => ask(input)} disabled={loading}>
          <Text style={s.sendTxt}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a', padding: 16, paddingTop: 60 },
  title: { color: '#FFD700', fontSize: 26, fontWeight: 'bold', textAlign: 'center' },
  subtitle: { color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 16 },
  chat: { flex: 1, marginBottom: 12 },
  empty: { color: '#333', textAlign: 'center', marginTop: 40, fontSize: 14 },
  user: { backgroundColor: '#1a1a2e', padding: 12, borderRadius: 12, marginBottom: 8, alignSelf: 'flex-end', maxWidth: '80%' },
  ai: { backgroundColor: '#1c1c1c', padding: 12, borderRadius: 12, marginBottom: 8, alignSelf: 'flex-start', maxWidth: '80%', borderLeftWidth: 2, borderLeftColor: '#FFD700' },
  txt: { color: '#eee', fontSize: 14, lineHeight: 20 },
  quickButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  quick: { backgroundColor: '#111', borderWidth: 1, borderColor: '#FFD700', padding: 8, borderRadius: 8 },
  quickTxt: { color: '#FFD700', fontSize: 12 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, backgroundColor: '#111', color: '#fff', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#333' },
  send: { backgroundColor: '#FFD700', padding: 12, borderRadius: 10, justifyContent: 'center' },
  sendTxt: { color: '#000', fontSize: 18, fontWeight: 'bold' },
});