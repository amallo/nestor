import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useProjectsViewModel } from './useProjectsViewModel';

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

export function ProjectsScreen() {
  const { projects, addProject } = useProjectsViewModel();

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        {projects.length} projet{projects.length !== 1 ? 's' : ''}
      </Text>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {projects.map(project => (
          <View key={project.id} style={styles.projectCard}>
            <View style={styles.projectHeader}>
              <Text style={styles.projectTitle}>{project.title}</Text>
              <Text style={styles.projectSubtitle}>0 à faire · 0 terminées</Text>
            </View>
          </View>
        ))}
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
