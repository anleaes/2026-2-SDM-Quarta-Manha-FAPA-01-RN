import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Persons'>;

export type Person = {
  id: number;
  name: string;
  cpf: string;
  phone: string;
  email: string;
};

const PersonsScreen = ({ navigation }: Props) => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPersons = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/pessoas/`, { headers: authHeaders() }).catch(() => null);
    if (response?.ok) {
      setPersons(await response.json());
    } else {
      setError('Não foi possível carregar as pessoas.');
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPersons();
    }, [fetchPersons])
  );

  const renderItem = ({ item }: { item: Person }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardText}>CPF: {item.cpf}</Text>
      <Text style={styles.cardText}>Telefone: {item.phone}</Text>
      <Text style={styles.cardText}>E-mail: {item.email}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pessoas</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={persons}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={<>{error ? <Text style={styles.error}>{error}</Text> : null}</>}
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma pessoa cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default PersonsScreen;
