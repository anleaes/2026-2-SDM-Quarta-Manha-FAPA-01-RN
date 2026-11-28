import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator, FlatList, Platform, Switch, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import type { KeyboardTypeOptions } from 'react-native';

import { API_URL, authHeaders } from '../api';
import { colors, styles } from '../styles';

type Manufacturer = {
  id: number;
  name: string;
};

type Vaccine = {
  id: number;
  manufacturer: number;
  name: string;
  description: string;
  required_doses: number;
  interval_days: number;
  price: string;
  is_active: boolean;
  package_insert: string;
};

const emptyFields = {
  name: '',
  description: '',
  required_doses: '',
  interval_days: '',
  price: '',
};

const fields: {
  key: keyof typeof emptyFields;
  label: string;
  keyboard?: KeyboardTypeOptions;
}[] = [
  { key: 'name', label: 'Nome' },
  { key: 'description', label: 'Descrição' },
  { key: 'required_doses', label: 'Doses necessárias', keyboard: 'number-pad' },
  { key: 'interval_days', label: 'Intervalo em dias', keyboard: 'number-pad' },
  { key: 'price', label: 'Preço', keyboard: 'decimal-pad' },
];

async function uploadError(response: Response) {
  if (response.status === 401) {
    return 'Sessão inválida. Entre de novo para continuar.';
  }

  const details = await response.json().catch(() => null);
  if (details && typeof details === 'object') {
    for (const [key, value] of Object.entries(details)) {
      const message = Array.isArray(value) ? value[0] : value;
      if (typeof message === 'string') {
        const label = fields.find(field => field.key === key)?.label
          ?? ({ manufacturer: 'Fabricante', package_insert: 'Bula' } as Record<string, string>)[key];
        return label ? label + ': ' + message : message;
      }
    }
  }

  return 'Não foi possível cadastrar a vacina.';
}

