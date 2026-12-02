import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Animals'>;

type SpeciesItem = {
  id: number;
  name: string;
};

type TutorItem = {
  id: number;
  name: string;
};

type Animal = {
  id: number;
  name: string;
  species?: number | null;
  age?: number | null;
  sex?: string | null;
  weight_kg?: number | string | null;
  microchip?: string | null;
  tutor?: number | null;
  photo?: string | null;
};

const resolvePhotoUrl = (photo?: string | null) => {
  if (!photo) return null;
  if (photo.startsWith('http://') || photo.startsWith('https://')) {
    return photo;
  }
  let base = API_URL;
  while (base.endsWith('/')) {
    base = base.slice(0, -1);
  }
  const path = photo.startsWith('/') ? photo : `/${photo}`;
  return `${base}${path}`;
};

const formatSex = (sex?: string | null) => {
  if (sex === 'M') return 'Macho';
  if (sex === 'F') return 'Fêmea';
  return sex || '-';
};

const formatAge = (age?: number | null) => {
  if (age === undefined || age === null) return '-';
  return `${age} ${age === 1 ? 'ano' : 'anos'}`;
};

const AnimalsScreen = ({ navigation }: Props) => {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [tutors, setTutors] = useState<TutorItem[]>([]);
  const [speciesList, setSpeciesList] = useState<SpeciesItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getList = async (path: string) => {
    const response = await fetch(`${API_URL}${path}`, { headers: authHeaders() }).catch(() => null);
    return response?.ok ? await response.json() : [];
  };

  const fetchAnimals = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/animais/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar os animais.');
      setLoading(false);
      return;
    }

    setAnimals(await response.json());
    setTutors(await getList('/tutores/'));
    setSpeciesList(await getList('/especies/'));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAnimals();
    }, [fetchAnimals])
  );

  const handleDelete = async (id: number) => {
    const response = await fetch(`${API_URL}/animais/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setAnimals((prev) => prev.filter((a) => a.id !== id));
    } else {
      setError('Não foi possível excluir o animal.');
    }
  };

  const renderItem = ({ item }: { item: Animal }) => {
    const tutor = tutors.find((t) => t.id === item.tutor);
    const species = speciesList.find((s) => s.id === item.species);
    const speciesName = species ? species.name : 'Não informada';
    const photoUrl = resolvePhotoUrl(item.photo);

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
        <Text style={styles.cardText}>Tutor: {tutor ? tutor.name : '-'}</Text>
        <Text style={styles.cardText}>Espécie: {speciesName}</Text>
        <Text style={styles.cardText}>Sexo: {formatSex(item.sex)}</Text>
        <Text style={styles.cardText}>Idade: {formatAge(item.age)}</Text>
        {item.weight_kg !== null && item.weight_kg !== undefined && item.weight_kg !== '' ? (
          <Text style={styles.cardText}>Peso: {String(item.weight_kg).replace('.', ',')} kg</Text>
        ) : null}
        {item.microchip ? (
          <Text style={styles.cardText}>Microchip: {item.microchip}</Text>
        ) : null}

        <View style={styles.row}>
          <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
            <Text style={styles.buttonText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Animais</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={animals}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreateAnimal')}>
                <Text style={styles.buttonText}>Novo animal</Text>
              </TouchableOpacity>
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhum animal cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default AnimalsScreen;