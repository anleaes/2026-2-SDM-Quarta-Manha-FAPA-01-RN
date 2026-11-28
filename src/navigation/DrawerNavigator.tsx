import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import CustomDrawerContent from '../components/CustomDrawerContent';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';


export type DrawerParamList = {
  Login: undefined;
  Home: undefined;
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
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
