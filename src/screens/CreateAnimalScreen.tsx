import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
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

type SpeciesOption = {
  id: number;
  name?: string;
  nome?: string;
};

type Tutor = {
  id: number;
  name: string;
};

type PickedPhoto = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const CreateAnimalScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [speciesId, setSpeciesId] = useState<number | null>(null);
  const [speciesList, setSpeciesList] = useState<SpeciesOption[]>([]);
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState<'M' | 'F'>('M');
  const [weightKg, setWeightKg] = useState('');
  const [microchip, setMicrochip] = useState('');
  const [tutorId, setTutorId] = useState<number | null>(null);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadFormOptions = useCallback(async () => {
    try {
      const [speciesRes, tutorsRes] = await Promise.all([
        fetch(`${API_URL}/especies/`, { headers: authHeaders() }),
        fetch(`${API_URL}/tutores/`, { headers: authHeaders() }),
      ]);

      if (speciesRes.ok) {
        const speciesData = await speciesRes.json();
        const listSpecies: SpeciesOption[] = Array.isArray(speciesData)
          ? speciesData
          : (speciesData.results ?? []);
        setSpeciesList(listSpecies);
        if (listSpecies.length > 0) {
          setSpeciesId((prev) => prev ?? listSpecies[0].id);
        }
      }

      if (tutorsRes.ok) {
        const tutorsData = await tutorsRes.json();
        const listTutors: Tutor[] = Array.isArray(tutorsData)
          ? tutorsData
          : (tutorsData.results ?? []);
        setTutors(listTutors);
        if (listTutors.length > 0) {
          setTutorId((prev) => prev ?? listTutors[0].id);
        }
      }
    } catch {
      // Mantém o formulário funcional mesmo se falhar a leitura inicial de opções
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFormOptions();
    }, [loadFormOptions])
  );

  const buildPhotoFile = async (asset: ImagePicker.ImagePickerAsset): Promise<PickedPhoto> => {
    const uri = asset.uri;
    const rawName = asset.fileName ?? uri.split('/').pop() ?? `animal_${Date.now()}.jpg`;
    const extMatch = /\.(\w+)$/.exec(rawName);
    const ext = (extMatch?.[1] ?? 'jpg').toLowerCase();
    const mimeType =
      asset.mimeType ??
      (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');
    const normalizedName = extMatch ? rawName : `${rawName}.${ext}`;

    if (Platform.OS === 'web') {
      const webFile =
        (asset as ImagePicker.ImagePickerAsset & { file?: File }).file ??
        new File([await (await fetch(uri)).blob()], normalizedName, { type: mimeType });

      return {
        uri,
        name: normalizedName,
        type: mimeType,
        file: webFile,
      };
    }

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
      setPhoto(await buildPhotoFile(result.assets[0]));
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
      setPhoto(await buildPhotoFile(result.assets[0]));
    }
  };

  const handleSubmit = async () => {
    const normalizedWeight = weightKg.trim().replace(',', '.');
    const parsedWeight = Number(normalizedWeight);

    if (!name.trim()) {
      setError('Informe o nome do animal.');
      return;
    }
    if (speciesId === null) {
      setError('Selecione uma espécie.');
      return;
    }
    if (!DATE_REGEX.test(birthDate.trim())) {
      setError('Informe a data de nascimento no formato AAAA-MM-DD.');
      return;
    }
    if (!normalizedWeight || Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setError('Informe um peso válido (weight_kg) maior que zero.');
      return;
    }

    setSubmitting(true);
    setError('');

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('species', String(speciesId));
    formData.append('birth_date', birthDate.trim());
    formData.append('sex', sex);
    formData.append('weight_kg', String(parsedWeight));

    if (microchip.trim()) {
      formData.append('microchip', microchip.trim());
    }
    if (tutorId !== null) {
      formData.append('tutor', String(tutorId));
    }

    if (photo) {
      if (Platform.OS === 'web' && photo.file) {
        formData.append('photo', photo.file, photo.name);
      } else {
        formData.append('photo', {
          uri: photo.uri,
          name: photo.name,
          type: photo.type,
        } as unknown as Blob);
      }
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
      const detail = response ? await response.text().catch(() => '') : '';
      setError(
        detail
          ? `Não foi possível cadastrar o animal (${response?.status}): ${detail}`
          : 'Não foi possível cadastrar o animal. Verifique os dados e a conexão.'
      );
      return;
    }

    Alert.alert('Sucesso', 'Animal cadastrado com sucesso.');
    navigation.navigate('Animals');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <Text style={styles.title}>Cadastrar animal</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.label}>Nome *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: Rex"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Espécie *</Text>
      <View style={styles.input}>
        <Picker
          selectedValue={speciesId ?? ''}
          onValueChange={(value) => setSpeciesId(value === '' ? null : Number(value))}
        >
          {speciesList.length === 0 ? (
            <Picker.Item label="Carregando espécies..." value="" />
          ) : (
            speciesList.map((item) => (
              <Picker.Item
                key={item.id}
                label={item.name ?? item.nome ?? `Espécie #${item.id}`}
                value={item.id}
              />
            ))
          )}
        </Picker>
      </View>

      <Text style={styles.label}>Data de nascimento (AAAA-MM-DD) *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: 2023-05-14"
        value={birthDate}
        onChangeText={setBirthDate}
      />

      <Text style={styles.label}>Sexo *</Text>
      <View style={styles.input}>
        <Picker selectedValue={sex} onValueChange={(value) => setSex(value as 'M' | 'F')}>
          <Picker.Item label="Macho (M)" value="M" />
          <Picker.Item label="Fêmea (F)" value="F" />
        </Picker>
      </View>

      <Text style={styles.label}>Peso (kg) *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: 12.5"
        keyboardType="decimal-pad"
        value={weightKg}
        onChangeText={setWeightKg}
      />

      <Text style={styles.label}>Microchip (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: 985112001234567"
        value={microchip}
        onChangeText={setMicrochip}
      />

      {tutors.length > 0 ? (
        <View style={{ marginBottom: 12 }}>
          <Text style={styles.label}>Tutor</Text>
          <View style={styles.input}>
            <Picker
              selectedValue={tutorId ?? ''}
              onValueChange={(value) => setTutorId(value === '' ? null : Number(value))}
            >
              {tutors.map((itemTutor) => (
                <Picker.Item key={itemTutor.id} label={itemTutor.name} value={itemTutor.id} />
              ))}
            </Picker>
          </View>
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