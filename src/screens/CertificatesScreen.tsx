import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

export interface Certificate {
  id: number;
  vaccination: number;
  number: string;
  issue_date: string;
  valid_until: string;
  pdf_file?: string | null;
}

type Props = DrawerScreenProps<DrawerParamList, 'Certificates'>;

const CertificatesScreen: React.FC<Props> = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCertificates = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const headers = await authHeaders();
      const response = await fetch(`${API_URL}/certificados/`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`Erro ao carregar certificados (${response.status})`);
      }

      const data = await response.json();
      setCertificates(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar os certificados.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCertificates(false);
    }, [fetchCertificates])
  );

  const renderItem = ({ item }: { item: Certificate }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Certificado #{item.number}</Text>
      <Text style={styles.cardText}>Vacinação ID: {item.vaccination}</Text>
      <Text style={styles.cardText}>Emissão: {item.issue_date}</Text>
      <Text style={styles.cardText}>Válido até: {item.valid_until}</Text>
      <View style={styles.tag}>
        <Text style={styles.tagText}>
          PDF: {item.pdf_file ? 'Disponível' : 'Não anexado'}
        </Text>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.blue} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={certificates}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchCertificates(true)}
            colors={[colors.blue]}
          />
        }
        ListEmptyComponent={
          !error ? (
            <Text style={styles.empty}>Nenhum certificado encontrado.</Text>
          ) : undefined
        }
      />
    </View>
  );
};

export default CertificatesScreen;