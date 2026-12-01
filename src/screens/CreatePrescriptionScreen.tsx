import { Picker } from '@react-native-picker/picker';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';
import { Appointment, formatDateTime } from './AppointmentsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'CreatePrescription'>;

type Animal = {
  id: number;
  name: string;
};

type Medication = {
  id: number;
  name: string;
};

const CreatePrescriptionScreen = ({ navigation }: Props) => {

  const [appointment, setAppointment] = useState(0);
  const [medication, setMedication] = useState(0);
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [instructions, setInstructions] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchOptions = useCallback(async () => {
    const resAppointments = await fetch(`${API_URL}/agendamentos/`, { headers: authHeaders() }).catch(() => null);
    const resAnimals = await fetch(`${API_URL}/animais/`, { headers: authHeaders() }).catch(() => null);
    const resMedications = await fetch(`${API_URL}/medicamentos/`, { headers: authHeaders() }).catch(() => null);
    if (resAppointments?.ok && resAnimals?.ok && resMedications?.ok) {
      setAppointments(await resAppointments.json());
      setAnimals(await resAnimals.json());
      setMedications(await resMedications.json());
    } else {
      setError('Não foi possível carregar os agendamentos e medicamentos.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setAppointment(0);
      setMedication(0);
      setDosage('');
      setFrequency('');
      setDurationDays('');
      setInstructions('');
      setError('');
      fetchOptions();
    }, [fetchOptions])
  );

  const appointmentLabel = (item: Appointment) => {
    const animal = animals.find(a => a.id === item.animal);
    return `${animal ? animal.name : 'Animal'} - ${formatDateTime(item.scheduled_at)}`;
  };

  const handleSave = async () => {
    if (saving) return;

    if (!appointment || !medication) {
      setError('Escolha o agendamento e o medicamento.');
      return;
    }
    if (!dosage.trim() || !frequency.trim() || !durationDays.trim()) {
      setError('Preencha a dosagem, a frequência e a duração.');
      return;
    }

    setError('');
    setSaving(true);
    const response = await fetch(`${API_URL}/prescricoes/`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appointment,
        medication,
        dosage: dosage.trim(),
        frequency: frequency.trim(),
        duration_days: Number(durationDays),
        instructions: instructions.trim() || null,
      }),
    }).catch(() => null);
    setSaving(false);

    if (response?.ok) {
      navigation.navigate('Prescriptions');
    } else if (response?.status === 400) {
      const errors = await response.json().catch(() => null);
      setError(errors?.duration_days?.[0] ?? errors?.dosage?.[0] ?? errors?.frequency?.[0]
        ?? 'Confira os dados da prescrição.');
    } else {
      setError('Não foi possível salvar a prescrição.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Nova prescrição</Text>

        <Text style={styles.label}>Agendamento</Text>
        <Picker
          selectedValue={appointment}
          onValueChange={value => setAppointment(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um agendamento" value={0} />
          {appointments.map(item => (
            <Picker.Item key={item.id} label={appointmentLabel(item)} value={item.id} />
          ))}
        </Picker>

        <Text style={styles.label}>Medicamento</Text>
        <Picker
          selectedValue={medication}
          onValueChange={value => setMedication(Number(value))}
          enabled={!saving}
          style={styles.input}
        >
          <Picker.Item label="Selecione um medicamento" value={0} />
          {medications.map(item => (
            <Picker.Item key={item.id} label={item.name} value={item.id} />
          ))}
        </Picker>

        <Text style={styles.label}>Dosagem</Text>
        <TextInput
          value={dosage}
          onChangeText={setDosage}
          placeholder="1 comprimido"
          maxLength={50}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Frequência</Text>
        <TextInput
          value={frequency}
          onChangeText={setFrequency}
          placeholder="A cada 12 horas"
          maxLength={50}
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Duração (dias)</Text>
        <TextInput
          value={durationDays}
          onChangeText={setDurationDays}
          placeholder="7"
          keyboardType="numeric"
          style={styles.input}
          editable={!saving}
        />

        <Text style={styles.label}>Instruções</Text>
        <TextInput
          value={instructions}
          onChangeText={setInstructions}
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
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Prescriptions')} disabled={saving}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default CreatePrescriptionScreen;
