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
  name?: string;
  nome?: string;
};

type TutorItem = {
  id: number;
  name: string;
};

type Animal = {
  id: number;
  name: string;
  species?: number | null;
  birth_date?: string | null;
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
  const base = API_URL.replace(/\/+$/, '');
  const path = photo.startsWith('/') ? photo : `/${photo}`;
  return `${base}${path}`;
};

const formatSex = (sex?: string | null) => {
  if (sex === 'M') return 'Macho';
  if (sex === 'F') return 'Fêmea';
  return sex || '-';
};

const formatAge = (animal: Animal) => {
  let years = animal.age;
  if ((years === undefined || years === null) && animal.birth_date) {
    const parts = animal.birth_date.split('T')[0].split('-');
    if (parts.length === 3) {
      const birthYear = Number(parts[0]);
      const birthMonth = Number(parts[1]);
      const birthDay = Number(parts[2]);
      const now = new Date();
      let diff = now.getFullYear() - birthYear;
      const monthDiff = now.getMonth() + 1 - birthMonth;
      if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDay)) {
        diff -= 1;
      }
      years = diff;
    }
  }
  if (years === undefined || years === null) return '-';
  return `${years} ${years === 1 ? 'ano' : 'anos'}`;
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
    const speciesName = species?.name || species?.nome || 'Não informada';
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
        <Text style={styles.cardText}>Idade: {formatAge(item)}</Text>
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