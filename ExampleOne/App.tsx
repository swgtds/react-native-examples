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
  LogBox
} from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CometChatUIKit, UIKitSettings } from "@cometchat/chat-uikit-react-native";
import { CometChat } from "@cometchat/chat-sdk-react-native";
import ConversationMessage from './src/ConversationMessage';

// Suppress known CometChat SDK warnings
LogBox.ignoreLogs([
  'Unknown error occurred while marking a message as read',
  'UNKNOWN_ERROR_OCCURRED',
]);

const UIKIT_SETTINGS: UIKitSettings = {
  appId: "275166c6886e4a4d",
  authKey: "30b8ed1aeff456bc57de6b1d7e5a8dd7ea5464bc",
  region: "in",
  subscriptionType: CometChat.AppSettings.SUBSCRIPTION_TYPE_ALL_USERS,
};

// Global handler for unhandled promise rejections from CometChat SDK
const originalHandler = (global as any).ErrorUtils?.getGlobalHandler?.();
if ((global as any).ErrorUtils) {
  (global as any).ErrorUtils.setGlobalHandler((error: any, isFatal: boolean) => {
    // Suppress CometChat "mark as read" errors
    if (error?.message?.includes('marking a message as read') || 
        error?.code === 'UNKNOWN_ERROR_OCCURRED') {
      console.log('Suppressed CometChat SDK error:', error?.message);
      return;
    }
    if (originalHandler) {
      originalHandler(error, isFatal);
    }
  });
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loginOrCreateUser = async (uid: string) => {
      try {
        const user = await CometChatUIKit.login({ uid });
        console.log("Login successful:", user);
        setIsLoggedIn(true);
      } catch (loginError: any) {
        console.log("Login error code:", loginError?.code);
        
        // ERR_UID_NOT_FOUND is the standard code for user not found
        if (loginError?.code === "ERR_UID_NOT_FOUND" || loginError?.code === "NOT_FOUND" || loginError?.message?.includes("not found")) {
          try {
            console.log("Creating user with uid:", uid);
            const newUser = new CometChat.User(uid);
            newUser.setName("User " + uid); // Set a display name
            
            // Note: Creating a user client-side requires an Auth Key with "Auth Only" scope 
            // turned OFF or "Full Access" (Not recommended for production).
            // Usually, user creation happens on your backend.
            const createdUser = await CometChatUIKit.createUser(newUser);
            console.log("User created:", createdUser);
            
            const loggedInUser = await CometChatUIKit.login({ uid });
            console.log("Login successful after creation:", loggedInUser);
            setIsLoggedIn(true);
          } catch (createError: any) {
            console.error("Create user failed:", createError);
            Alert.alert("Login Failed", "Could not create user: " + createError?.message);
          }
        } else {
          console.error("Login failed:", loginError);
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
        console.log("CometChat UI Kit initialized successfully");
        setIsInitialized(true);

        let loggedInUser = null;
        
        // WRAP getLoggedInUser IN TRY/CATCH
        // This prevents the "Login user not found" error from crashing the whole init
        try {
            loggedInUser = await CometChatUIKit.getLoggedInUser();
        } catch (e) {
            console.log("No valid session found or user not found on server.");
            // We treat this as no user logged in
            loggedInUser = null;
        }

        if (loggedInUser) {
          console.log("User already logged in:", loggedInUser);
          setIsLoggedIn(true);
        } else {
          // ADD AWAIT HERE so we don't stop loading until login is done
          await loginOrCreateUser("cometchat-uid-1"); 
        }
      } catch (error) {
        console.error("CometChat initialization failed:", error);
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