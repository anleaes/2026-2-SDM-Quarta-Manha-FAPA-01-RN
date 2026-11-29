import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import * as DocumentPicker from 'expo-document-picker';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateVaccine'>;

type Manufacturer = {
  id: number;
  name: string;
};

const CreateVaccineScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [requiredDoses, setRequiredDoses] = useState('');
  const [intervalDays, setIntervalDays] = useState('');
  const [price, setPrice] = useState('');
  const [active, setActive] = useState(true);
  const [manufacturer, setManufacturer] = useState(0);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [leaflet, setLeaflet] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchManufacturers = useCallback(async () => {
    const response = await fetch(`${API_URL}/fabricantes/`, { headers: authHeaders() }).catch(() => null);
    if (response?.ok) {
      setManufacturers(await response.json());
    } else {
      setError('Não foi possível carregar os fabricantes.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setName('');
      setDescription('');
      setRequiredDoses('');
      setIntervalDays('');
      setPrice('');
      setActive(true);
      setManufacturer(0);
      setLeaflet(null);
      setError('');
      fetchManufacturers();
    }, [fetchManufacturers])
  );

  const handleSelectLeaflet = async () => {
    const result = await DocumentPicker.getDocumentAsync({ base64: false }).catch(() => null);
    if (!result) {
      setError('Não foi possível selecionar a bula.');
    } else if (!result.canceled) {
      setLeaflet(result.assets[0]);
      setError('');
    }
  };

  const handleSave = async () => {
    if (saving) return;

    if (!name.trim() || !description.trim() || !requiredDoses.trim() || !intervalDays.trim()
        || !price.trim() || !manufacturer || !leaflet) {
      setError('Preencha os campos, escolha o fabricante e selecione a bula.');
      return;
    }

    if (Platform.OS === 'web' && !leaflet.file) {
      setError('Selecione a bula de novo.');
      return;
    }

    setError('');
    setSaving(true);
    const data = new FormData();
    data.append('name', name.trim());
    data.append('description', description.trim());
    data.append('required_doses', requiredDoses.trim());
    data.append('interval_days', intervalDays.trim());
    data.append('price', price.trim().replace(',', '.'));
    data.append('manufacturer', String(manufacturer));
    data.append('is_active', String(active));
    if (leaflet.file) {
      data.append('package_insert', leaflet.file, leaflet.name);
    } else {
      data.append('package_insert', {
        uri: leaflet.uri,
        name: leaflet.name,
        type: leaflet.mimeType ?? 'application/octet-stream',
      } as unknown as Blob);
    }

    const response = await fetch(`${API_URL}/vacinas/`, {
      method: 'POST',
      headers: authHeaders(),
      body: data,
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Vaccines');
    } else {
      setError('Não foi possível cadastrar a vacina. Confira os campos e tente novamente.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Nova vacina</Text>
        <Text style={styles.label}>Fabricante</Text>
        <Picker
          selectedValue={manufacturer}
          onValueChange={value => setManufacturer(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um fabricante" value={0} />
          {manufacturers.map(item => (
            <Picker.Item key={item.id} label={item.name} value={item.id} />
          ))}
        </Picker>
        <Text style={styles.label}>Nome</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} editable={!saving} />
        <Text style={styles.label}>Descrição</Text>
        <TextInput value={description} onChangeText={setDescription} style={styles.input} multiline editable={!saving} />
        <Text style={styles.label}>Doses necessárias</Text>
        <TextInput
          value={requiredDoses}
          onChangeText={setRequiredDoses}
          keyboardType="number-pad"
          style={styles.input}
          editable={!saving}
        />
        <Text style={styles.label}>Intervalo em dias</Text>
        <TextInput
          value={intervalDays}
          onChangeText={setIntervalDays}
          keyboardType="number-pad"
          style={styles.input}
          editable={!saving}
        />
        <Text style={styles.label}>Preço</Text>
        <TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" style={styles.input} editable={!saving} />
        <Text style={styles.label}>Vacina ativa</Text>
        <Switch value={active} onValueChange={setActive} disabled={saving} />

        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={handleSelectLeaflet} disabled={saving}>
            <Text style={styles.buttonText}>Selecionar bula</Text>
          </TouchableOpacity>
        </View>
        {leaflet ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{leaflet.name}</Text>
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
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Vaccines')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateVaccineScreen;
