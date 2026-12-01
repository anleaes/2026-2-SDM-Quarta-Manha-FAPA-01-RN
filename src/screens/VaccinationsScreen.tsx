import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';
import { formatDateTime } from './AppointmentsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'Vaccinations'>;

// Mesmos campos do model Vaccination.
export type Vaccination = {
  id: number;
  batch: number;
  appointment: number;
  applied_at: string | null;
  dose_number: number;
  application_site: string;
  weight_kg: number;
  notes: string;
};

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

type Certificate = {
  id: number;
  number: string;
  valid_until: string;
  vaccination: number;
};

// '2027-01-15' -> '15/01/2027'
const formatDate = (value: string) => value.split('-').reverse().join('/');

const VaccinationsScreen = ({ navigation }: Props) => {
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Busca uma lista na API; se der erro devolve lista vazia (o card mostra o id no lugar do nome).
  const getList = async (path: string) => {
    const response = await fetch(`${API_URL}${path}`, { headers: authHeaders() }).catch(() => null);
    return response?.ok ? await response.json() : [];
  };

  const fetchVaccinations = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/vacinacoes/`, { headers: authHeaders() }).catch(() => null);
    if (!response?.ok) {
      setError('Não foi possível carregar as vacinações.');
      setLoading(false);
      return;
    }

    setVaccinations(await response.json());
    setBatches(await getList('/lotes/'));
    setVaccines(await getList('/vacinas/'));
    setAppointments(await getList('/agendamentos/'));
    setAnimals(await getList('/animais/'));
    setCertificates(await getList('/certificados/'));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchVaccinations();
    }, [fetchVaccinations])
  );

  const handleIssueCertificate = async (id: number) => {
    const response = await fetch(`${API_URL}/vacinacoes/${id}/emitir-certificado/`, {
      method: 'POST',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      // Recarrega só os certificados para a etiqueta aparecer no card.
      setCertificates(await getList('/certificados/'));
    } else {
      setError('Não foi possível emitir o certificado.');
    }
  };

  const handleDelete = async (id: number) => {
    const response = await fetch(`${API_URL}/vacinacoes/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);

    if (response?.ok) {
      setVaccinations(prev => prev.filter(v => v.id !== id));
    } else {
      setError('Não foi possível excluir a vacinação.');
    }
  };

  const renderItem = ({ item }: { item: Vaccination }) => {
    const batch = batches.find(b => b.id === item.batch);
    const vaccine = vaccines.find(v => v.id === batch?.vaccine);
    const appointment = appointments.find(a => a.id === item.appointment);
    const animal = animals.find(a => a.id === appointment?.animal);
    const certificate = certificates.find(c => c.vaccination === item.id);
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{vaccine?.name ?? `Vacinação ${item.id}`}</Text>
        <Text style={styles.cardText}>Animal: {animal?.name ?? '-'}</Text>
        <Text style={styles.cardText}>
          Atendimento: {appointment ? formatDateTime(appointment.scheduled_at) : item.appointment}
        </Text>
        <Text style={styles.cardText}>Lote: {batch?.number ?? item.batch}</Text>
        <Text style={styles.cardText}>Dose: {item.dose_number}ª</Text>
        <Text style={styles.cardText}>Local da aplicação: {item.application_site}</Text>
        <Text style={styles.cardText}>Peso: {String(item.weight_kg).replace('.', ',')} kg</Text>
        {item.applied_at ? (
          <Text style={styles.cardText}>Aplicada em: {formatDateTime(item.applied_at)}</Text>
        ) : null}
        {item.notes ? <Text style={styles.cardText}>Observações: {item.notes}</Text> : null}
        {certificate ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>
              Certificado {certificate.number} · válido até {formatDate(certificate.valid_until)}
            </Text>
          </View>
        ) : null}

        <View style={styles.row}>
          {certificate ? null : (
            <TouchableOpacity style={styles.button} onPress={() => handleIssueCertificate(item.id)}>
              <Text style={styles.buttonText}>Emitir certificado</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('CreateVaccination', { vaccination: item })}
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
      <Text style={styles.title}>Vacinações</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={vaccinations}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              {}
              <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('CreateVaccination', { vaccination: undefined })}
              >
                <Text style={styles.buttonText}>Nova vacinação</Text>
              </TouchableOpacity>
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma vacinação cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default VaccinationsScreen;
