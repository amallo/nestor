import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type InboxAction } from '../data/inboxActions';
import { useActions } from '../data/ActionsContext';

type DueState = 'none' | 'far' | 'soon' | 'overdue';

function getDueState(dueDate?: string): DueState {
  if (!dueDate) return 'none';
  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) return 'none';
  const diffMs = parsedDate.getTime() - Date.now();
  if (diffMs < 0) return 'overdue';
  if (diffMs <= 3 * 60 * 60 * 1000) return 'soon';
  return 'far';
}

function formatDueDate(dueDate?: string) {
  if (!dueDate) return null;
  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) return dueDate;
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(parsedDate);
}

const DUE_COLORS: Record<DueState, string> = {
  none: '#a2aebe',
  far: '#1d9a55',
  soon: '#f18f01',
  overdue: '#d92d20',
};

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
  const accentColor = isDone ? '#1f5eff' : DUE_COLORS[dueState];
  const dueText = formatDueDate(action.dueDate);

  return (
    <View style={styles.actionRow}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isDone }}
        hitSlop={10}
        onPress={() => onToggleDone(action.id)}>
        <View style={[styles.circle, { borderColor: accentColor }, isDone && styles.circleDone]}>
          {isDone && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </Pressable>

      <View style={styles.actionCenter}>
        <Text
          style={[styles.actionTitle, isDone && styles.actionTitleDone]}
          numberOfLines={1}>
          {action.title}
        </Text>
        {action.tags.length > 0 && (
          <Text style={styles.actionTags} numberOfLines={1}>
            {action.tags.map(t => `#${t}`).join('  ')}
          </Text>
        )}
      </View>

      {dueText && (
        <Text style={[styles.dueText, { color: isDone ? '#b0bac9' : accentColor }]}>
          {dueText}
        </Text>
      )}
    </View>
  );
}

export function ProjectsScreen() {
  const { actions, doneIds, toggleDone } = useActions();
  const [collapsedProjects, setCollapsedProjects] = useState<string[]>([]);

  const actionsByProject = useMemo(() => {
    const grouped = new Map<string, InboxAction[]>();
    actions.forEach(action => {
      if (!action.project) return;
      const existing = grouped.get(action.project) ?? [];
      grouped.set(action.project, [...existing, action]);
    });
    return Array.from(grouped.entries()).map(([name, acts]) => ({ name, actions: acts }));
  }, [actions]);

  const collapsedSet = useMemo(() => new Set(collapsedProjects), [collapsedProjects]);

  const toggleProject = (projectName: string) => {
    setCollapsedProjects(prev =>
      prev.includes(projectName)
        ? prev.filter(n => n !== projectName)
        : [...prev, projectName],
    );
  };

  const totalProjectActions = actionsByProject.reduce(
    (count, project) => count + project.actions.length,
    0,
  );
  const totalDone = actionsByProject
    .flatMap(p => p.actions)
    .filter(a => doneIds.has(a.id)).length;

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        {totalProjectActions - totalDone} à faire · {totalDone} terminées
      </Text>
      <ScrollView contentContainerStyle={styles.content}>
        {actionsByProject.map(project => {
          const isCollapsed = collapsedSet.has(project.name);
          const projectDoneCount = project.actions.filter(a => doneIds.has(a.id)).length;

          return (
            <View key={project.name} style={styles.projectCard}>
              <Pressable
                onPress={() => toggleProject(project.name)}
                style={({ pressed }) => [
                  styles.projectHeader,
                  pressed && styles.projectHeaderPressed,
                ]}>
                <View style={styles.projectHeaderLeft}>
                  <Text style={styles.projectTitle}>{project.name}</Text>
                  <Text style={styles.projectSubtitle}>
                    {project.actions.length - projectDoneCount} à faire · {projectDoneCount} terminées
                  </Text>
                </View>
                <Text style={styles.chevron}>{isCollapsed ? '›' : '⌄'}</Text>
              </Pressable>

              {!isCollapsed && (
                <View>
                  {project.actions.map((action, index) => (
                    <View key={action.id}>
                      {index > 0 && <View style={styles.separator} />}
                      <ProjectActionRow
                        action={action}
                        isDone={doneIds.has(action.id)}
                        onToggleDone={toggleDone}
                      />
                    </View>
                  ))}
                </View>
              )}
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
    paddingTop: 12,
  },
  subtitle: {
    marginBottom: 10,
    fontSize: 13,
    color: '#6a7789',
    fontWeight: '500',
  },
  content: {
    paddingBottom: 24,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  projectHeaderPressed: {
    backgroundColor: '#f8fafc',
  },
  projectHeaderLeft: {
    flex: 1,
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
  chevron: {
    fontSize: 18,
    color: '#8a96a8',
    marginLeft: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f3f7',
    marginLeft: 52,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  circleDone: {
    backgroundColor: '#1f5eff',
    borderColor: '#1f5eff',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  actionCenter: {
    flex: 1,
    gap: 3,
  },
  actionTitle: {
    fontSize: 14,
    color: '#1a1d21',
    fontWeight: '500',
  },
  actionTitleDone: {
    color: '#9aa5b5',
    textDecorationLine: 'line-through',
  },
  actionTags: {
    fontSize: 12,
    color: '#8a96a8',
  },
  dueText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
