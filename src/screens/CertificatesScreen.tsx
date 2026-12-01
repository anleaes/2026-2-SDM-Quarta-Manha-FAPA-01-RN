import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';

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
      const response = await fetch(`${API_URL}/certificates/`, {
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
      <Text style={styles.number}>Certificado #{item.number}</Text>
      <Text style={styles.info}>Vacinação ID: {item.vaccination}</Text>
      <Text style={styles.info}>Emissão: {item.issue_date}</Text>
      <Text style={styles.info}>Válido até: {item.valid_until}</Text>
      <Text style={styles.pdf}>
        PDF: {item.pdf_file ? 'Disponível' : 'Não anexado'}
      </Text>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2340A8" />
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
            colors={['#2340A8']}
          />
        }
        ListEmptyComponent={
          !error ? (
            <Text style={styles.empty}>Nenhum certificado encontrado.</Text>
          ) : undefined
        }
        contentContainerStyle={
          certificates.length === 0 ? styles.emptyContainer : styles.listContent
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FB',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  number: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  info: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 3,
  },
  pdf: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2340A8',
    marginTop: 4,
  },
  error: {
    color: '#B91C1C',
    backgroundColor: '#FEE2E2',
    padding: 12,
    margin: 16,
    marginBottom: 0,
    borderRadius: 8,
    fontSize: 14,
  },
  empty: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
  },
});

export default CertificatesScreen;