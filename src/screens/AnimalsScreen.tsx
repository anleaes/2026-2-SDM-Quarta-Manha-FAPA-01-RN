import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Animals'>;

type SpeciesItem = {
  id: number;
  name?: string;
  nome?: string;
};

type Animal = {
  id: number;
  name: string;
  species?: number | string | { id?: number; name?: string; nome?: string } | null;
  birth_date?: string | null;
  age?: number | string | null;
  sex?: string | null;
  weight_kg?: number | string | null;
  microchip?: string | null;
  tutor?: number | string | { id?: number; name?: string } | null;
  tutor_name?: string | null;
  photo?: string | null;
};

const resolvePhotoUrl = (photo?: string | null): string | null => {
  if (!photo) return null;
  if (photo.startsWith('http://') || photo.startsWith('https://')) {
    return photo;
  }
  const base = API_URL.replace(/\/+$/, '');
  const path = photo.startsWith('/') ? photo : `/${photo}`;
  return `${base}${path}`;
};

const AnimalsScreen = ({ navigation }: Props) => {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [speciesMap, setSpeciesMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAnimalsAndSpecies = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const [animalsRes, speciesRes] = await Promise.all([
        fetch(`${API_URL}/animais/`, { headers: authHeaders() }),
        fetch(`${API_URL}/especies/`, { headers: authHeaders() }),
      ]);

      if (!animalsRes.ok) {
        setError('Não foi possível carregar os animais.');
        setAnimals([]);
        return;
      }

      const animalsData = await animalsRes.json();
      const animalList: Animal[] = Array.isArray(animalsData)
        ? animalsData
        : (animalsData.results ?? []);
      setAnimals(animalList);

      if (speciesRes.ok) {
        const speciesData = await speciesRes.json();
        const speciesList: SpeciesItem[] = Array.isArray(speciesData)
          ? speciesData
          : (speciesData.results ?? []);
        const map: Record<number, string> = {};
        for (const item of speciesList) {
          const label = item.name ?? item.nome;
          if (typeof item.id === 'number' && label) {
            map[item.id] = label;
          }
        }
        setSpeciesMap(map);
      }
    } catch {
      setError('Erro de conexão ao buscar animais.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAnimalsAndSpecies(false);
    }, [fetchAnimalsAndSpecies])
  );

  const getSpeciesLabel = (species: Animal['species']): string => {
    if (species === null || species === undefined || species === '') {
      return 'Não informada';
    }
    if (typeof species === 'object') {
      const objLabel = species.name ?? species.nome;
      if (objLabel) return objLabel;
      if (typeof species.id === 'number' && speciesMap[species.id]) {
        return speciesMap[species.id];
      }
      return 'Não informada';
    }
    if (typeof species === 'number') {
      return speciesMap[species] ?? `Espécie #${species}`;
    }
    const numericId = Number(species);
    if (!Number.isNaN(numericId) && speciesMap[numericId]) {
      return speciesMap[numericId];
    }
    return species;
  };

  const getTutorLabel = (animal: Animal): string | null => {
    if (animal.tutor_name) return animal.tutor_name;
    if (typeof animal.tutor === 'object' && animal.tutor?.name) {
      return animal.tutor.name;
    }
    if (animal.tutor !== null && animal.tutor !== undefined && animal.tutor !== '') {
      return `Tutor #${animal.tutor}`;
    }
    return null;
  };

  const renderItem = ({ item }: { item: Animal }) => {
    const photoUrl = resolvePhotoUrl(item.photo);
    const tutorLabel = getTutorLabel(item);

    return (
      <View style={styles.card}>
        {photoUrl ? (
          <Image
            source={{ uri: photoUrl }}
            style={{ width: '100%', height: 160, borderRadius: 8, marginBottom: 8 }}
            resizeMode="cover"
          />
        ) : null}

        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardText}>Espécie: {getSpeciesLabel(item.species)}</Text>
        {item.sex ? <Text style={styles.cardText}>Sexo: {item.sex}</Text> : null}
        {item.age !== null && item.age !== undefined && item.age !== '' ? (
          <Text style={styles.cardText}>Idade: {item.age}</Text>
        ) : null}
        {item.birth_date ? (
          <Text style={styles.cardText}>Nascimento: {item.birth_date}</Text>
        ) : null}
        {item.weight_kg !== null && item.weight_kg !== undefined && item.weight_kg !== '' ? (
          <Text style={styles.cardText}>Peso: {item.weight_kg} kg</Text>
        ) : null}
        {item.microchip ? (
          <Text style={styles.cardText}>Microchip: {item.microchip}</Text>
        ) : null}
        {tutorLabel ? <Text style={styles.cardText}>Tutor: {tutorLabel}</Text> : null}
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.blue} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Animais</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={animals}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchAnimalsAndSpecies(true)}
            colors={[colors.blue]}
          />
        }
        ListEmptyComponent={
        !error ? <Text style={styles.cardText}>Nenhum animal cadastrado.</Text> : undefined
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      />

      <TouchableOpacity
        style={[styles.button, { marginTop: 12 }]}
        onPress={() => navigation.navigate('CreateAnimal')}
      >
        <Text style={styles.buttonText}>Novo animal</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AnimalsScreen;