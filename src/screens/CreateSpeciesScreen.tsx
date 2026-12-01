import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateSpecies'>;

type Vaccine = {
  id: number;
  name: string;
};

const CreateSpeciesScreen = ({ route, navigation }: Props) => {
  const species = route.params?.species;
  const isEdit = !!species;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [averageLifespanYears, setAverageLifespanYears] = useState('');
  const [active, setActive] = useState(true);
  const [selectedVaccines, setSelectedVaccines] = useState<number[]>([]);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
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
      setName(species?.name ?? '');
      setDescription(species?.description ?? '');
      setAverageLifespanYears(species ? String(species.average_lifespan_years) : '');
      setActive(species?.is_active ?? true);
      setSelectedVaccines(species?.vaccine ?? []);
      setError('');
      fetchVaccines();
    }, [species, fetchVaccines])
  );

  const toggleVaccine = (id: number) => {
    setSelectedVaccines(prev => (prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]));
  };

  const handleSave = async () => {
    if (saving) return;

    if (!name.trim() || !description.trim() || !averageLifespanYears.trim()) {
      setError('Preencha nome, descrição e expectativa de vida.');
      return;
    }

    setError('');
    setSaving(true);
    const url = species ? `${API_URL}/especies/${species.id}/` : `${API_URL}/especies/`;
    const response = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim(),
        average_lifespan_years: Number(averageLifespanYears),
        is_active: active,
        vaccine: selectedVaccines,
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Species');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.name?.[0] ?? errors?.description?.[0] ?? errors?.average_lifespan_years?.[0]
        ?? errors?.vaccine?.[0] ?? 'Confira os dados da espécie.');
    } else {
      setError('Não foi possível salvar a espécie.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isEdit ? 'Editar espécie' : 'Nova espécie'}</Text>

        <Text style={styles.label}>Nome</Text>
        <TextInput value={name} onChangeText={setName} maxLength={100} style={styles.input} editable={!saving} />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          maxLength={300}
          style={[styles.input, { height: 100 }]}
          multiline
          editable={!saving}
        />

        <Text style={styles.label}>Expectativa de vida (anos)</Text>
        <TextInput
          value={averageLifespanYears}
          onChangeText={setAverageLifespanYears}
          keyboardType="number-pad"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Espécie ativa</Text>
        <Switch value={active} onValueChange={setActive} disabled={saving} />

        <Text style={styles.label}>Vacinas</Text>
        {vaccines.length === 0 ? <Text style={styles.cardText}>Nenhuma vacina cadastrada.</Text> : null}
        {vaccines.map(item => {
          const selected = selectedVaccines.includes(item.id);
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => toggleVaccine(item.id)}
              disabled={saving}
              style={[styles.input, { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }]}
            >
              <Ionicons
                name={selected ? 'checkbox' : 'square-outline'}
                size={22}
                color={colors.blue}
              />
              <Text style={styles.cardText}>{item.name}</Text>
            </TouchableOpacity>
          );
        })}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.row}>
          {saving ? (
            <ActivityIndicator size="large" color={colors.blue} />
          ) : (
            <TouchableOpacity style={styles.button} onPress={handleSave}>
              <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Species')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateSpeciesScreen;
