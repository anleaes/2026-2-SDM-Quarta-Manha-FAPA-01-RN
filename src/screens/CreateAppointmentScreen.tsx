import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';
import { formatDateTime } from './AppointmentsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'CreateAppointment'>;

type Animal = {
  id: number;
  name: string;
};

type Veterinarian = {
  id: number;
  name: string;
};

const toApiDateTime = (value: string) => {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, day, month, year, hour, minute] = match;
  return `${year}-${month}-${day}T${hour}:${minute}`;
};

const CreateAppointmentScreen = ({ route, navigation }: Props) => {
  const appointment = route.params?.appointment;
  const isEdit = !!appointment;

  const [scheduledAt, setScheduledAt] = useState('');
  const [appointmentType, setAppointmentType] = useState('Consulta');
  const [notes, setNotes] = useState('');
  const [animal, setAnimal] = useState(0);
  const [veterinarian, setVeterinarian] = useState(0);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchOptions = useCallback(async () => {
    const resAnimals = await fetch(`${API_URL}/animais/`, { headers: authHeaders() }).catch(() => null);
    const resVeterinarians = await fetch(`${API_URL}/veterinarios/`, { headers: authHeaders() }).catch(() => null);
    if (resAnimals?.ok && resVeterinarians?.ok) {
      setAnimals(await resAnimals.json());
      setVeterinarians(await resVeterinarians.json());
    } else {
      setError('Não foi possível carregar os animais e veterinários.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setScheduledAt(appointment ? formatDateTime(appointment.scheduled_at) : '');
      setAppointmentType(appointment?.appointment_type ?? 'Consulta');
      setNotes(appointment?.notes ?? '');
      setAnimal(appointment?.animal ?? 0);
      setVeterinarian(appointment?.veterinarian ?? 0);
      setError('');
      fetchOptions();
    }, [appointment, fetchOptions])
  );

  const handleSave = async () => {
    if (saving) return;

    const scheduledAtApi = toApiDateTime(scheduledAt);
    if (!scheduledAtApi) {
      setError('Informe a data e hora no formato DD/MM/AAAA HH:MM.');
      return;
    }
    if (!animal || !veterinarian) {
      setError('Escolha o animal e o veterinário.');
      return;
    }

    setError('');
    setSaving(true);
    const url = appointment ? `${API_URL}/agendamentos/${appointment.id}/` : `${API_URL}/agendamentos/`;
    const response = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scheduled_at: scheduledAtApi,
        appointment_type: appointmentType,
        notes: notes.trim() || null,
        animal,
        veterinarian,
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Appointments');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.scheduled_at?.[0] ?? errors?.animal?.[0] ?? errors?.veterinarian?.[0]
        ?? 'Confira os dados do agendamento.');
    } else {
      setError('Não foi possível salvar o agendamento.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{isEdit ? 'Editar agendamento' : 'Novo agendamento'}</Text>

        <Text style={styles.label}>Animal</Text>
        <Picker
          selectedValue={animal}
          onValueChange={value => setAnimal(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um animal" value={0} />
          {animals.map(item => (
            <Picker.Item key={item.id} label={item.name} value={item.id} />
          ))}
        </Picker>

        <Text style={styles.label}>Veterinário</Text>
        <Picker
          selectedValue={veterinarian}
          onValueChange={value => setVeterinarian(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um veterinário" value={0} />
          {veterinarians.map(item => (
            <Picker.Item key={item.id} label={item.name} value={item.id} />
          ))}
        </Picker>

        <Text style={styles.label}>Data e hora (DD/MM/AAAA HH:MM)</Text>
        <TextInput
          value={scheduledAt}
          onChangeText={setScheduledAt}
          placeholder="01/12/2026 14:00"
          maxLength={16}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Tipo</Text>
        <Picker
          selectedValue={appointmentType}
          onValueChange={value => setAppointmentType(String(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Consulta" value="Consulta" />
          <Picker.Item label="Vacinação" value="Vacinacao" />
          <Picker.Item label="Retorno" value="Retorno" />
        </Picker>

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
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Appointments')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreateAppointmentScreen;
