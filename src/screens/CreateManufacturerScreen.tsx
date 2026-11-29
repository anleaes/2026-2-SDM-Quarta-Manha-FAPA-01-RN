import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateManufacturer'>;

const CreateManufacturerScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [country, setCountry] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setName('');
      setCnpj('');
      setCountry('');
      setEmail('');
      setError('');
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;

    if (!name.trim() || !cnpj.trim() || !country.trim() || !email.trim()) {
      setError('Preencha todos os campos.');
      return;
    }

    setError('');
    setSaving(true);
    const response = await fetch(`${API_URL}/fabricantes/`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        cnpj: cnpj.trim(),
        country: country.trim(),
        email: email.trim(),
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Manufacturers');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.name?.[0] ?? errors?.cnpj?.[0] ?? errors?.country?.[0] ?? errors?.email?.[0]
        ?? 'Confira os dados do fabricante.');
    } else {
      setError('Não foi possível cadastrar o fabricante.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Novo fabricante</Text>
        <Text style={styles.label}>Nome</Text>
        <TextInput value={name} onChangeText={setName} maxLength={100} style={styles.input} editable={!saving} />
        <Text style={styles.label}>CNPJ</Text>
        <TextInput
          value={cnpj}
          onChangeText={setCnpj}
          maxLength={14}
          keyboardType="number-pad"
          style={styles.input}
          editable={!saving}
        />
        <Text style={styles.label}>País</Text>
        <TextInput value={country} onChangeText={setCountry} maxLength={100} style={styles.input} editable={!saving} />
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

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.row}>
          {saving ? (
            <ActivityIndicator size="large" color={colors.blue} />
          ) : (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Manufacturers')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateManufacturerScreen;
