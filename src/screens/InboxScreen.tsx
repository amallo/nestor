import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { inboxActions, type InboxAction } from '../data/inboxActions';
import { InboxStackParamList } from '../navigation/RootTabs';

type InboxNavigation = NativeStackNavigationProp<InboxStackParamList, 'InboxList'>;

type InboxItemProps = {
  item: InboxAction;
  isDone: boolean;
  onToggleDone: (id: string) => void;
  onOpenDetail: (id: string) => void;
};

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

function InboxItem({ item, isDone, onToggleDone, onOpenDetail }: InboxItemProps) {
  const formattedDueDate = formatDueDate(item.dueDate);
  const dueState = getDueState(item.dueDate);
  const checkboxStateStyle = !isDone ? getCheckboxStateStyle(dueState) : undefined;

  return (
    <Pressable onPress={() => onOpenDetail(item.id)} style={styles.itemCard}>
      <View style={styles.itemRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isDone }}
          hitSlop={8}
          onPress={event => {
            event.stopPropagation();
            onToggleDone(item.id);
          }}>
          <View
            style={[
              styles.checkbox,
              checkboxStateStyle,
              isDone ? styles.checkboxDone : undefined,
            ]}>
            {isDone ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
        </Pressable>
        <Text style={[styles.itemTitle, isDone ? styles.itemTitleDone : undefined]}>
          {item.title}
        </Text>
      </View>
      <View style={styles.metaRow}>
        {formattedDueDate ? (
          <Text style={[styles.metaText, styles.metaTextDueDate]}>
            Echéance: {formattedDueDate}
          </Text>
        ) : null}
        {item.tags.map(tag => (
          <Text key={tag} style={styles.metaText}>
            #{tag}
          </Text>
        ))}
      </View>
    </Pressable>
  );
}

export function InboxScreen() {
  const navigation = useNavigation<InboxNavigation>();
  const [doneActionIds, setDoneActionIds] = useState<string[]>([]);

  const doneCount = doneActionIds.length;
  const pendingCount = inboxActions.length - doneCount;

  const doneSet = useMemo(() => new Set(doneActionIds), [doneActionIds]);

  const toggleDone = (id: string) => {
    setDoneActionIds(previousIds =>
      previousIds.includes(id)
        ? previousIds.filter(actionId => actionId !== id)
        : [...previousIds, id],
    );
  };

  const openDetail = (id: string) => {
    navigation.navigate('InboxDetail', { actionId: id });
  };

  const renderItem = ({ item }: ListRenderItemInfo<InboxAction>) => {
    return (
      <InboxItem
        item={item}
        isDone={doneSet.has(item.id)}
        onToggleDone={toggleDone}
        onOpenDetail={openDetail}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Boîte de réception</Text>
      <Text style={styles.subtitle}>
        {pendingCount} à faire · {doneCount} terminées
      </Text>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={inboxActions}
        keyExtractor={item => item.id}
        renderItem={renderItem}
      />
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1d21',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 16,
    fontSize: 14,
    color: '#5f6b7a',
  },
  listContent: {
    paddingBottom: 24,
    gap: 10,
  },
  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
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
    fontSize: 13,
    fontWeight: '700',
  },
  itemTitle: {
    fontSize: 16,
    color: '#1f2730',
    fontWeight: '600',
    flexShrink: 1,
  },
  itemTitleDone: {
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
