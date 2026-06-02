import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { type Action } from '../core/models/Action';
import { type ProjectsStackParamList } from '../navigation/RootTabs';
import { useProjectDetailViewModel } from './useProjectDetailViewModel';

type ProjectDetailNav = NativeStackNavigationProp<ProjectsStackParamList, 'ProjectDetail'>;
type ProjectDetailRoute = RouteProp<ProjectsStackParamList, 'ProjectDetail'>;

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
  item: Action;
  onComplete: (id: string) => void;
  onOpenDetail: (id: string) => void;
};

function ActionItem({ item, onComplete, onOpenDetail }: ItemProps) {
  const dueState = getDueState(item.dueDate);
  const accentColor = DUE_COLORS[dueState];
  const formattedDueDate = formatDueDate(item.dueDate);

  return (
    <Pressable
      onPress={() => onOpenDetail(item.id)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <Pressable
        accessibilityRole="checkbox"
        hitSlop={10}
        onPress={e => {
          e.stopPropagation();
          onComplete(item.id);
        }}>
        <View style={[styles.circle, { borderColor: accentColor }]} />
      </Pressable>

      <View style={styles.rowCenter}>
        <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
        {item.tags.length > 0 && (
          <Text style={styles.rowTags} numberOfLines={1}>
            {item.tags.map(t => `#${t}`).join('  ')}
          </Text>
        )}
      </View>

      {formattedDueDate && (
        <Text style={[styles.dueText, { color: accentColor }]}>{formattedDueDate}</Text>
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

export function ProjectDetailScreen() {
  const navigation = useNavigation<ProjectDetailNav>();
  const route = useRoute<ProjectDetailRoute>();
  const { projectId } = route.params;
  const { project, actions, addAction, completeAction } = useProjectDetailViewModel(projectId);

  useEffect(() => {
    if (project) navigation.setOptions({ title: project.title });
  }, [navigation, project]);

  const openDetail = useCallback(
    (id: string) => navigation.navigate('ActionDetail', { actionId: id }),
    [navigation],
  );

  const renderItem = ({ item }: ListRenderItemInfo<Action>) => (
    <ActionItem item={item} onComplete={completeAction} onOpenDetail={openDetail} />
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        {actions.length} action{actions.length !== 1 ? 's' : ''}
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
    backgroundColor: '#ffffff',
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
