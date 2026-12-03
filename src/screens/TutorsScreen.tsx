import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Tutors'>;

export type Tutor = {
  id: number;
  name: string;
  cpf?: string;
  phone?: string;
  email?: string;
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

const TutorsScreen = ({ navigation }: Props) => {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTutors = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/tutores/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar os tutores.');
      setLoading(false);
      return;
    }

    setTutors(await response.json());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTutors();
    }, [fetchTutors])
  );

  const handleDelete = async (id: number) => {
    const response = await fetch(`${API_URL}/tutores/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setTutors((prev) => prev.filter((t) => t.id !== id));
    } else {
      setError('Não foi possível excluir o tutor.');
    }
  };

  const renderItem = ({ item }: { item: Tutor }) => {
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
        {item.cpf ? <Text style={styles.cardText}>CPF: {item.cpf}</Text> : null}
        {item.phone ? <Text style={styles.cardText}>Telefone: {item.phone}</Text> : null}
        {item.email ? <Text style={styles.cardText}>E-mail: {item.email}</Text> : null}

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('CreateTutor', { tutor: item })}
          >
            <Text style={styles.buttonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
            <Text style={styles.buttonText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tutores</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={tutors}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('CreateTutor', undefined)}
              >
                <Text style={styles.buttonText}>Novo tutor</Text>
              </TouchableOpacity>
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhum tutor cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default TutorsScreen;