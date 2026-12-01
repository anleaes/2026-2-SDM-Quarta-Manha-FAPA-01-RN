import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Batch = {
  id: number;
  vaccine: number;
  number: string;
  fabrication_date: string;
  expiration_date: string;
  quantity: number;
};

type Vaccine = {
  id: number;
  name: string;
};

type Props = DrawerScreenProps<DrawerParamList, 'Batches'>;

const BatchesScreen = ({ navigation }: Props) => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/lotes/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar os lotes.');
      setLoading(false);
      return;
    }

    setBatches(await response.json());
    const vaccinesResponse = await fetch(`${API_URL}/vacinas/`, { headers: authHeaders() }).catch(() => null);
    if (vaccinesResponse?.ok) {
      setVaccines(await vaccinesResponse.json());
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchBatches();
    }, [fetchBatches])
  );

  const renderItem = ({ item }: { item: Batch }) => {
    const vaccine = vaccines.find(vaccine => vaccine.id === item.vaccine);
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{vaccine?.name ?? 'Vacina ' + item.vaccine}</Text>
        <Text style={styles.cardText}>Fabricação: {item.fabrication_date.split('-').reverse().join('/')}</Text>
        <Text style={styles.cardText}>Validade: {item.expiration_date.split('-').reverse().join('/')}</Text>
        <Text style={styles.cardText}>Quantidade: {item.quantity}</Text>
        <View style={styles.tag}>
          <Text style={styles.tagText}>Lote {item.number}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lotes</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={batches}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreateBatch')}>
              <Text style={styles.buttonText}>Cadastrar lote</Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhum lote cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default BatchesScreen;
