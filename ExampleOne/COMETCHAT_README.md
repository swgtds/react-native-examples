# CometChat React Native - Conversation List + Message View

A React Native app demonstrating the **Conversation List + Message View** layout using the CometChat React Native UI Kit.

## 🚀 Features

- ✅ Two-panel chat layout (conversation list + message view)
- ✅ Mobile navigation (list hides when chat opens, back button returns)  
- ✅ Real-time messaging with typing indicators
- ✅ Support for user and group conversations
- ✅ Rich message composer

## 📱 Running the App

```bash
# Install dependencies (if not done)
npm install

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## ⚙️ Configuration

The app is configured with CometChat credentials:
- **App ID**: `275166c6886e4a4d`
- **Region**: `IN`
- **User UID**: `cometchat-uid-1`

## 🏗️ Project Structure

```
├── App.tsx                    # Main app with CometChat initialization  
└── src/
    └── ConversationMessage.tsx # Two-panel layout component
```

## 🔧 How It Works

1. **Initialization**: CometChat UI Kit initializes with credentials
2. **Auto-login**: Logs in user with UID `cometchat-uid-1`  
3. **Two-panel Layout**: Shows conversation list, switches to message view on selection
4. **Mobile Navigation**: Back button returns from chat to list

## 📚 Learn More

- [CometChat React Native Docs](https://www.cometchat.com/docs/react-native-uikit/overview)
- [React Native Documentation](https://reactnative.dev/)

---

**Ready to chat!** The app will automatically connect and display your conversations.