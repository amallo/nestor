import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Action } from '../core/models/Action';
import type { ProjectsStackParamList } from '../navigation/RootTabs';
import { useProjectsViewModel } from './useProjectsViewModel';

function formatDueDate(dueDate: string) {
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) return dueDate;
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(parsed);
}

function getDueColor(dueDate: string): string {
  const diff = new Date(dueDate).getTime() - Date.now();
  if (diff < 0) return '#d92d20';
  if (diff <= 3 * 60 * 60 * 1000) return '#f18f01';
  return '#1d9a55';
}

function ActionRow({ action, onPress }: { action: Action; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]} onPress={onPress}>
      <Text style={styles.actionTitle} numberOfLines={1}>{action.title}</Text>
      {action.dueDate && (
        <Text style={[styles.actionDue, { color: getDueColor(action.dueDate) }]}>
          {formatDueDate(action.dueDate)}
        </Text>
      )}
    </Pressable>
  );
}

function QuickCapture({ onAdd }: { onAdd: (title: string) => void }) {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  };

  return (
    <Pressable style={styles.capture} onPress={() => inputRef.current?.focus()}>
      <Text style={styles.captureIcon}>＋</Text>
      <TextInput
        ref={inputRef}
        style={styles.captureInput}
        value={text}
        onChangeText={setText}
        placeholder="Nouveau projet…"
        placeholderTextColor="#9aa5b5"
        returnKeyType="done"
        onSubmitEditing={submit}
        submitBehavior="submit"
      />
    </Pressable>
  );
}

type ProjectsNav = NativeStackNavigationProp<ProjectsStackParamList, 'ProjectsList'>;

export function ProjectsScreen() {
  const navigation = useNavigation<ProjectsNav>();
  const { projects, actions, archivedIds, addProject } = useProjectsViewModel();

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        {projects.length} projet{projects.length !== 1 ? 's' : ''}
      </Text>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {projects.map(project => {
          const projectActions = actions.filter(a => a.projectId === project.id);
          const pending = projectActions.filter(a => !archivedIds[a.id]);
          const doneCount = projectActions.length - pending.length;

          return (
            <View key={project.id} style={styles.projectCard}>
              <Pressable
                style={styles.projectHeader}
                onPress={() => navigation.navigate('ProjectDetail', { projectId: project.id })}>
                <Text style={styles.projectTitle}>{project.title}</Text>
                <Text style={styles.projectSubtitle}>
                  {pending.length} à faire · {doneCount} terminée{doneCount !== 1 ? 's' : ''}
                </Text>
              </Pressable>
              {pending.length > 0 && (
                <>
                  <View style={styles.divider} />
                  <View style={styles.actionsList}>
                    {pending.map(action => (
                      <ActionRow
                        key={action.id}
                        action={action}
                        onPress={() => navigation.navigate('ActionDetail', { actionId: action.id })}
                      />
                    ))}
                  </View>
                </>
              )}
            </View>
          );
        })}
      </ScrollView>
      <QuickCapture onAdd={addProject} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  subtitle: {
    marginBottom: 10,
    fontSize: 13,
    color: '#6a7789',
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 10,
    gap: 10,
  },
  projectCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    overflow: 'hidden',
  },
  projectHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  projectTitle: {
    fontSize: 15,
    color: '#1a1d21',
    fontWeight: '600',
  },
  projectSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#8a96a8',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f3f7',
    marginHorizontal: 14,
  },
  actionsList: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionRowPressed: {
    opacity: 0.5,
  },
  actionTitle: {
    flex: 1,
    fontSize: 13,
    color: '#3d4a5c',
  },
  actionDue: {
    fontSize: 12,
    fontWeight: '500',
    flexShrink: 0,
  },
  capture: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  captureIcon: {
    fontSize: 18,
    color: '#1f5eff',
    fontWeight: '300',
    lineHeight: 20,
  },
  captureInput: {
    flex: 1,
    fontSize: 15,
    color: '#1a1d21',
    padding: 0,
  },
});
