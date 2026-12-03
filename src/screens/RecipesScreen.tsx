import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, authHeaders } from '../api';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, styles } from '../styles';

type Recipe = {
  id: number;
  prescription: number;
  number: string;
  issue_date: string;
  valid_until: string;
  recipe_type: string;
  pdf_file: string | null;
  notes: string | null;
};

type Props = DrawerScreenProps<DrawerParamList, 'Recipes'>;

const RecipesScreen = ({ navigation }: Props) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError('');

    const response = await fetch(`${API_URL}/receitas/`, { headers: authHeaders() }).catch(() => null);
    if (response?.ok) {
      setRecipes(await response.json());
    } else {
      setError('Não foi possível carregar as receitas.');
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchRecipes();
    }, [fetchRecipes])
  );

  const renderItem = ({ item }: { item: Recipe }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Receita {item.number}</Text>
      <Text style={styles.cardText}>Prescrição: {item.prescription}</Text>
      <Text style={styles.cardText}>Tipo: {item.recipe_type}</Text>
      <Text style={styles.cardText}>Emissão: {item.issue_date.split('-').reverse().join('/')}</Text>
      <Text style={styles.cardText}>Validade: {item.valid_until.split('-').reverse().join('/')}</Text>
      {item.notes ? <Text style={styles.cardText}>Observações: {item.notes}</Text> : null}
      {item.pdf_file ? (
        <View style={styles.tag}>
          <Text style={styles.tagText}>PDF anexado</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Receitas</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.blue} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreateRecipe')}>
              <Text style={styles.buttonText}>Cadastrar receita</Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={<Text style={styles.empty}>Nenhuma receita cadastrada.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default RecipesScreen;
