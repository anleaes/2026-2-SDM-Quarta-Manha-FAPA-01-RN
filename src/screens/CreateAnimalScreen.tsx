import { DrawerScreenProps } from '@react-navigation/drawer';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateAnimal'>;

type Tutor = {
  id: number;
  name: string;
};

type PickedPhoto = {
  uri: string;
  name: string;
  type: string;
};

const CreateAnimalScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [tutorId, setTutorId] = useState<number | null>(null);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTutors = async () => {
      const res = await fetch(`${API_URL}/tutores/`, { headers: authHeaders() }).catch(() => null);
      if (res?.ok) {
        const data = await res.json();
        const list: Tutor[] = Array.isArray(data) ? data : (data.results ?? []);
        setTutors(list);
        if (list.length > 0) {
          setTutorId(list[0].id);
        }
      }
    };
    loadTutors();
  }, []);

  const buildPhotoFile = (asset: ImagePicker.ImagePickerAsset): PickedPhoto => {
    const uri = asset.uri;
    const rawName = asset.fileName ?? uri.split('/').pop() ?? `animal_${Date.now()}.jpg`;
    const extMatch = /\.(\w+)$/.exec(rawName);
    const ext = (extMatch?.[1] ?? 'jpg').toLowerCase();
    const mimeType =
      asset.mimeType ??
      (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');
    const normalizedName = extMatch ? rawName : `${rawName}.${ext}`;

    return {
      uri,
      name: normalizedName,
      type: mimeType,
    };
  };

  const handlePickFromLibrary = async () => {
    setError('');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para escolher a foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhoto(buildPhotoFile(result.assets[0]));
    }
  };

  const handleTakePhoto = async () => {
    setError('');
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à câmera para tirar a foto.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhoto(buildPhotoFile(result.assets[0]));
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Informe o nome do animal.');
      return;
    }

    setSubmitting(true);
    setError('');

    const formData = new FormData();
    formData.append('name', name.trim());
    if (species.trim()) formData.append('species', species.trim());
    if (breed.trim()) formData.append('breed', breed.trim());
    if (age.trim()) formData.append('age', age.trim());
    if (tutorId !== null) formData.append('tutor', String(tutorId));

    if (photo) {
      formData.append('photo', {
        uri: photo.uri,
        name: photo.name,
        type: photo.type,
      } as unknown as Blob);
    }

    const headers = { ...authHeaders() } as Record<string, string>;
    delete headers['Content-Type'];
    delete headers['content-type'];

    const response = await fetch(`${API_URL}/animais/`, {
      method: 'POST',
      headers,
      body: formData,
    }).catch(() => null);

    setSubmitting(false);

    if (!response?.ok) {
      setError('Não foi possível cadastrar o animal. Verifique os dados e a conexão.');
      return;
    }

    Alert.alert('Sucesso', 'Animal cadastrado com sucesso.');
    navigation.navigate('Animals');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <Text style={styles.title}>Cadastrar animal</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.cardText}>Nome</Text>
      <TextInput
        style={{
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
        placeholder="Ex.: Rex"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.cardText}>Espécie</Text>
      <TextInput
        style={{
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
        placeholder="Ex.: Canina"
        value={species}
        onChangeText={setSpecies}
      />

      <Text style={styles.cardText}>Raça</Text>
      <TextInput
        style={{
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
        placeholder="Ex.: SRD"
        value={breed}
        onChangeText={setBreed}
      />

      <Text style={styles.cardText}>Idade</Text>
      <TextInput
        style={{
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
        placeholder="Ex.: 2"
        keyboardType="numeric"
        value={age}
        onChangeText={setAge}
      />

      {tutors.length > 0 ? (
        <View style={{ marginBottom: 12 }}>
          <Text style={styles.cardText}>Tutor</Text>
          {tutors.map((itemTutor) => {
            const selected = itemTutor.id === tutorId;
            return (
              <TouchableOpacity
                key={itemTutor.id}
                style={[styles.button, { opacity: selected ? 1 : 0.65, marginTop: 6 }]}
                onPress={() => setTutorId(itemTutor.id)}
              >
                <Text style={styles.buttonText}>
                  {selected ? '✓ ' : ''}
                  {itemTutor.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      <View style={[styles.row, { marginTop: 8, marginBottom: 12 }]}>
        <TouchableOpacity style={styles.button} onPress={handlePickFromLibrary}>
          <Text style={styles.buttonText}>Escolher foto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleTakePhoto}>
          <Text style={styles.buttonText}>Tirar foto</Text>
        </TouchableOpacity>
      </View>

      {photo ? (
        <View style={{ marginBottom: 16 }}>
          <Image
            source={{ uri: photo.uri }}
            style={{ width: '100%', height: 180, borderRadius: 8 }}
            resizeMode="cover"
          />
        </View>
      ) : null}

      {submitting ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Animals')}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Salvar animal</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

export default CreateAnimalScreen;