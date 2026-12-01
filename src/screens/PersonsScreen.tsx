import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Persons'>;

// Mesmos campos do model Person.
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

  const handleDelete = async (id: number) => {
    const response = await fetch(`${API_URL}/pessoas/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setPersons(prev => prev.filter(p => p.id !== id));
    } else {
      setError('Não foi possível excluir a pessoa.');
    }
  };

  const renderItem = ({ item }: { item: Person }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardText}>CPF: {item.cpf}</Text>
      <Text style={styles.cardText}>Telefone: {item.phone}</Text>
      <Text style={styles.cardText}>E-mail: {item.email}</Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('CreatePerson', { person: item })}
        >
          <Text style={styles.buttonText}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
          <Text style={styles.buttonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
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
          ListHeaderComponent={
            <>
              <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('CreatePerson', { person: undefined })}
              >
                <Text style={styles.buttonText}>Nova pessoa</Text>
              </TouchableOpacity>
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma pessoa cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default PersonsScreen;
