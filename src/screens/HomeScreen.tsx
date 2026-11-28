import { DrawerScreenProps } from '@react-navigation/drawer';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DrawerParamList } from '../navigation/DrawerNavigator';

type Props = DrawerScreenProps<DrawerParamList, 'Home'>;

const HomeScreen = ({ navigation }: Props) => (
  <View style={styles.container}>
    <Text style={styles.title}>VetApp</Text>
    <Text style={styles.text}>Ambulatório Veterinário</Text>
    <Text style={styles.text}>Use o menu para acessar os cadastros.</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2340A8',
    marginBottom: 8,
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
});

export default HomeScreen;
