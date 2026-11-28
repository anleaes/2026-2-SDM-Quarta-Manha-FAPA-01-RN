import DrawerNavigator from '@/navigation/DrawerNavigator';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';

const App = () => (
  <NavigationIndependentTree>
    <NavigationContainer>
      <DrawerNavigator />
    </NavigationContainer>
  </NavigationIndependentTree>
);

export default App;
