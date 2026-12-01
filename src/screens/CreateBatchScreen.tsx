import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateBatch'>;

type Vaccine = {
  id: number;
  name: string;
};

const CreateBatchScreen = ({ navigation }: Props) => {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [vaccine, setVaccine] = useState(0);
  const [number, setNumber] = useState('');
  const [fabricationDate, setFabricationDate] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchVaccines = useCallback(async () => {
    const response = await fetch(`${API_URL}/vacinas/`, { headers: authHeaders() }).catch(() => null);
    if (response?.ok) {
      setVaccines(await response.json());
    } else {
      setError('Não foi possível carregar as vacinas.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setVaccine(0);
      setNumber('');
      setFabricationDate('');
      setExpirationDate('');
      setQuantity('');
      setError('');
      fetchVaccines();
    }, [fetchVaccines])
  );

  const handleSave = async () => {
    if (saving) return;

    if (!vaccine || !number.trim() || !fabricationDate.trim() || !expirationDate.trim() || !quantity.trim()) {
      setError('Preencha todos os campos e escolha a vacina.');
      return;
    }
    if (!Number.isInteger(Number(quantity))) {
      setError('Informe uma quantidade inteira.');
      return;
    }

    setError('');
    setSaving(true);
    const response = await fetch(`${API_URL}/lotes/`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vaccine,
        number: number.trim(),
        fabrication_date: fabricationDate.trim(),
        expiration_date: expirationDate.trim(),
        quantity: Number(quantity),
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Batches');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.vaccine?.[0] ?? errors?.number?.[0] ?? errors?.fabrication_date?.[0]
        ?? errors?.expiration_date?.[0] ?? errors?.quantity?.[0] ?? 'Confira os dados do lote.');
    } else {
      setError('Não foi possível cadastrar o lote.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Novo lote</Text>
        <Text style={styles.label}>Vacina</Text>
        <Picker
          selectedValue={vaccine}
          onValueChange={value => setVaccine(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione uma vacina" value={0} />
          {vaccines.map(item => (
            <Picker.Item key={item.id} label={item.name} value={item.id} />
          ))}
        </Picker>
        <Text style={styles.label}>Número do lote</Text>
        <TextInput value={number} onChangeText={setNumber} maxLength={100} style={styles.input} editable={!saving} />
        <Text style={styles.label}>Data de fabricação</Text>
        <TextInput value={fabricationDate} onChangeText={setFabricationDate} placeholder="AAAA-MM-DD" maxLength={10} style={styles.input} editable={!saving} />
        <Text style={styles.label}>Data de validade</Text>
        <TextInput value={expirationDate} onChangeText={setExpirationDate} placeholder="AAAA-MM-DD" maxLength={10} style={styles.input} editable={!saving} />
        <Text style={styles.label}>Quantidade</Text>
        <TextInput value={quantity} onChangeText={setQuantity} keyboardType="number-pad" style={styles.input} editable={!saving} />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.row}>
          {saving ? (
            <ActivityIndicator size="large" color={colors.blue} />
          ) : (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Batches')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateBatchScreen;
