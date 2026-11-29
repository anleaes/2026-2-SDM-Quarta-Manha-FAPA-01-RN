import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { colors, styles } from '../styles';

type Vaccine = {
  id: number;
  name: string;
  description: string;
  manufacturer: number;
  required_doses: number;
  interval_days: number;
  price: string;
  is_active: boolean;
  package_insert: string | null;
};

type Manufacturer = {
  id: number;
  name: string;
};

const VaccinesScreen = () => {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchVaccines = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/vacinas/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar as vacinas.');
      setLoading(false);
      return;
    }

    setVaccines(await response.json());

    const resManufacturers = await fetch(`${API_URL}/fabricantes/`, { headers: authHeaders() }).catch(() => null);
    if (resManufacturers?.ok) {
      setManufacturers(await resManufacturers.json());
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchVaccines();
    }, [fetchVaccines])
  );

  const renderItem = ({ item }: { item: Vaccine }) => {
    const manufacturer = manufacturers.find(itemManufacturer => itemManufacturer.id === item.manufacturer);
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardText}>Fabricante: {manufacturer?.name ?? item.manufacturer}</Text>
        <Text style={styles.cardText}>{item.description}</Text>
        <Text style={styles.cardText}>Doses necessárias: {item.required_doses}</Text>
        <Text style={styles.cardText}>Intervalo: {item.interval_days} dias</Text>
        <Text style={styles.cardText}>Preço: R$ {String(item.price).replace('.', ',')}</Text>
        <Text style={styles.cardText}>{item.is_active ? 'Ativa' : 'Inativa'}</Text>
        {item.package_insert ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>Bula anexada</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vacinas</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={vaccines}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma vacina cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default VaccinesScreen;
