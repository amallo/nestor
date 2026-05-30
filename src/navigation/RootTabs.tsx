import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { InboxScreen } from '../screens/InboxScreen';
import { InboxDetailScreen } from '../screens/InboxDetailScreen';
import { ProjectsScreen } from '../screens/ProjectsScreen';
import { AgendaScreen } from '../screens/AgendaScreen';

export type InboxStackParamList = {
  InboxList: undefined;
  InboxDetail: { actionId: string };
};

export type RootTabParamList = {
  Inbox: undefined;
  Projects: undefined;
  Agenda: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const InboxStack = createNativeStackNavigator<InboxStackParamList>();

function InboxStackNavigator() {
  return (
    <InboxStack.Navigator
      screenOptions={{
        headerShadowVisible: false,
      }}>
      <InboxStack.Screen
        name="InboxList"
        component={InboxScreen}
        options={{
          title: 'Boîte de réception',
        }}
      />
      <InboxStack.Screen
        name="InboxDetail"
        component={InboxDetailScreen}
        options={{
          title: 'Détail de l action',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </InboxStack.Navigator>
  );
}

export function RootTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Inbox"
      screenOptions={{
        headerShadowVisible: false,
        tabBarActiveTintColor: '#1f5eff',
        tabBarInactiveTintColor: '#728097',
        tabBarStyle: {
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
      }}>
      <Tab.Screen
        name="Inbox"
        component={InboxStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Inbox',
        }}
      />
      <Tab.Screen
        name="Projects"
        component={ProjectsScreen}
        options={{
          title: 'Projets',
          tabBarLabel: 'Projets',
        }}
      />
      <Tab.Screen
        name="Agenda"
        component={AgendaScreen}
        options={{
          title: 'Agenda',
          tabBarLabel: 'Agenda',
        }}
      />
    </Tab.Navigator>
  );
}
