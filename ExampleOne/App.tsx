import React, { useEffect, useState } from 'react';
import { 
  StatusBar, 
  StyleSheet, 
  useColorScheme, 
  View, 
  Text, 
  Alert,
  Platform,
  PermissionsAndroid,
  LogBox,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CometChatUIKit, UIKitSettings } from "@cometchat/chat-uikit-react-native";
import { CometChat } from "@cometchat/chat-sdk-react-native";
import ConversationMessage from './src/ConversationMessage';

LogBox.ignoreLogs(['UNKNOWN_ERROR_OCCURRED']);

const UIKIT_SETTINGS: UIKitSettings = {
  appId: "275166c6886e4a4d",
  authKey: "30b8ed1aeff456bc57de6b1d7e5a8dd7ea5464bc",
  region: "in",
  subscriptionType: "ALL_USERS",
};

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loginOrCreateUser = async (uid: string) => {
      try {
        await CometChatUIKit.login({ uid });
        setIsLoggedIn(true);
      } catch (loginError: any) {
        if (loginError?.code === "ERR_UID_NOT_FOUND" || loginError?.code === "NOT_FOUND" || loginError?.message?.includes("not found")) {
          try {
            const newUser = new CometChat.User(uid);
            newUser.setName("User " + uid);
            await CometChatUIKit.createUser(newUser);
            await CometChatUIKit.login({ uid });
            setIsLoggedIn(true);
          } catch (createError: any) {
            Alert.alert("Login Failed", "Could not create user: " + createError?.message);
          }
        } else {
          Alert.alert("Login Failed", "Please check your user credentials.");
        }
      }
    };

    const init = async () => {
      try {
        if (Platform.OS === "android") {
          await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          ]);
        }

        await CometChatUIKit.init(UIKIT_SETTINGS);
        setIsInitialized(true);

        let loggedInUser = null;
        try {
          loggedInUser = await CometChatUIKit.getLoggedInUser();
        } catch (e) {
          loggedInUser = null;
        }

        if (loggedInUser) {
          setIsLoggedIn(true);
        } else {
          await loginOrCreateUser("cometchat-uid-1"); 
        }
      } catch (error) {
        Alert.alert("Error", "Failed to initialize CometChat.");
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <View style={styles.centerContainer}>
          <Text>Initializing CometChat...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  if (!isInitialized || !isLoggedIn) {
    return (
      <SafeAreaProvider>
        <View style={styles.centerContainer}>
          <Text>Authentication Failed. Please restart.</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.container}>
          <ConversationMessage />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default App;