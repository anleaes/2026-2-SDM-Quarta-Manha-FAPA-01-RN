import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Prescriptions'>;

export type Prescription = {
  id: number;
  dosage: string;
  frequency: string;
  duration_days: number;
  instructions: string | null;
  appointment: number;
  medication: number;
};

type Recipe = {
  id: number;
  number: string;
  recipe_type: string;
  prescription: number;
};

type Medication = {
  id: number;
  name: string;
};

const PrescriptionsScreen = ({ navigation }: Props) => {

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPrescriptions = async () => {
    setLoading(true);
    const response = await fetch(`${API_URL}/prescricoes/`, { headers: authHeaders() });
    const data = await response.json();
    setPrescriptions(data);
    const resMedications = await fetch(`${API_URL}/medicamentos/`, { headers: authHeaders() });
    setMedications(await resMedications.json());
    const resRecipes = await fetch(`${API_URL}/receitas/`, { headers: authHeaders() });
    setRecipes(await resRecipes.json());
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchPrescriptions();
    }, [])
  );

  const handleIssueRecipe = async (id: number) => {
    const res = await fetch(`${API_URL}/prescricoes/${id}/emitir-receita/`, {
      method: 'POST',
      headers: authHeaders(),
    });
    const recipe = await res.json();
    setRecipes(prev => [...prev.filter(r => r.id !== recipe.id), recipe]);
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`${API_URL}/prescricoes/${id}/`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    setPrescriptions(prev => prev.filter(p => p.id !== id));
  };

  const renderItem = ({ item }: { item: Prescription }) => {
    const medication = medications.find(m => m.id === item.medication);
    const recipe = recipes.find(r => r.prescription === item.id);
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{medication ? medication.name : 'Medicamento'}</Text>
        <Text style={styles.cardText}>Dosagem: {item.dosage}</Text>
        <Text style={styles.cardText}>Frequência: {item.frequency}</Text>
        <Text style={styles.cardText}>Duração: {item.duration_days} dias</Text>
        {recipe ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>Receita {recipe.number} · {recipe.recipe_type}</Text>
          </View>
        ) : null}
        <View style={styles.row}>
          {recipe ? null : (
            <TouchableOpacity style={styles.button} onPress={() => handleIssueRecipe(item.id)}>
              <Text style={styles.buttonText}>Emitir receita</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.buttonDanger} onPress={() => handleDelete(item.id)}>
            <Text style={styles.buttonText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Prescrições</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : (
        <FlatList
          data={prescriptions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreatePrescription')}>
              <Text style={styles.buttonText}>Cadastrar prescrição</Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma prescrição cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default PrescriptionsScreen;
