import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Appointments'>;

export type Appointment = {
  id: number;
  scheduled_at: string;
  appointment_type: string | null;
  status: string | null;
  notes: string | null;
  animal: number;
  veterinarian: number;
};

type Animal = {
  id: number;
  name: string;
};

type Veterinarian = {
  id: number;
  name: string;
};

export const formatDateTime = (value: string) => {
  const [date, time] = value.split('T');
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year} ${time.slice(0, 5)}`;
};

const newStatus = {
  confirmar: 'Confirmada',
  concluir: 'Concluida',
  cancelar: 'Cancelada',
};

const AppointmentsScreen = ({ navigation }: Props) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/agendamentos/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar os agendamentos.');
      setLoading(false);
      return;
    }

    setAppointments(await response.json());

    const resAnimals = await fetch(`${API_URL}/animais/`, { headers: authHeaders() }).catch(() => null);
    if (resAnimals?.ok) {
      setAnimals(await resAnimals.json());
    }

    const resVeterinarians = await fetch(`${API_URL}/veterinarios/`, { headers: authHeaders() }).catch(() => null);
    if (resVeterinarians?.ok) {
      setVeterinarians(await resVeterinarians.json());
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAppointments();
    }, [fetchAppointments])
  );

  const handleAction = async (id: number, action: 'confirmar' | 'concluir' | 'cancelar') => {
    const response = await fetch(`${API_URL}/agendamentos/${id}/${action}/`, {
      method: 'POST',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setAppointments(prev => prev.map(a => (a.id === id ? { ...a, status: newStatus[action] } : a)));
    } else {
      setError('Não foi possível alterar o status do agendamento.');
    }
  };

  const handleDelete = async (id: number) => {
    const response = await fetch(`${API_URL}/agendamentos/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setAppointments(prev => prev.filter(a => a.id !== id));
    } else {
      setError('Não foi possível excluir o agendamento.');
    }
  };

  const renderItem = ({ item }: { item: Appointment }) => {
    const animal = animals.find(a => a.id === item.animal);
    const veterinarian = veterinarians.find(v => v.id === item.veterinarian);
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{animal?.name ?? `Animal ${item.animal}`}</Text>
        <Text style={styles.cardText}>Data: {formatDateTime(item.scheduled_at)}</Text>
        <Text style={styles.cardText}>Tipo: {item.appointment_type ?? '-'}</Text>
        <Text style={styles.cardText}>Veterinário: {veterinarian?.name ?? item.veterinarian}</Text>
        {item.notes ? <Text style={styles.cardText}>Observações: {item.notes}</Text> : null}
        <View style={styles.tag}>
          <Text style={styles.tagText}>{item.status}</Text>
        </View>

        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={() => handleAction(item.id, 'confirmar')}>
            <Text style={styles.buttonText}>Confirmar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => handleAction(item.id, 'concluir')}>
            <Text style={styles.buttonText}>Concluir</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonDanger} onPress={() => handleAction(item.id, 'cancelar')}>
            <Text style={styles.buttonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('CreateAppointment', { appointment: item })}
          >
            <Text style={styles.buttonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
            <Text style={styles.buttonText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Agendamentos</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              {/* appointment: undefined limpa o formulário (o Drawer guarda os parâmetros antigos) */}
              <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('CreateAppointment', { appointment: undefined })}
              >
                <Text style={styles.buttonText}>Novo agendamento</Text>
              </TouchableOpacity>
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhum agendamento cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default AppointmentsScreen;
