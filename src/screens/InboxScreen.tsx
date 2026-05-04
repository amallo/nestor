import React, { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { type InboxAction } from '../data/inboxActions';
import { InboxStackParamList } from '../navigation/RootTabs';
import { useActions } from '../data/ActionsContext';

type InboxNavigation = NativeStackNavigationProp<InboxStackParamList, 'InboxList'>;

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

type ItemProps = {
  item: InboxAction;
  isDone: boolean;
  onToggleDone: (id: string) => void;
  onOpenDetail: (id: string) => void;
};

function InboxItem({ item, isDone, onToggleDone, onOpenDetail }: ItemProps) {
  const dueState = getDueState(item.dueDate);
  const accentColor = isDone ? '#1f5eff' : DUE_COLORS[dueState];
  const formattedDueDate = formatDueDate(item.dueDate);

  return (
    <Pressable
      onPress={() => onOpenDetail(item.id)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isDone }}
        hitSlop={10}
        onPress={e => {
          e.stopPropagation();
          onToggleDone(item.id);
        }}>
        <View style={[styles.circle, { borderColor: accentColor }, isDone && styles.circleDone]}>
          {isDone && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </Pressable>

      <View style={styles.rowCenter}>
        <Text style={[styles.rowTitle, isDone && styles.rowTitleDone]} numberOfLines={1}>
          {item.title}
        </Text>
        {item.tags.length > 0 && (
          <Text style={styles.rowTags} numberOfLines={1}>
            {item.tags.map(t => `#${t}`).join('  ')}
          </Text>
        )}
      </View>

      {formattedDueDate && (
        <Text style={[styles.dueText, { color: isDone ? '#b0bac9' : accentColor }]}>
          {formattedDueDate}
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
        placeholder="Nouvelle action…"
        placeholderTextColor="#9aa5b5"
        returnKeyType="done"
        onSubmitEditing={submit}
        blurOnSubmit={false}
      />
    </Pressable>
  );
}

export function InboxScreen() {
  const navigation = useNavigation<InboxNavigation>();
  const { actions, doneIds, toggleDone, addAction } = useActions();

  const doneCount = actions.filter(a => doneIds.has(a.id)).length;
  const pendingCount = actions.length - doneCount;

  const openDetail = (id: string) => navigation.navigate('InboxDetail', { actionId: id });

  const renderItem = ({ item }: ListRenderItemInfo<InboxAction>) => (
    <InboxItem
      item={item}
      isDone={doneIds.has(item.id)}
      onToggleDone={toggleDone}
      onOpenDetail={openDetail}
    />
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        {pendingCount} à faire · {doneCount} terminées
      </Text>
      <View style={styles.listCard}>
        <FlatList
          data={actions}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          bounces
        />
      </View>
      <QuickCapture onAdd={addAction} />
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
  listCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e6eaf0',
    overflow: 'hidden',
    marginBottom: 10,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f3f7',
    marginLeft: 52,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  rowPressed: {
    backgroundColor: '#f8fafc',
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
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
    fontSize: 12,
    fontWeight: '700',
  },
  rowCenter: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 15,
    color: '#1a1d21',
    fontWeight: '500',
  },
  rowTitleDone: {
    color: '#9aa5b5',
    textDecorationLine: 'line-through',
  },
  rowTags: {
    fontSize: 12,
    color: '#8a96a8',
  },
  dueText: {
    fontSize: 12,
    fontWeight: '600',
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
