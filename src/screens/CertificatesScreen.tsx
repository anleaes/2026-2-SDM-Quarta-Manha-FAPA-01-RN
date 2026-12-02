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
  animal_name?: string;
  vaccine_name?: string;
};

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const CertificatesScreen = ({ navigation }: Props) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCertificates = async () => {
    setLoading(true);
    const response = await fetch(`${API_URL}/certificados/`, { headers: authHeaders() });
    const data = await response.json();
    setCertificates(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchCertificates();
    }, [])
  );

  const renderItem = ({ item }: { item: Certificate }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.number}</Text>
      <Text style={styles.cardText}>
        Animal: {item.animal_name || `Vacinação #${item.vaccination}`}
      </Text>
      <Text style={styles.cardText}>
        Vacina: {item.vaccine_name || '-'}
      </Text>
      <Text style={styles.cardText}>Emissão: {formatDate(item.issue_date)}</Text>
      <Text style={styles.cardText}>Validade: {formatDate(item.valid_until)}</Text>
      <View style={styles.tag}>
        <Text style={styles.tagText}>
          PDF: {item.pdf_file ? 'Disponível' : 'Não anexado'}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Certificados</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={certificates}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum certificado cadastrado.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default CertificatesScreen;