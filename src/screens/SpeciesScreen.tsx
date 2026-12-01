import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Species'>;

export type Species = {
  id: number;
  vaccine: number[];
  name: string;
  description: string;
  average_lifespan_years: number;
  is_active: boolean;
};

type Vaccine = {
  id: number;
  name: string;
};

const SpeciesScreen = ({ navigation }: Props) => {
  const [species, setSpecies] = useState<Species[]>([]);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSpecies = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/especies/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar as espécies.');
      setLoading(false);
      return;
    }

    setSpecies(await response.json());

    const resVaccines = await fetch(`${API_URL}/vacinas/`, { headers: authHeaders() }).catch(() => null);
    if (resVaccines?.ok) {
      setVaccines(await resVaccines.json());
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchSpecies();
    }, [fetchSpecies])
  );

  const handleDelete = async (id: number) => {
    const response = await fetch(`${API_URL}/especies/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setSpecies(prev => prev.filter(s => s.id !== id));
    } else {
      setError('Não foi possível excluir a espécie.');
    }
  };

  const renderItem = ({ item }: { item: Species }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardText}>{item.description}</Text>
      <Text style={styles.cardText}>Expectativa de vida: {item.average_lifespan_years} anos</Text>
      <Text style={styles.cardText}>{item.is_active ? 'Ativa' : 'Inativa'}</Text>

      <Text style={styles.cardText}>
        Vacinas: {item.vaccine.length
          ? item.vaccine.map(id => vaccines.find(v => v.id === id)?.name ?? `Vacina ${id}`).join(', ')
          : 'nenhuma'}
      </Text>

      <View style={styles.row}>
        {item.vaccine.map(vaccineId => {
          const vaccine = vaccines.find(v => v.id === vaccineId);
          return (
            <View key={vaccineId} style={styles.tag}>
              <Text style={styles.tagText}>{vaccine?.name ?? `Vacina ${vaccineId}`}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('CreateSpecies', { species: item })}
        >
          <Text style={styles.buttonText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
          <Text style={styles.buttonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
          <Text style={styles.buttonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Espécies</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={species}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              {}
              <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('CreateSpecies', { species: undefined })}
              >
                <Text style={styles.buttonText}>Nova espécie</Text>
              </TouchableOpacity>
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma espécie cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default SpeciesScreen;
