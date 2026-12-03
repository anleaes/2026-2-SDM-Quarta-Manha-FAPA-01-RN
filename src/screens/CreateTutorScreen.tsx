import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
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

type Props = DrawerScreenProps<DrawerParamList, 'CreateTutor'>;

const CreateTutorScreen = ({ route, navigation }: Props) => {
  const tutor = route.params?.tutor;
  const isEdit = !!tutor;

  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setName(tutor?.name ?? '');
      setCpf(tutor?.cpf ?? '');
      setPhone(tutor?.phone ?? '');
      setEmail(tutor?.email ?? '');
      setPhoto(null);
      setError('');
    }, [tutor])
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

  const handleSave = async () => {
    if (saving) return;

    if (!name.trim() || !cpf.trim() || !phone.trim() || !email.trim()) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }

    if (Platform.OS === 'web' && photo && !photo.file) {
      setError('Selecione a foto de novo.');
      return;
    }

    setError('');
    setSaving(true);

    const data = new FormData();
    data.append('name', name.trim());
    data.append('cpf', cpf.trim());
    data.append('phone', phone.trim());
    data.append('email', email.trim());

    if (photo) {
      const fileName = photo.fileName || `tutor_${Date.now()}.jpg`;
      const mimeType = photo.mimeType || 'image/jpeg';
      if (photo.file) {
        data.append('photo', photo.file, fileName);
      } else {
        data.append('photo', {
          uri: photo.uri,
          name: fileName,
          type: mimeType,
        } as unknown as Blob);
      }
    }

    const url = tutor ? `${API_URL}/tutores/${tutor.id}/` : `${API_URL}/tutores/`;
    const response = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: authHeaders(),
      body: data,
    }).catch(() => null);

    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Tutors');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(
        errors?.name?.[0] ??
        errors?.cpf?.[0] ??
        errors?.phone?.[0] ??
        errors?.email?.[0] ??
        errors?.photo?.[0] ??
        'Confira os dados do tutor.'
      );
    } else {
      setError('Não foi possível salvar o tutor.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isEdit ? 'Editar tutor' : 'Novo tutor'}</Text>

        <Text style={styles.label}>Nome</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={100}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>CPF</Text>
        <TextInput
          value={cpf}
          onChangeText={setCpf}
          maxLength={14}
          keyboardType="number-pad"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Telefone</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          maxLength={20}
          keyboardType="phone-pad"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          maxLength={254}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
          editable={!saving}
        />

        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={handlePickFromLibrary} disabled={saving}>
            <Text style={styles.buttonText}>Escolher foto</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleTakePhoto} disabled={saving}>
            <Text style={styles.buttonText}>Tirar foto</Text>
          </TouchableOpacity>
          {photo ? (
            <TouchableOpacity style={styles.button} onPress={() => setPhoto(null)} disabled={saving}>
              <Text style={styles.buttonText}>Remover</Text>
            </TouchableOpacity>
          ) : null}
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
            onPress={() => navigation.navigate('Tutors')}
            disabled={saving}
          >
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateTutorScreen;