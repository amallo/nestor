import { RouteProp } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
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
  const [title, setTitle] = useState(action?.title ?? '');
  const [localDueDate, setLocalDueDate] = useState<string | undefined>(action?.dueDate);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const dueState = getDueState(localDueDate);
  const closePicker = () => setIsPickerVisible(false);
  const pickerValue = useMemo(() => {
    if (!localDueDate) {
      return new Date();
    }

    const parsedDate = new Date(localDueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return new Date();
    }

    return parsedDate;
  }, [localDueDate]);

  if (!action) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Action introuvable</Text>
      </View>
    );
  }

  return (
    <Pressable style={styles.screen} onPress={closePicker}>
      <Pressable style={styles.block} onPress={closePicker}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.dueIndicator,
              dueState === 'far' ? styles.dueIndicatorFar : undefined,
              dueState === 'soon' ? styles.dueIndicatorSoon : undefined,
              dueState === 'overdue' ? styles.dueIndicatorOverdue : undefined,
            ]}
          />
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Titre de l action"
            placeholderTextColor="#8b96a8"
            multiline
            style={styles.titleInput}
          />
        </View>
      </Pressable>

      <Pressable style={styles.block} onPress={closePicker}>
        <Text style={styles.label}>Projet</Text>
        <Text style={styles.value}>{action.project ?? 'Aucun projet'}</Text>
      </Pressable>

      <Pressable
        style={styles.block}
        onPress={event => {
          event.stopPropagation();
          setIsPickerVisible(previous => !previous);
        }}>
        <Text style={styles.label}>Date d échéance</Text>
        <Text style={[styles.value, styles.dueValue, styles.dueDatePressable]}>
          {formatDueDate(localDueDate)}
        </Text>
        {isPickerVisible ? (
          <View style={styles.inlinePickerContainer}>
            <DateTimePicker
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              value={pickerValue}
              onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
                if (event.type === 'dismissed') {
                  setIsPickerVisible(false);
                  return;
                }

                if (selectedDate) {
                  const nextDate = new Date(selectedDate);
                  nextDate.setHours(23, 59, 0, 0);
                  setLocalDueDate(nextDate.toISOString());
                }

                setIsPickerVisible(false);
              }}
            />
          </View>
        ) : null}
      </Pressable>

      <Pressable style={styles.block} onPress={closePicker}>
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
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1d21',
    flex: 1,
    paddingVertical: 0,
    minHeight: 36,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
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
  dueDatePressable: {
    alignSelf: 'flex-start',
  },
  inlinePickerContainer: {
    marginTop: 8,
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
