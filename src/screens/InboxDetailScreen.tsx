import { RouteProp } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { inboxActions } from '../data/inboxActions';
import { InboxStackParamList } from '../navigation/RootTabs';

type InboxDetailScreenRouteProp = RouteProp<InboxStackParamList, 'InboxDetail'>;

type InboxDetailScreenProps = {
  route: InboxDetailScreenRouteProp;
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
    return 'Aucune date d échéance';
  }

  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return dueDate;
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate);
}

export function InboxDetailScreen({ route }: InboxDetailScreenProps) {
  const action = inboxActions.find(item => item.id === route.params.actionId);
  const dueState = getDueState(action?.dueDate);

  if (!action) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Action introuvable</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.titleRow}>
        <View
          style={[
            styles.dueIndicator,
            dueState === 'far' ? styles.dueIndicatorFar : undefined,
            dueState === 'soon' ? styles.dueIndicatorSoon : undefined,
            dueState === 'overdue' ? styles.dueIndicatorOverdue : undefined,
          ]}
        />
        <Text style={styles.title}>{action.title}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Projet</Text>
        <Text style={styles.value}>{action.project ?? 'Aucun projet'}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Date d échéance</Text>
        <Text style={[styles.value, styles.dueValue]}>{formatDueDate(action.dueDate)}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Tags</Text>
        <View style={styles.tagsRow}>
          {action.tags.length === 0 ? (
            <Text style={styles.value}>Aucun tag</Text>
          ) : (
            action.tags.map(tag => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))
          )}
        </View>
      </View>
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
    fontSize: 26,
    fontWeight: '700',
    color: '#1a1d21',
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  block: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    padding: 14,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#6a7789',
    marginBottom: 6,
    fontWeight: '600',
  },
  value: {
    fontSize: 16,
    color: '#1f2730',
  },
  dueIndicator: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#9aa5b5',
  },
  dueIndicatorFar: {
    backgroundColor: '#1d9a55',
  },
  dueIndicatorSoon: {
    backgroundColor: '#f18f01',
  },
  dueIndicatorOverdue: {
    backgroundColor: '#d92d20',
  },
  dueValue: {
    color: '#1f5eff',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    backgroundColor: '#eef2f7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    color: '#4a5b71',
    fontSize: 13,
    fontWeight: '500',
  },
});
