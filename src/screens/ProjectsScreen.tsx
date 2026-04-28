import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { inboxActions, type InboxAction } from '../data/inboxActions';

type DueState = 'none' | 'far' | 'soon' | 'overdue';

function getDueState(dueDate?: string): DueState {
  if (!dueDate) {
    return 'none';
  }

  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return 'none';
  }

  const diffMs = parsedDate.getTime() - Date.now();
  const threeHoursMs = 3 * 60 * 60 * 1000;
  const twentyFourHoursMs = 24 * 60 * 60 * 1000;

  if (diffMs < 0) {
    return 'overdue';
  }

  if (diffMs <= threeHoursMs) {
    return 'soon';
  }

  if (diffMs <= twentyFourHoursMs) {
    return 'far';
  }

  return 'far';
}

function formatDueDate(dueDate?: string) {
  if (!dueDate) {
    return null;
  }

  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return dueDate;
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
  }).format(parsedDate);
}

function getCheckboxStateStyle(dueState: DueState) {
  if (dueState === 'far') {
    return styles.checkboxFar;
  }

  if (dueState === 'soon') {
    return styles.checkboxSoon;
  }

  if (dueState === 'overdue') {
    return styles.checkboxOverdue;
  }

  return undefined;
}

function ProjectActionRow({
  action,
  isDone,
  onToggleDone,
}: {
  action: InboxAction;
  isDone: boolean;
  onToggleDone: (id: string) => void;
}) {
  const dueState = getDueState(action.dueDate);
  const dueText = formatDueDate(action.dueDate);

  return (
    <View style={styles.actionCard}>
      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isDone }}
          hitSlop={8}
          onPress={() => onToggleDone(action.id)}>
          <View
            style={[
              styles.checkbox,
              !isDone ? getCheckboxStateStyle(dueState) : undefined,
              isDone ? styles.checkboxDone : undefined,
            ]}>
            {isDone ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
        </Pressable>
        <Text style={[styles.actionTitle, isDone ? styles.actionTitleDone : undefined]}>
          {action.title}
        </Text>
      </View>
      <View style={styles.metaRow}>
        {dueText ? (
          <Text style={[styles.metaText, styles.metaTextDueDate]}>Echéance: {dueText}</Text>
        ) : null}
        {action.tags.map(tag => (
          <Text key={`${action.id}-${tag}`} style={styles.metaText}>
            #{tag}
          </Text>
        ))}
      </View>
    </View>
  );
}

export function ProjectsScreen() {
  const [doneActionIds, setDoneActionIds] = useState<string[]>([]);
  const [collapsedProjects, setCollapsedProjects] = useState<string[]>([]);

  const actionsByProject = useMemo(() => {
    const grouped = new Map<string, InboxAction[]>();

    inboxActions.forEach(action => {
      if (!action.project) {
        return;
      }

      const existing = grouped.get(action.project) ?? [];
      grouped.set(action.project, [...existing, action]);
    });

    return Array.from(grouped.entries()).map(([name, actions]) => ({
      name,
      actions,
    }));
  }, []);

  const doneSet = useMemo(() => new Set(doneActionIds), [doneActionIds]);
  const collapsedSet = useMemo(() => new Set(collapsedProjects), [collapsedProjects]);

  const toggleDone = (id: string) => {
    setDoneActionIds(previousIds =>
      previousIds.includes(id)
        ? previousIds.filter(actionId => actionId !== id)
        : [...previousIds, id],
    );
  };

  const toggleProject = (projectName: string) => {
    setCollapsedProjects(previous =>
      previous.includes(projectName)
        ? previous.filter(name => name !== projectName)
        : [...previous, projectName],
    );
  };

  const totalProjectActions = actionsByProject.reduce(
    (count, project) => count + project.actions.length,
    0,
  );
  const totalDone = doneActionIds.filter(id =>
    actionsByProject.some(project => project.actions.some(action => action.id === id)),
  ).length;

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        {totalProjectActions - totalDone} à faire · {totalDone} terminées
      </Text>
      <ScrollView contentContainerStyle={styles.content}>
        {actionsByProject.map(project => {
          const isCollapsed = collapsedSet.has(project.name);
          const projectDoneCount = project.actions.filter(action =>
            doneSet.has(action.id),
          ).length;

          return (
            <View key={project.name} style={styles.projectBlock}>
              <Pressable
                onPress={() => toggleProject(project.name)}
                style={styles.projectHeader}>
                <View>
                  <Text style={styles.projectTitle}>{project.name}</Text>
                  <Text style={styles.projectSubtitle}>
                    {project.actions.length - projectDoneCount} à faire ·{' '}
                    {projectDoneCount} terminées
                  </Text>
                </View>
                <Text style={styles.chevron}>{isCollapsed ? '▸' : '▾'}</Text>
              </Pressable>

              {!isCollapsed ? (
                <View style={styles.projectActions}>
                  {project.actions.map(action => (
                    <ProjectActionRow
                      key={action.id}
                      action={action}
                      isDone={doneSet.has(action.id)}
                      onToggleDone={toggleDone}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  subtitle: {
    marginBottom: 12,
    fontSize: 14,
    color: '#5f6b7a',
  },
  content: {
    paddingBottom: 24,
    gap: 10,
  },
  projectBlock: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    overflow: 'hidden',
  },
  projectHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fbfcfe',
  },
  projectTitle: {
    fontSize: 17,
    color: '#1f2730',
    fontWeight: '700',
  },
  projectSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#738095',
  },
  chevron: {
    fontSize: 20,
    color: '#617087',
    marginLeft: 12,
  },
  projectActions: {
    padding: 10,
    gap: 8,
  },
  actionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e6eaf0',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: '#a2aebe',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  checkboxDone: {
    borderColor: '#1f5eff',
    backgroundColor: '#1f5eff',
  },
  checkboxFar: {
    borderColor: '#1d9a55',
  },
  checkboxSoon: {
    borderColor: '#f18f01',
  },
  checkboxOverdue: {
    borderColor: '#d92d20',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  actionTitle: {
    fontSize: 15,
    color: '#1f2730',
    fontWeight: '600',
    flexShrink: 1,
  },
  actionTitleDone: {
    color: '#7f8a9a',
    textDecorationLine: 'line-through',
  },
  metaRow: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#687588',
    backgroundColor: '#eef2f7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  metaTextDueDate: {
    color: '#1f5eff',
    backgroundColor: '#e9f0ff',
  },
});
