import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Splash: undefined;
  SensorList: undefined;
  SensorDetail: { sensorId: string; sensorName: string };
};

type SensorDetailRouteProp = RouteProp<RootStackParamList, 'SensorDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const getApiUrl = async () => await AsyncStorage.getItem('API_URL') || 'http://localhost:8081';

export default function SensorDetailScreen() {
  const route = useRoute<SensorDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { sensorId, sensorName } = route.params;

  const [historico, setHistorico] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar histórico real do backend
  const fetchHistorico = async () => {
    setLoading(true);
    const apiUrl = await getApiUrl();
    const res = await fetch(`${apiUrl}/api/readings/${sensorId}`);
    const data = await res.json();
    setHistorico(data.map((l: any) => l.sensorValue));
    setLoading(false);
  };

  useEffect(() => {
    fetchHistorico();
  }, []);

  // Registrar nova leitura via POST
  const handleRegistrarLeitura = async () => {
    const apiUrl = await getApiUrl();
    await fetch(`${apiUrl}/api/readings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sensorId,
        sensorValue: Number((Math.random() * 100).toFixed(2))
      }),
    });
    fetchHistorico();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{sensorName}</Text>
      <Text style={styles.subtitle}>Histórico de Leituras</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#1976D2" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={historico}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item, index }) => (
            <View style={styles.item}>
              <Text style={styles.itemText}>
                {index + 1}ª leitura: {item}
              </Text>
            </View>
          )}
          contentContainerStyle={styles.list}
        />
      )}
      <TouchableOpacity style={styles.button} onPress={fetchHistorico} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Atualizar 🔄</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, { backgroundColor: '#43A047', marginTop: 12 }]} onPress={handleRegistrarLeitura} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Registrar Leitura +</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#9E9E9E', marginTop: 10 }]}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Voltar ↩️</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E3F2FD', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1565C0', textAlign: 'center', marginBottom: 10 },
  subtitle: { fontSize: 18, color: '#424242', textAlign: 'center', marginBottom: 20 },
  list: { paddingBottom: 20 },
  item: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 10, marginBottom: 10, elevation: 3 },
  itemText: { fontSize: 16, color: '#333333' },
  button: { backgroundColor: '#1976D2', paddingVertical: 14, borderRadius: 25, alignItems: 'center', elevation: 4 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
});
