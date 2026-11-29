import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Manufacturers'>;

type Manufacturer = {
  id: number;
  name: string;
  cnpj: string;
  country: string;
  email: string;
};

const ManufacturersScreen = ({ navigation }: Props) => {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchManufacturers = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/fabricantes/`, { headers: authHeaders() }).catch(() => null);
    if (response?.ok) {
      setManufacturers(await response.json());
    } else {
      setError('Não foi possível carregar os fabricantes.');
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchManufacturers();
    }, [fetchManufacturers])
  );

  const renderItem = ({ item }: { item: Manufacturer }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardText}>CNPJ: {item.cnpj}</Text>
      <Text style={styles.cardText}>País: {item.country}</Text>
      <Text style={styles.cardText}>E-mail: {item.email}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fabricantes</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={manufacturers}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreateManufacturer')}>
              <Text style={styles.buttonText}>Cadastrar fabricante</Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhum fabricante cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default ManufacturersScreen;
