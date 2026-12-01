import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';
import { formatDateTime } from './AppointmentsScreen';

// Esta tela cria E edita: sem parâmetro cria (POST), com vaccination edita (PUT).
type Props = DrawerScreenProps<DrawerParamList, 'CreateVaccination'>;

type Batch = {
  id: number;
  number: string;
  vaccine: number;
};

type Vaccine = {
  id: number;
  name: string;
};

type Appointment = {
  id: number;
  scheduled_at: string;
  animal: number;
};

type Animal = {
  id: number;
  name: string;
};

const CreateVaccinationScreen = ({ route, navigation }: Props) => {
  const vaccination = route.params?.vaccination;
  const isEdit = !!vaccination;

  const [appointment, setAppointment] = useState(0);
  const [batch, setBatch] = useState(0);
  const [doseNumber, setDoseNumber] = useState('');
  const [applicationSite, setApplicationSite] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [notes, setNotes] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchOptions = useCallback(async () => {
    const resAppointments = await fetch(`${API_URL}/agendamentos/`, { headers: authHeaders() }).catch(() => null);
    const resAnimals = await fetch(`${API_URL}/animais/`, { headers: authHeaders() }).catch(() => null);
    const resBatches = await fetch(`${API_URL}/lotes/`, { headers: authHeaders() }).catch(() => null);
    const resVaccines = await fetch(`${API_URL}/vacinas/`, { headers: authHeaders() }).catch(() => null);
    if (resAppointments?.ok && resBatches?.ok) {
      setAppointments(await resAppointments.json());
      setBatches(await resBatches.json());
    } else {
      setError('Não foi possível carregar os atendimentos e lotes.');
    }
    // Animais e vacinas servem só para mostrar nomes nos Pickers.
    if (resAnimals?.ok) setAnimals(await resAnimals.json());
    if (resVaccines?.ok) setVaccines(await resVaccines.json());
  }, []);

  // Toda vez que a tela abre: preenche com a vacinação (editar) ou limpa (criar).
  useFocusEffect(
    useCallback(() => {
      setAppointment(vaccination?.appointment ?? 0);
      setBatch(vaccination?.batch ?? 0);
      setDoseNumber(vaccination ? String(vaccination.dose_number) : '');
      setApplicationSite(vaccination?.application_site ?? '');
      setWeightKg(vaccination ? String(vaccination.weight_kg).replace('.', ',') : '');
      setNotes(vaccination?.notes ?? '');
      setError('');
      fetchOptions();
    }, [vaccination, fetchOptions])
  );

  // Texto do Picker de atendimento: 'Rex - 14/11/2026 10:30'
  const appointmentLabel = (item: Appointment) => {
    const animal = animals.find(a => a.id === item.animal);
    return `${animal?.name ?? `Animal ${item.animal}`} - ${formatDateTime(item.scheduled_at)}`;
  };

  // Texto do Picker de lote: 'Lote L123 - V10'
  const batchLabel = (item: Batch) => {
    const vaccine = vaccines.find(v => v.id === item.vaccine);
    return `Lote ${item.number} - ${vaccine?.name ?? `Vacina ${item.vaccine}`}`;
  };

  const handleSave = async () => {
    if (saving) return;

    if (!appointment || !batch || !doseNumber.trim() || !applicationSite.trim() || !weightKg.trim()) {
      setError('Escolha o atendimento e o lote e preencha dose, local e peso.');
      return;
    }

    setError('');
    setSaving(true);
    const url = vaccination ? `${API_URL}/vacinacoes/${vaccination.id}/` : `${API_URL}/vacinacoes/`;
    const response = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      // applied_at não vai: é read_only no serializer e quem define é o servidor.
      body: JSON.stringify({
        appointment,
        batch,
        dose_number: Number(doseNumber),
        application_site: applicationSite.trim(),
        weight_kg: Number(weightKg.trim().replace(',', '.')),
        notes: notes.trim(),
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Vaccinations');
    } else if (response?.status === 400) {
      // Mostra a primeira mensagem que a API devolveu (campo inválido, lote vencido, sem estoque...).
      const errors = await response.json().catch(() => null);
      const first = errors ? Object.values(errors)[0] : null;
      setError(Array.isArray(first) ? String(first[0]) : typeof first === 'string' ? first
        : 'Confira os dados da vacinação.');
    } else {
      setError('Não foi possível salvar a vacinação.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isEdit ? 'Editar vacinação' : 'Nova vacinação'}</Text>

        <Text style={styles.label}>Atendimento</Text>
        <Picker
          selectedValue={appointment}
          onValueChange={value => setAppointment(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um atendimento" value={0} />
          {appointments.map(item => (
            <Picker.Item key={item.id} label={appointmentLabel(item)} value={item.id} />
          ))}
        </Picker>

        <Text style={styles.label}>Lote</Text>
        <Picker
          selectedValue={batch}
          onValueChange={value => setBatch(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um lote" value={0} />
          {batches.map(item => (
            <Picker.Item key={item.id} label={batchLabel(item)} value={item.id} />
          ))}
        </Picker>

        <Text style={styles.label}>Número da dose</Text>
        <TextInput
          value={doseNumber}
          onChangeText={setDoseNumber}
          keyboardType="number-pad"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Local da aplicação</Text>
        <TextInput
          value={applicationSite}
          onChangeText={setApplicationSite}
          maxLength={100}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Peso (kg)</Text>
        <TextInput
          value={weightKg}
          onChangeText={setWeightKg}
          keyboardType="decimal-pad"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Observações</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          style={[styles.input, { height: 100 }]}
          multiline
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
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Vaccinations')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateVaccinationScreen;
