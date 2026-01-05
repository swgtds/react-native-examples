// src/ConversationMessage.tsx
import React, { useState } from "react";
import { View, StyleSheet, type ViewStyle } from "react-native";
import {
  CometChatConversations,
  CometChatMessageHeader,
  CometChatMessageList,
  CometChatMessageComposer,
  CometChatUiKitConstants,
} from "@cometchat/chat-uikit-react-native";
import { CometChat } from "@cometchat/chat-sdk-react-native";

const ConversationMessage: React.FC = () => {
  const [messageUser, setMessageUser] = useState<CometChat.User | undefined>();
  const [messageGroup, setMessageGroup] = useState<CometChat.Group | undefined>();

  const onBack = () => {
    setMessageUser(undefined);
    setMessageGroup(undefined);
  };

  const showList = !messageUser && !messageGroup;

  return (
    <>
      <CometChatConversations
        style={{ containerStyle: { display: showList ? "flex" : "none" } as ViewStyle }}
        onItemPress={(conversation: CometChat.Conversation) => {
          const isUser =
            conversation.getConversationType() === CometChatUiKitConstants.ConversationTypeConstants.user;
          if (isUser) {
            setMessageUser(conversation.getConversationWith() as CometChat.User);
          } else {
            setMessageGroup(conversation.getConversationWith() as CometChat.Group);
          }
        }}
      />

      {(messageUser || messageGroup) && (
        <View style={styles.root}>
          <CometChatMessageHeader user={messageUser} group={messageGroup} onBack={onBack} showBackButton />
          <CometChatMessageList user={messageUser} group={messageGroup} />
          <CometChatMessageComposer user={messageUser} group={messageGroup} />
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export default ConversationMessage;