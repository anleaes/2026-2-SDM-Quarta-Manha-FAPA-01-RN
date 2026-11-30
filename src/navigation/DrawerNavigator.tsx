import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import CustomDrawerContent from '../components/CustomDrawerContent';
import CreateManufacturerScreen from '../screens/CreateManufacturerScreen';
import CreateVaccineScreen from '../screens/CreateVaccineScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import ManufacturersScreen from '../screens/ManufacturersScreen';
import PrescriptionsScreen from '../screens/PrescriptionsScreen';
import VaccinesScreen from '../screens/VaccinesScreen';

import CreateAppointmentScreen from '../screens/CreateAppointmentScreen';
import AppointmentsScreen, { Appointment } from '../screens/AppointmentsScreen';

export type DrawerParamList = {
  Login: undefined;
  Home: undefined;
  Prescriptions: undefined;
  Vaccines: undefined;
  CreateVaccine: undefined;
  Manufacturers: undefined;
  CreateManufacturer: undefined;
  Appointments: undefined;
  CreateAppointment: { appointment?: Appointment } | undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      initialRouteName="Login"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: '#2340A8',
        drawerLabelStyle: { marginLeft: 0, fontSize: 16 },
        drawerStyle: { backgroundColor: '#fff', width: 250 },
        headerStyle: { backgroundColor: '#2340A8' },
        headerTintColor: '#fff',
      }}
    >
      <Drawer.Screen
        name="Login"
        component={LoginScreen}
        options={{ drawerItemStyle: { display: 'none' }, headerShown: false, swipeEnabled: false, title: 'Entrar' }}
      />
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          title: 'Início',
        }}
      />
      <Drawer.Screen
        name="Prescriptions"
        component={PrescriptionsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} />,
          title: 'Prescrições',
        }}
      />
      <Drawer.Screen
        name="Vaccines"
        component={VaccinesScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="medkit-outline" size={size} color={color} />,
          title: 'Vacinas',
        }}
      />
      <Drawer.Screen
        name="CreateVaccine"
        component={CreateVaccineScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Nova vacina' }}
      />
      <Drawer.Screen
        name="Manufacturers"
        component={ManufacturersScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="business-outline" size={size} color={color} />,
          title: 'Fabricantes',
        }}
      />
      <Drawer.Screen
        name="CreateManufacturer"
        component={CreateManufacturerScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo fabricante' }}
      />

      <Drawer.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />,
          title: 'Agendamentos',
        }}
      />
      <Drawer.Screen
        name="CreateAppointment"
        component={CreateAppointmentScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Agendamento' }}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