const VaccinesScreen = () => {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [values, setValues] = useState(emptyFields);
  const [manufacturer, setManufacturer] = useState(0);
  const [active, setActive] = useState(true);
  const [leaflet, setLeaflet] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setListError('');
    try {
      const options = { headers: authHeaders(), signal };
      const [vaccineResponse, manufacturerResponse] = await Promise.all([
        fetch(API_URL + '/vacinas/', options),
        fetch(API_URL + '/fabricantes/', options),
      ]);

      if (vaccineResponse.status === 401 || manufacturerResponse.status === 401) {
        throw new Error('Sessão inválida. Entre de novo para continuar.');
      }
      if (!vaccineResponse.ok || !manufacturerResponse.ok) {
        throw new Error('Não foi possível carregar vacinas e fabricantes.');
      }

      const [vaccineList, manufacturerList] = await Promise.all([
        vaccineResponse.json() as Promise<Vaccine[]>,
        manufacturerResponse.json() as Promise<Manufacturer[]>,
      ]);
      if (!signal?.aborted) {
        setVaccines(vaccineList);
        setManufacturers(manufacturerList);
      }
    } catch (error) {
      if (!signal?.aborted) {
        if (error instanceof Error && !(error instanceof TypeError)) {
          setListError(error.message);
        } else {
          setListError('Não foi possível conectar à API.');
        }
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]));

  const pickLeaflet = async () => {
    setFormError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({ base64: false });
      if (!result.canceled) {
        setLeaflet(result.assets[0]);
      }
    } catch {
      setFormError('Não foi possível selecionar a bula.');
    }
  };

  const saveVaccine = async () => {
    if (saving || loading) return;
    setFormError('');

    if (!manufacturer || !leaflet || fields.some(({ key }) => !values[key].trim())) {
      setFormError('Preencha os campos, escolha o fabricante e selecione a bula.');
      return;
    }
    if (Platform.OS === 'web' && !leaflet.file) {
      setFormError('Selecione a bula de novo.');
      return;
    }

    const body = new FormData();
    for (const { key } of fields) {
      const value = values[key].trim();
      body.append(key, key === 'price' ? value.replace(',', '.') : value);
    }
    body.append('manufacturer', String(manufacturer));
    body.append('is_active', String(active));

    if (leaflet.file) {
      body.append('package_insert', leaflet.file, leaflet.name);
    } else {
      // No Android e no iOS, o FormData do React Native recebe o arquivo pela URI.
      body.append('package_insert', {
        uri: leaflet.uri,
        name: leaflet.name,
        type: leaflet.mimeType ?? 'application/octet-stream',
      } as unknown as Blob);
    }

    setSaving(true);
    try {
      const response = await fetch(API_URL + '/vacinas/', {
        method: 'POST',
        headers: authHeaders(),
        body,
      });
      if (!response.ok) {
        setFormError(await uploadError(response));
        return;
      }
      const created: Vaccine = await response.json();
      setVaccines(current => [...current, created]);
      setValues(emptyFields);
      setManufacturer(0);
      setActive(true);
      setLeaflet(null);
      setShowForm(false);
    } catch {
      setFormError('Não foi possível conectar à API para salvar a vacina.');
    } finally {
      setSaving(false);
    }
  };

  const renderItem = ({ item }: { item: Vaccine }) => {
    const maker = manufacturers.find(value => value.id === item.manufacturer);
    return (
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardText}>{maker?.name ?? 'Fabricante ' + item.manufacturer}</Text>
        <Text style={styles.cardText}>{item.description}</Text>
        <Text style={styles.cardText}>{item.required_doses} dose(s), intervalo de {item.interval_days} dia(s)</Text>
        <Text style={styles.cardText}>R$ {String(item.price).replace('.', ',')}</Text>
        <Text style={styles.cardText}>{item.is_active ? 'Ativa' : 'Inativa'}</Text>
        {item.package_insert ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>Bula anexada</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>Vacinas</Text>
      {loading && vaccines.length === 0 ? (
        <ActivityIndicator size="large" color={colors.blue} accessibilityLabel="Carregando vacinas" />
      ) : (
        <FlatList
          data={vaccines}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
          refreshing={loading}
          onRefresh={showForm ? undefined : () => void loadData()}
          ListHeaderComponent={
            <View style={styles.card}>
              {listError ? (
                <>
                  <Text accessibilityRole="alert" style={styles.error}>{listError}</Text>
                  <View style={styles.row}>
                    <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => void loadData()} disabled={loading}>
                      <Text style={styles.buttonText}>Tentar novamente</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : showForm ? (
                <>
                  <Text accessibilityRole="header" style={styles.cardTitle}>Cadastrar vacina</Text>
                  <Text style={styles.label}>Fabricante</Text>
                  <Picker
                    accessibilityLabel="Fabricante"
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
                  {fields.map(({ key, label, keyboard }) => (
                    <View key={key}>
                      <Text style={styles.label}>{label}</Text>
                      <TextInput
                        accessibilityLabel={label}
                        value={values[key]}
                        keyboardType={keyboard}
                        editable={!saving}
                        onChangeText={value => setValues(current => ({ ...current, [key]: value }))}
                        style={styles.input}
                      />
                    </View>
                  ))}
                  <Text style={styles.label}>Vacina ativa</Text>
                  <Switch accessibilityLabel="Vacina ativa" value={active} onValueChange={setActive} disabled={saving} />
                  <View style={styles.row}>
                    <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={pickLeaflet} disabled={saving}>
                      <Text style={styles.buttonText}>Selecionar bula</Text>
                    </TouchableOpacity>
                  </View>
                  {leaflet ? (
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>{leaflet.name}</Text>
                    </View>
                  ) : null}
                  {formError ? <Text accessibilityRole="alert" style={styles.error}>{formError}</Text> : null}
                  <View style={styles.row}>
                    <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={saveVaccine} disabled={saving || loading}>
                      <Text style={styles.buttonText}>{saving ? 'Salvando...' : 'Salvar vacina'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => setShowForm(false)} disabled={saving}>
                      <Text style={styles.buttonText}>Voltar à lista</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => setShowForm(true)} disabled={loading}>
                  <Text style={styles.buttonText}>Cadastrar vacina</Text>
                </TouchableOpacity>
              )}
            </View>
          }
          ListEmptyComponent={
            !loading && !listError && !showForm
              ? <Text style={styles.empty}>Nenhuma vacina cadastrada.</Text>
              : undefined
          }
        />
      )}
    </View>
  );
};

export default VaccinesScreen;
