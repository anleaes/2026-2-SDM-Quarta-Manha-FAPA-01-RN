import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateRecipe'>;

type Prescription = {
  id: number;
};

const CreateRecipeScreen = ({ navigation }: Props) => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [prescription, setPrescription] = useState(0);
  const [number, setNumber] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [recipeType, setRecipeType] = useState('Simples');
  const [notes, setNotes] = useState('');
  const [pdf, setPdf] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchPrescriptions = useCallback(async () => {
    const response = await fetch(`${API_URL}/prescricoes/`, { headers: authHeaders() }).catch(() => null);
    if (response?.ok) {
      setPrescriptions(await response.json());
    } else {
      setError('Não foi possível carregar as prescrições.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setPrescription(0);
      setNumber('');
      setValidUntil('');
      setRecipeType('Simples');
      setNotes('');
      setPdf(null);
      setError('');
      fetchPrescriptions();
    }, [fetchPrescriptions])
  );

  const handleSelectPdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      base64: false,
    }).catch(() => null);
    if (!result) {
      setError('Não foi possível selecionar o PDF.');
    } else if (!result.canceled) {
      setPdf(result.assets[0]);
      setError('');
    }
  };

  const handleSave = async () => {
    if (saving) return;

    if (!prescription || !number.trim() || !validUntil.trim()) {
      setError('Preencha o número, a validade e escolha a prescrição.');
      return;
    }
    if (Platform.OS === 'web' && pdf && !pdf.file) {
      setError('Selecione o PDF de novo.');
      return;
    }

    setError('');
    setSaving(true);
    const data = new FormData();
    data.append('prescription', String(prescription));
    data.append('number', number.trim());
    data.append('valid_until', validUntil.trim());
    data.append('recipe_type', recipeType);
    data.append('notes', notes.trim());
    if (pdf?.file) {
      data.append('pdf_file', pdf.file, pdf.name);
    } else if (pdf) {
      data.append('pdf_file', {
        uri: pdf.uri,
        name: pdf.name,
        type: pdf.mimeType ?? 'application/pdf',
      } as unknown as Blob);
    }

    const response = await fetch(`${API_URL}/receitas/`, {
      method: 'POST',
      headers: authHeaders(),
      body: data,
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Recipes');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.prescription?.[0] ?? errors?.number?.[0] ?? errors?.valid_until?.[0]
        ?? errors?.recipe_type?.[0] ?? errors?.pdf_file?.[0] ?? 'Confira os dados da receita.');
    } else {
      setError('Não foi possível cadastrar a receita.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Nova receita</Text>
        <Text style={styles.label}>Prescrição</Text>
        <Picker
          selectedValue={prescription}
          onValueChange={value => setPrescription(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione uma prescrição" value={0} />
          {prescriptions.map(item => (
            <Picker.Item key={item.id} label={'Prescrição ' + item.id} value={item.id} />
          ))}
        </Picker>
        <Text style={styles.label}>Número da receita</Text>
        <TextInput value={number} onChangeText={setNumber} maxLength={100} style={styles.input} editable={!saving} />
        <Text style={styles.label}>Válido até</Text>
        <TextInput value={validUntil} onChangeText={setValidUntil} placeholder="AAAA-MM-DD" maxLength={10} style={styles.input} editable={!saving} />
        <Text style={styles.label}>Tipo de receita</Text>
        <Picker selectedValue={recipeType} onValueChange={setRecipeType} enabled={!saving} style={styles.input}>
          <Picker.Item label="Simples" value="Simples" />
          <Picker.Item label="Controle especial" value="Controle especial" />
        </Picker>
        <Text style={styles.label}>Observações</Text>
        <TextInput value={notes} onChangeText={setNotes} multiline style={styles.input} editable={!saving} />

        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={handleSelectPdf} disabled={saving}>
            <Text style={styles.buttonText}>Selecionar PDF (opcional)</Text>
          </TouchableOpacity>
          {pdf ? (
            <TouchableOpacity style={styles.button} onPress={() => setPdf(null)} disabled={saving}>
              <Text style={styles.buttonText}>Remover PDF</Text>
            </TouchableOpacity>
          ) : null}
        </View>
        {pdf ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{pdf.name}</Text>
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
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Recipes')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateRecipeScreen;
