import { RouteProp } from '@react-navigation/native';
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { InboxStackParamList } from '../navigation/RootTabs';
import { useProjectSelectionViewModel } from './useProjectSelectionViewModel';

type ProjectPickerRouteProp = RouteProp<InboxStackParamList, 'ProjectPicker'>;

type ProjectPickerScreenProps = {
  route: ProjectPickerRouteProp;
};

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

export function ProjectPickerScreen({ route }: ProjectPickerScreenProps) {
  const { actionId } = route.params;
  const { projects, currentProjectId, selectProject, createAndSelect, detachProject } = useProjectSelectionViewModel(actionId);

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {projects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Aucun projet — créez-en un ci-dessous</Text>
          </View>
        ) : (
          <View style={styles.listCard}>
            {projects.map((project, index) => (
              <View key={project.id}>
                {index > 0 && <View style={styles.separator} />}
                <Pressable
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                  onPress={() => project.id === currentProjectId ? detachProject() : selectProject(project.id)}>
                  <Text style={[styles.rowTitle, project.id === currentProjectId && styles.rowTitleSelected]}>
                    {project.title}
                  </Text>
                  {project.id === currentProjectId && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <QuickCapture onAdd={createAndSelect} />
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
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 10,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9aa5b5',
    fontStyle: 'italic',
  },
  listCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    overflow: 'hidden',
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f3f7',
    marginLeft: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowPressed: {
    backgroundColor: '#f8fafc',
  },
  rowTitle: {
    fontSize: 15,
    color: '#1a1d21',
    fontWeight: '500',
    flex: 1,
  },
  rowTitleSelected: {
    color: '#1f5eff',
    fontWeight: '600',
  },
  checkmark: {
    color: '#1f5eff',
    fontSize: 16,
    fontWeight: '700',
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
