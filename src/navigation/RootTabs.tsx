import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { InboxScreen } from '../screens/InboxScreen';
import { ActionDetailsScreen } from '../screens/ActionDetailsScreen';
import { ProjectPickerScreen } from '../screens/ProjectPickerScreen';
import { ProjectsScreen } from '../screens/ProjectsScreen';
import { ProjectDetailScreen } from '../screens/ProjectDetailScreen';
import { AgendaScreen } from '../screens/AgendaScreen';

export type InboxStackParamList = {
  InboxList: undefined;
  ActionDetail: { actionId: string };
  ProjectPicker: { actionId: string };
};

export type ProjectsStackParamList = {
  ProjectsList: undefined;
  ProjectDetail: { projectId: string };
  ActionDetail: { actionId: string };
  ProjectPicker: { actionId: string };
};

export type RootTabParamList = {
  Inbox: undefined;
  Projects: undefined;
  Agenda: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const InboxStack = createNativeStackNavigator<InboxStackParamList>();
const ProjectsStack = createNativeStackNavigator<ProjectsStackParamList>();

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
        name="ActionDetail"
        component={ActionDetailsScreen}
        options={{
          title: 'Détail de l action',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
      <InboxStack.Screen
        name="ProjectPicker"
        component={ProjectPickerScreen}
        options={{
          title: 'Choisir un projet',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </InboxStack.Navigator>
  );
}

function ProjectsStackNavigator() {
  return (
    <ProjectsStack.Navigator
      screenOptions={{
        headerShadowVisible: false,
      }}>
      <ProjectsStack.Screen
        name="ProjectsList"
        component={ProjectsScreen}
        options={{
          title: 'Projets',
        }}
      />
      <ProjectsStack.Screen
        name="ProjectDetail"
        component={ProjectDetailScreen}
        options={{ headerBackButtonDisplayMode: 'minimal' }}
      />
      <ProjectsStack.Screen
        name="ActionDetail"
        component={ActionDetailsScreen}
        options={{
          title: 'Détail de l action',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
      <ProjectsStack.Screen
        name="ProjectPicker"
        component={ProjectPickerScreen}
        options={{
          title: 'Choisir un projet',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </ProjectsStack.Navigator>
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
        component={ProjectsStackNavigator}
        options={{
          headerShown: false,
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
