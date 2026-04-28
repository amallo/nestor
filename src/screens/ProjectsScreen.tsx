import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function ProjectsScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Projets</Text>
      <Text style={styles.subtitle}>
        Cet écran affichera bientôt les actions regroupées par projet.
      </Text>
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
    marginTop: 8,
    fontSize: 15,
    color: '#5f6b7a',
    lineHeight: 22,
  },
});
