import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawerContent from '../components/CustomDrawerContent';
import AnimalsScreen from '../screens/AnimalsScreen';
import AppointmentsScreen, { Appointment } from '../screens/AppointmentsScreen';
import BatchesScreen from '../screens/BatchesScreen';
import CertificatesScreen from '../screens/CertificatesScreen';
import CreateAnimalScreen from '../screens/CreateAnimalScreen';
import CreateAppointmentScreen from '../screens/CreateAppointmentScreen';
import CreateBatchScreen from '../screens/CreateBatchScreen';
import CreateManufacturerScreen from '../screens/CreateManufacturerScreen';
import CreatePersonScreen from '../screens/CreatePersonScreen';
import CreatePrescriptionScreen from '../screens/CreatePrescriptionScreen';
import CreateRecipeScreen from '../screens/CreateRecipeScreen';
import CreateSpeciesScreen from '../screens/CreateSpeciesScreen';
import CreateTutorScreen from '../screens/CreateTutorScreen';
import CreateVaccinationScreen from '../screens/CreateVaccinationScreen';
import CreateVaccineScreen from '../screens/CreateVaccineScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import ManufacturersScreen from '../screens/ManufacturersScreen';
import PersonsScreen, { Person } from '../screens/PersonsScreen';
import PrescriptionsScreen from '../screens/PrescriptionsScreen';
import RecipesScreen from '../screens/RecipesScreen';
import SpeciesScreen, { Species } from '../screens/SpeciesScreen';
import TutorsScreen, { Tutor } from '../screens/TutorsScreen';
import VaccinationsScreen, { Vaccination } from '../screens/VaccinationsScreen';
import VaccinesScreen from '../screens/VaccinesScreen';

export type DrawerParamList = {
  Login: undefined;
  Home: undefined;
  Animals: undefined;
  CreateAnimal: undefined;
  Prescriptions: undefined;
  CreatePrescription: undefined;
  Recipes: undefined;
  CreateRecipe: undefined;
  Vaccines: undefined;
  CreateVaccine: undefined;
  Batches: undefined;
  CreateBatch: undefined;
  Manufacturers: undefined;
  CreateManufacturer: undefined;
  Tutors: undefined;
  CreateTutor: { tutor?: Tutor } | undefined;
  Appointments: undefined;
  CreateAppointment: { appointment?: Appointment } | undefined;
  Certificates: undefined;
  Species: undefined;
  CreateSpecies: { species?: Species } | undefined;
  Persons: undefined;
  CreatePerson: { person?: Person } | undefined;
  Vaccinations: undefined;
  CreateVaccination: { vaccination?: Vaccination } | undefined;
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
        name="Animals"
        component={AnimalsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="paw-outline" size={size} color={color} />,
          title: 'Animais',
        }}
      />
      <Drawer.Screen
        name="CreateAnimal"
        component={CreateAnimalScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo animal' }}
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
        name="CreatePrescription"
        component={CreatePrescriptionScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Nova prescrição' }}
      />
      <Drawer.Screen
        name="Recipes"
        component={RecipesScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} />,
          title: 'Receitas',
        }}
      />
      <Drawer.Screen
        name="CreateRecipe"
        component={CreateRecipeScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Nova receita' }}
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
        name="Batches"
        component={BatchesScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="cube-outline" size={size} color={color} />,
          title: 'Lotes',
        }}
      />
      <Drawer.Screen
        name="CreateBatch"
        component={CreateBatchScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo lote' }}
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
        name="Tutors"
        component={TutorsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
          title: 'Tutores',
        }}
      />
      <Drawer.Screen
        name="CreateTutor"
        component={CreateTutorScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Tutor' }}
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
      <Drawer.Screen
        name="Certificates"
        component={CertificatesScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="ribbon-outline" size={size} color={color} />,
          title: 'Certificados',
        }}
      />
      <Drawer.Screen
        name="Persons"
        component={PersonsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
          title: 'Pessoas',
        }}
      />
      <Drawer.Screen
        name="CreatePerson"
        component={CreatePersonScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Pessoa' }}
      />
      <Drawer.Screen
        name="Vaccinations"
        component={VaccinationsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="shield-checkmark-outline" size={size} color={color} />,
          title: 'Vacinações',
        }}
      />
      <Drawer.Screen
        name="CreateVaccination"
        component={CreateVaccinationScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Vacinação' }}
      />
      <Drawer.Screen
        name="Species"
        component={SpeciesScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="paw-outline" size={size} color={color} />,
          title: 'Espécies',
        }}
      />
      <Drawer.Screen
        name="CreateSpecies"
        component={CreateSpeciesScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Espécie' }}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;