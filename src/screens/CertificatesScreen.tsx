import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Certificates'>;

type Certificate = {
  id: number;
  number: string;
  issue_date: string;
  valid_until: string;
  pdf_file?: string | null;
  vaccination: number;
};

type Vaccination = {
  id: number;
  batch: number;
  appointment: number;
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
  animal: number;
};

type Animal = {
  id: number;
  name: string;
};

const formatDate = (value?: string | null) => {
  if (!value) return '-';
  return value.split('T')[0].split('-').reverse().join('/');
};

const CertificatesScreen = ({ navigation }: Props) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);

  const getList = async (path: string) => {
    const response = await fetch(`${API_URL}${path}`, { headers: authHeaders() }).catch(() => null);
    return response?.ok ? await response.json() : [];
  };

  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    setCertificates(await getList('/certificados/'));
    setVaccinations(await getList('/vacinacoes/'));
    setBatches(await getList('/lotes/'));
    setVaccines(await getList('/vacinas/'));
    setAppointments(await getList('/agendamentos/'));
    setAnimals(await getList('/animais/'));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCertificates();
    }, [fetchCertificates])
  );

  const renderItem = ({ item }: { item: Certificate }) => {
    const vaccination = vaccinations.find(v => v.id === item.vaccination);
    const batch = batches.find(b => b.id === vaccination?.batch);
    const vaccine = vaccines.find(v => v.id === batch?.vaccine);
    const appointment = appointments.find(a => a.id === vaccination?.appointment);
    const animal = animals.find(a => a.id === appointment?.animal);

    const animalLabel = animal?.name
      ? animal.name
      : appointment?.animal
      ? `Animal ${appointment.animal}`
      : `Vacinação ${item.vaccination}`;

    const vaccineLabel = vaccine?.name
      ? vaccine.name
      : batch?.vaccine
      ? `Vacina ${batch.vaccine}`
      : '-';

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{item.number}</Text>
        <Text style={styles.cardText}>Animal: {animalLabel}</Text>
        <Text style={styles.cardText}>Vacina: {vaccineLabel}</Text>
        <Text style={styles.cardText}>Emissão: {formatDate(item.issue_date)}</Text>
        <Text style={styles.cardText}>Validade: {formatDate(item.valid_until)}</Text>
        <View style={styles.tag}>
          <Text style={styles.tagText}>
            PDF: {item.pdf_file ? 'Disponível' : 'Não anexado'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Certificados</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={certificates}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum certificado cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default CertificatesScreen;