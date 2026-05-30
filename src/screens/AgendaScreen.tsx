import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  SectionList,
  SectionListData,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { type InboxAction } from '../data/inboxActions';
import { useAgendaViewModel } from './useAgendaViewModel';

type DueState = 'none' | 'far' | 'soon' | 'overdue';

function getDueState(dueDate?: string): DueState {
  if (!dueDate) return 'none';
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) return 'none';
  const diff = parsed.getTime() - Date.now();
  if (diff < 0) return 'overdue';
  if (diff <= 3 * 60 * 60 * 1000) return 'soon';
  return 'far';
}

const DUE_COLORS: Record<DueState, string> = {
  none: '#a2aebe',
  far: '#1d9a55',
  soon: '#f18f01',
  overdue: '#d92d20',
};

function formatDayLabel(dateKey: string): string {
  const date = new Date(dateKey + 'T00:00:00');
  return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

function AgendaItem({
  action,
  isDone,
  onToggle,
}: {
  action: InboxAction;
  isDone: boolean;
  onToggle: (id: string) => void;
}) {
  const dueState = getDueState(action.dueDate);
  const accentColor = isDone ? '#1f5eff' : DUE_COLORS[dueState];

  return (
    <View style={styles.item}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isDone }}
        hitSlop={10}
        onPress={() => onToggle(action.id)}>
        <View style={[styles.circle, { borderColor: accentColor }, isDone && styles.circleDone]}>
          {isDone && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </Pressable>
      <View style={styles.itemCenter}>
        <Text style={[styles.itemTitle, isDone && styles.itemTitleDone]} numberOfLines={1}>
          {action.title}
        </Text>
        {action.tags.length > 0 && (
          <Text style={styles.itemTags} numberOfLines={1}>
            {action.tags.map(t => `#${t}`).join('  ')}
          </Text>
        )}
      </View>
    </View>
  );
}

type Section = SectionListData<InboxAction, { title: string; dateKey: string }>;

export function AgendaScreen() {
  const { plannedActions, doneIds, toggleDone } = useAgendaViewModel();

  const sections: Section[] = useMemo(() => {
    const grouped: Record<string, InboxAction[]> = {};

    plannedActions.forEach(action => {
      const key = action.dueDate!.slice(0, 10);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(action);
    });

    return Object.keys(grouped)
      .sort()
      .map(dateKey => ({
        title: formatDayLabel(dateKey),
        dateKey,
        data: grouped[dateKey],
      }));
  }, [plannedActions]);

  const renderItem = useCallback(
    ({ item }: { item: InboxAction }) => (
      <AgendaItem action={item} isDone={doneIds.has(item.id)} onToggle={toggleDone} />
    ),
    [doneIds, toggleDone],
  );

  if (sections.length === 0) {
    return (
      <View style={styles.emptyData}>
        <Text style={styles.emptyDataText}>Aucune action planifiée</Text>
      </View>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeaderText}>{section.title}</Text>
        </View>
      )}
      stickySectionHeadersEnabled
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  sectionHeader: {
    backgroundColor: '#f5f7fa',
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginTop: 12,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#728097',
    textTransform: 'capitalize',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#e6eaf0',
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
  itemCenter: {
    flex: 1,
    gap: 3,
  },
  itemTitle: {
    fontSize: 14,
    color: '#1a1d21',
    fontWeight: '500',
  },
  itemTitleDone: {
    color: '#9aa5b5',
    textDecorationLine: 'line-through',
  },
  itemTags: {
    fontSize: 12,
    color: '#8a96a8',
  },
  emptyData: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyDataText: {
    fontSize: 15,
    color: '#8a96a8',
  },
});
