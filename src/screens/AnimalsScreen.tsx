import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Animals'>;

type TutorRef = number | string | { id?: number; name?: string } | null | undefined;

type Animal = {
  id: number;
  name: string;
  species?: string | number | { name?: string } | null;
  breed?: string | null;
  age?: number | string | null;
  tutor?: TutorRef;
  photo?: string | null;
};

type Tutor = {
  id: number;
  name: string;
};

const AnimalsScreen = ({ navigation }: Props) => {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnimals = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/animais/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar os animais.');
      setLoading(false);
      return;
    }

    const data = await response.json();
    setAnimals(Array.isArray(data) ? data : (data.results ?? []));

    const resTutors = await fetch(`${API_URL}/tutores/`, { headers: authHeaders() }).catch(() => null);
    if (resTutors?.ok) {
      const tutorsData = await resTutors.json();
      setTutors(Array.isArray(tutorsData) ? tutorsData : (tutorsData.results ?? []));
    }

    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAnimals();
    }, [fetchAnimals])
  );

  const resolveTutorName = (tutorRef: TutorRef) => {
    if (!tutorRef) return null;
    if (typeof tutorRef === 'object') {
      return tutorRef.name ?? (tutorRef.id ? String(tutorRef.id) : null);
    }
    if (typeof tutorRef === 'number') {
      return tutors.find(itemTutor => itemTutor.id === tutorRef)?.name ?? String(tutorRef);
    }
    return tutorRef;
  };

  const resolveSpeciesName = (species: Animal['species']) => {
    if (!species) return null;
    if (typeof species === 'object') {
      return species.name ?? null;
    }
    return String(species);
  };

  const renderItem = ({ item }: { item: Animal }) => {
    const tutorName = resolveTutorName(item.tutor);
    const speciesName = resolveSpeciesName(item.species);

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        {speciesName ? <Text style={styles.cardText}>Espécie: {speciesName}</Text> : null}
        {item.breed ? <Text style={styles.cardText}>Raça: {item.breed}</Text> : null}
        {item.age !== undefined && item.age !== null ? (
          <Text style={styles.cardText}>Idade: {item.age}</Text>
        ) : null}
        {tutorName ? <Text style={styles.cardText}>Tutor: {tutorName}</Text> : null}
        {item.photo ? (
          <Image
            source={{ uri: item.photo }}
            style={{ width: '100%', height: 160, borderRadius: 8, marginTop: 8 }}
            resizeMode="cover"
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Animais</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={animals}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreateAnimal')}>
              <Text style={styles.buttonText}>Cadastrar animal</Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhum animal cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default AnimalsScreen;