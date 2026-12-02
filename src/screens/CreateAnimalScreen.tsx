import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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

type SpeciesOption = {
  id: number;
  name?: string;
  nome?: string;
};

type Tutor = {
  id: number;
  name: string;
};

const CreateAnimalScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState(0);
  const [speciesList, setSpeciesList] = useState<SpeciesOption[]>([]);
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState<'M' | 'F'>('M');
  const [weightKg, setWeightKg] = useState('');
  const [microchip, setMicrochip] = useState('');
  const [tutor, setTutor] = useState(0);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchOptions = useCallback(async () => {
    const resSpecies = await fetch(`${API_URL}/especies/`, { headers: authHeaders() }).catch(() => null);
    if (resSpecies?.ok) {
      setSpeciesList(await resSpecies.json());
    }

    const resTutors = await fetch(`${API_URL}/tutores/`, { headers: authHeaders() }).catch(() => null);
    if (resTutors?.ok) {
      setTutors(await resTutors.json());
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setName('');
      setSpecies(0);
      setBirthDate('');
      setSex('M');
      setWeightKg('');
      setMicrochip('');
      setTutor(0);
      setPhoto(null);
      setError('');
      fetchOptions();
    }, [fetchOptions])
  );

  const handlePickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync().catch(() => null);
    if (!permission?.granted) {
      setError('Permita o acesso à galeria para escolher a foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.8,
    }).catch(() => null);

    if (result && !result.canceled && result.assets[0]) {
      setPhoto(result.assets[0]);
      setError('');
    }
  };

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync().catch(() => null);
    if (!permission?.granted) {
      setError('Permita o acesso à câmera para tirar a foto.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    }).catch(() => null);

    if (result && !result.canceled && result.assets[0]) {
      setPhoto(result.assets[0]);
      setError('');
    }
  };

  const isValidDate = (value: string) => {
    const parts = value.trim().split('-');
    if (parts.length !== 3) return false;
    return parts[0].length === 4 && parts[1].length === 2 && parts[2].length === 2;
  };

  const handleSave = async () => {
    if (saving) return;

    const normalizedWeight = weightKg.trim().replace(',', '.');
    const parsedWeight = Number(normalizedWeight);

    if (!name.trim() || !species || !isValidDate(birthDate) || !normalizedWeight || Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setError('Preencha nome, espécie, data (AAAA-MM-DD) e peso válido.');
      return;
    }

    setError('');
    setSaving(true);

    let body: BodyInit;
    const headers: Record<string, string> = { ...authHeaders() };

    if (photo) {
      const formData = new FormData();
      const fileName = photo.fileName || `animal_${Date.now()}.jpg`;
      const mimeType = photo.mimeType || 'image/jpeg';

      formData.append('name', name.trim());
      formData.append('species', String(species));
      formData.append('birth_date', birthDate.trim());
      formData.append('sex', sex);
      formData.append('weight_kg', String(parsedWeight));
      if (microchip.trim()) formData.append('microchip', microchip.trim());
      if (tutor) formData.append('tutor', String(tutor));

      if (photo.file) {
        formData.append('photo', photo.file, fileName);
      } else {
        formData.append('photo', {
          uri: photo.uri,
          name: fileName,
          type: mimeType,
        } as unknown as Blob);
      }

      delete headers['Content-Type'];
      delete headers['content-type'];
      body = formData;
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify({
        name: name.trim(),
        species,
        birth_date: birthDate.trim(),
        sex,
        weight_kg: parsedWeight,
        microchip: microchip.trim() || null,
        tutor: tutor || null,
      });
    }

    const response = await fetch(`${API_URL}/animais/`, {
      method: 'POST',
      headers,
      body,
    }).catch(() => null);

    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Animals');
    } else {
      setError('Não foi possível cadastrar o animal. Confira os campos e tente novamente.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Novo animal</Text>

        <Text style={styles.label}>Nome</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Espécie</Text>
        <Picker
          selectedValue={species}
          onValueChange={(value) => setSpecies(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione uma espécie" value={0} />
          {speciesList.map((item) => (
            <Picker.Item
              key={item.id}
              label={item.name ?? item.nome ?? `Espécie ${item.id}`}
              value={item.id}
            />
          ))}
        </Picker>

        <Text style={styles.label}>Data de nascimento (AAAA-MM-DD)</Text>
        <TextInput
          value={birthDate}
          onChangeText={setBirthDate}
          placeholder="2023-05-14"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Sexo</Text>
        <Picker
          selectedValue={sex}
          onValueChange={(value) => setSex(value as 'M' | 'F')}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Macho" value="M" />
          <Picker.Item label="Fêmea" value="F" />
        </Picker>

        <Text style={styles.label}>Peso (kg)</Text>
        <TextInput
          value={weightKg}
          onChangeText={setWeightKg}
          keyboardType="decimal-pad"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Microchip</Text>
        <TextInput
          value={microchip}
          onChangeText={setMicrochip}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Tutor</Text>
        <Picker
          selectedValue={tutor}
          onValueChange={(value) => setTutor(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um tutor" value={0} />
          {tutors.map((itemTutor) => (
            <Picker.Item key={itemTutor.id} label={itemTutor.name} value={itemTutor.id} />
          ))}
        </Picker>

        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={handlePickFromLibrary} disabled={saving}>
            <Text style={styles.buttonText}>Escolher foto</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleTakePhoto} disabled={saving}>
            <Text style={styles.buttonText}>Tirar foto</Text>
          </TouchableOpacity>
        </View>

        {photo ? (
          <View style={{ marginTop: 12 }}>
            <Image
              source={{ uri: photo.uri }}
              style={{ width: '100%', height: 180, borderRadius: 8 }}
              resizeMode="cover"
            />
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.row}>
          {saving ? (
            <ActivityIndicator size="large" color={colors.blue} />
          ) : (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Animals')}
            disabled={saving}
          >
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateAnimalScreen;