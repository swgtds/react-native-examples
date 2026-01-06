// src/ChatScreen.tsx
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import {
  CometChatMessageHeader,
  CometChatMessageList,
  CometChatMessageComposer,
} from "@cometchat/chat-uikit-react-native";
import { CometChat } from "@cometchat/chat-sdk-react-native";

type Props = {
  uid?: string;   // one-to-one chat
  guid?: string;  // group chat
  onBack?: () => void;
};

export const ChatScreen: React.FC<Props> = ({ uid, guid, onBack }) => {
  const [user, setUser] = useState<CometChat.User>();
  const [group, setGroup] = useState<CometChat.Group>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        if (uid) {
          const fetched = await CometChat.getUser(uid);
          if (isMounted) setUser(fetched);
        } else if (guid) {
          const fetched = await CometChat.getGroup(guid);
          if (isMounted) setGroup(fetched);
        }
      } catch (e) {
        console.warn("[ChatScreen] Unable to fetch entity", e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [uid, guid]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CometChatMessageHeader user={user} group={group} onBack={onBack} showBackButton={!!onBack} />
      <CometChatMessageList user={user} group={group} />
      <CometChatMessageComposer user={user} group={group} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  loader: { flex: 1, alignItems: "center", justifyContent: "center" },
});

export default ChatScreen;
