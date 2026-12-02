import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreatePerson'>;

const CreatePersonScreen = ({ route, navigation }: Props) => {
  const person = route.params?.person;
  const isEdit = !!person;

  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setName(person?.name ?? '');
      setCpf(person?.cpf ?? '');
      setPhone(person?.phone ?? '');
      setEmail(person?.email ?? '');
      setError('');
    }, [person])
  );

  const handleSave = async () => {
    if (saving) return;

    if (!name.trim() || !cpf.trim() || !phone.trim() || !email.trim()) {
      setError('Preencha todos os campos.');
      return;
    }

    setError('');
    setSaving(true);
    const url = person ? `${API_URL}/pessoas/${person.id}/` : `${API_URL}/pessoas/`;
    const response = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        cpf: cpf.trim(),
        phone: phone.trim(),
        email: email.trim(),
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Persons');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.name?.[0] ?? errors?.cpf?.[0] ?? errors?.phone?.[0] ?? errors?.email?.[0]
        ?? 'Confira os dados da pessoa.');
    } else {
      setError('Não foi possível salvar a pessoa.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isEdit ? 'Editar pessoa' : 'Nova pessoa'}</Text>

        <Text style={styles.label}>Nome</Text>
        <TextInput value={name} onChangeText={setName} maxLength={100} style={styles.input} editable={!saving} />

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

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.row}>
          {saving ? (
            <ActivityIndicator size="large" color={colors.blue} />
          ) : (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Persons')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreatePersonScreen;
