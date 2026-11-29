import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Tutors'>;

export type Tutor = {
  id: number;
  name: string;
  photo: string | null;
  email?: string | null;
  phone?: string | null;
};

const TutorsScreen = ({ navigation }: Props) => {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTutors = async () => {
    setLoading(true);
    const response = await fetch(`${API_URL}/tutores/`, { headers: authHeaders() });
    const data = await response.json();
    setTutors(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchTutors();
    }, [])
  );

  const handleDelete = async (id: number) => {
    await fetch(`${API_URL}/tutores/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    setTutors((prev) => prev.filter((t) => t.id !== id));
  };

  const renderItem = ({ item }: { item: Tutor }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      {item.phone ? <Text style={styles.cardText}>Telefone: {item.phone}</Text> : null}
      {item.email ? <Text style={styles.cardText}>E-mail: {item.email}</Text> : null}
      <View style={styles.row}>
        <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
          <Text style={styles.buttonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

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
          ListEmptyComponent={<Text style={styles.empty}>Nenhum tutor cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default TutorsScreen;