import { RouteProp } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { InboxStackParamList } from '../navigation/RootTabs';
import { useActions } from '../data/ActionsContext';

type InboxDetailScreenRouteProp = RouteProp<InboxStackParamList, 'InboxDetail'>;

type InboxDetailScreenProps = {
  route: InboxDetailScreenRouteProp;
};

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
  if (!dueDate) return 'Aucune date';
  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) return dueDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(parsedDate);
}

const DUE_STATE_COLORS: Record<DueState, string> = {
  none: '#b0bac9',
  far: '#1d9a55',
  soon: '#f18f01',
  overdue: '#d92d20',
};

export function InboxDetailScreen({ route }: InboxDetailScreenProps) {
  const { actions, updateAction } = useActions();
  const action = actions.find(item => item.id === route.params.actionId);

  const [title, setTitle] = useState(action?.title ?? '');
  const [localDueDate, setLocalDueDate] = useState<string | undefined>(action?.dueDate);
  const [isPickerVisible, setIsPickerVisible] = useState(false);

  const dueState = getDueState(localDueDate);
  const dueColor = DUE_STATE_COLORS[dueState];

  const pickerValue = useMemo(() => {
    if (!localDueDate) return new Date();
    const parsed = new Date(localDueDate);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [localDueDate]);

  const saveTitle = () => {
    if (!action) return;
    const trimmed = title.trim();
    if (trimmed && trimmed !== action.title) {
      updateAction(action.id, { title: trimmed });
    }
  };

  const saveDueDate = (date?: string) => {
    if (!action) return;
    updateAction(action.id, { dueDate: date });
  };

  const closePicker = () => setIsPickerVisible(false);

  if (!action) {
    return (
      <View style={styles.screen}>
        <Text style={styles.notFound}>Action introuvable</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      onScrollBeginDrag={closePicker}>

      {/* Title */}
      <View style={styles.titleSection}>
        <View style={[styles.dueBar, { backgroundColor: dueColor }]} />
        <TextInput
          value={title}
          onChangeText={setTitle}
          onBlur={saveTitle}
          placeholder="Titre de l'action"
          placeholderTextColor="#8b96a8"
          multiline
          style={styles.titleInput}
        />
      </View>

      {/* Fields */}
      <View style={styles.section}>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Projet</Text>
          <Text style={styles.fieldValue}>{action.project ?? '—'}</Text>
        </View>

        <View style={styles.fieldDivider} />

        <Pressable
          style={styles.fieldRow}
          onPress={() => setIsPickerVisible(prev => !prev)}>
          <Text style={styles.fieldLabel}>Échéance</Text>
          <Text style={[styles.fieldValue, localDueDate && { color: dueColor }]}>
            {formatDueDate(localDueDate)}
          </Text>
        </Pressable>

        {isPickerVisible && (
          <DateTimePicker
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            value={pickerValue}
            onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
              if (event.type === 'dismissed') {
                closePicker();
                return;
              }
              if (selectedDate) {
                const next = new Date(selectedDate);
                next.setHours(23, 59, 0, 0);
                const iso = next.toISOString();
                setLocalDueDate(iso);
                saveDueDate(iso);
              }
              closePicker();
            }}
          />
        )}

        {action.tags.length > 0 && (
          <>
            <View style={styles.fieldDivider} />
            <View style={[styles.fieldRow, styles.fieldRowTags]}>
              <Text style={styles.fieldLabel}>Tags</Text>
              <View style={styles.tagsRow}>
                {action.tags.map(tag => (
                  <View key={tag} style={styles.tagPill}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  notFound: {
    padding: 20,
    fontSize: 16,
    color: '#6a7789',
  },
  titleSection: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    flexDirection: 'row',
    alignItems: 'flex-start',
    overflow: 'hidden',
    paddingRight: 14,
    paddingVertical: 14,
  },
  dueBar: {
    width: 4,
    alignSelf: 'stretch',
    marginRight: 14,
    borderRadius: 2,
    marginLeft: 4,
  },
  titleInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1d21',
    paddingVertical: 0,
    minHeight: 32,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    overflow: 'hidden',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  fieldRowTags: {
    alignItems: 'flex-start',
  },
  fieldDivider: {
    height: 1,
    backgroundColor: '#f0f3f7',
    marginLeft: 16,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#6a7789',
    fontWeight: '500',
    flexShrink: 0,
  },
  fieldValue: {
    fontSize: 15,
    color: '#1a1d21',
    fontWeight: '400',
    textAlign: 'right',
    flex: 1,
  },
  tagsRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'flex-end',
  },
  tagPill: {
    backgroundColor: '#eef2f7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    color: '#4a5b71',
    fontSize: 13,
    fontWeight: '500',
  },
});
