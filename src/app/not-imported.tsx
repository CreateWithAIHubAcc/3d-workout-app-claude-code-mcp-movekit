import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { font, radius, space, useColors } from '@/theme';

/** Shown when movekit/catalog.json hasn't been imported (developer-facing). */
export default function NotImported() {
  const c = useColors();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[font.title, { color: c.text }]}>Library not imported</Text>
        <Text style={[font.body, { color: c.textMuted }]}>
          RepRoom reads every exercise from the MoveKit import, and none was found. From the project folder, run:
        </Text>
        <View style={[styles.code, { backgroundColor: c.surfaceAlt }]}>
          <Text style={[styles.codeText, { color: c.text }]}>npm run import</Text>
        </View>
        <Text style={[font.body, { color: c.textMuted }]}>
          With no key it brings in MoveKit&apos;s free 12-exercise sample. Put MOVEKIT_API_KEY in .env.local to import your
          full licensed library instead. Then restart the app with npm start.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.xl, gap: space.lg },
  code: { borderRadius: radius.md, padding: space.lg },
  codeText: { fontFamily: 'monospace', fontSize: 16, fontWeight: '600' },
});
