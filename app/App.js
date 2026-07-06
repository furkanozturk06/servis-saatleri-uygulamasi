import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { TEXTS, THEME } from './constants';
import { StopPicker, NO_SELECTION } from './components/StopPicker';
import { DepartureList } from './components/DepartureList';
import { StateScreen } from './components/StateScreen';
import { getUpcomingDepartures, DEFAULT_LIMIT } from './data_retriever';

export default function App() {
    const [from, setFrom] = useState(NO_SELECTION);
    const [to, setTo] = useState(NO_SELECTION);

    // Live clock: recompute countdowns every 30s so "sonra" labels stay honest
    // without a hard per-second re-render.
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 30 * 1000);
        return () => clearInterval(id);
    }, []);

    // Derive the result state from the current selection + clock.
    const result = useMemo(() => {
        if (from == null || to == null) {
            return { kind: 'pick-both' };
        }
        if (from === to) {
            return { kind: 'same-stop' };
        }
        const { valid, departures } = getUpcomingDepartures(from, to, now);
        if (!valid) {
            return { kind: 'no-route' };
        }
        if (departures.length === 0) {
            return { kind: 'none-left' };
        }
        return { kind: 'ok', departures: departures.slice(0, DEFAULT_LIMIT) };
    }, [from, to, now]);

    function swap() {
        setFrom(to);
        setTo(from);
    }

    const clock = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar style="light" />
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.title}>{TEXTS.title}</Text>
                            <Text style={styles.subtitle}>{TEXTS.subtitle}</Text>
                        </View>
                        <View style={styles.clockPill}>
                            <Text style={styles.clockText}>{clock}</Text>
                        </View>
                    </View>
                </View>

                {/* Selection card */}
                <View style={styles.pickerCard}>
                    <StopPicker
                        label={TEXTS.from}
                        placeholder={TEXTS.fromPlaceholder}
                        value={from}
                        onChange={setFrom}
                        accent={THEME.colors.primary}
                    />

                    <View style={styles.swapRow}>
                        <View style={styles.swapLine} />
                        <Pressable
                            onPress={swap}
                            accessibilityRole="button"
                            accessibilityLabel={TEXTS.swap}
                            style={({ pressed }) => [styles.swapBtn, pressed && styles.swapBtnPressed]}
                            hitSlop={8}
                        >
                            <Text style={styles.swapIcon}>⇅</Text>
                        </Pressable>
                        <View style={styles.swapLine} />
                    </View>

                    <StopPicker
                        label={TEXTS.to}
                        placeholder={TEXTS.toPlaceholder}
                        value={to}
                        onChange={setTo}
                        accent={THEME.colors.ring2}
                    />
                </View>

                {/* Results / state area */}
                <View style={styles.results}>
                    {result.kind === 'ok' && <DepartureList departures={result.departures} />}

                    {result.kind === 'pick-both' && (
                        <StateScreen icon="🚌" title={TEXTS.pickBothTitle} body={TEXTS.pickBothBody} />
                    )}
                    {result.kind === 'same-stop' && (
                        <StateScreen icon="🔁" title={TEXTS.sameStopTitle} body={TEXTS.sameStopBody} tone="warn" />
                    )}
                    {result.kind === 'no-route' && (
                        <StateScreen icon="🚫" title={TEXTS.noRouteTitle} body={TEXTS.noRouteBody} tone="warn" />
                    )}
                    {result.kind === 'none-left' && (
                        <StateScreen icon="🌙" title={TEXTS.noneTitle} body={TEXTS.noneBody} tone="warn" />
                    )}
                </View>

                <Text style={styles.version}>{TEXTS.version}</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: THEME.colors.bg,
    },
    scroll: {
        padding: THEME.space.lg,
        paddingBottom: THEME.space.xl,
    },
    header: {
        backgroundColor: THEME.colors.primary,
        borderRadius: THEME.radius.lg,
        paddingHorizontal: THEME.space.xl,
        paddingVertical: THEME.space.xl,
        marginBottom: THEME.space.lg,
        // subtle depth
        shadowColor: THEME.colors.primaryDark,
        shadowOpacity: 0.25,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 4,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.85)',
        marginTop: 2,
    },
    clockPill: {
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderRadius: THEME.radius.pill,
        paddingHorizontal: 14,
        paddingVertical: 6,
    },
    clockText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    pickerCard: {
        backgroundColor: THEME.colors.surface,
        borderRadius: THEME.radius.lg,
        padding: THEME.space.lg,
        borderWidth: 1,
        borderColor: THEME.colors.border,
    },
    swapRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: THEME.space.sm,
    },
    swapLine: {
        flex: 1,
        height: 1,
        backgroundColor: THEME.colors.border,
    },
    swapBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: THEME.colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: THEME.space.md,
    },
    swapBtnPressed: {
        backgroundColor: '#D3E4FA',
    },
    swapIcon: {
        fontSize: 20,
        color: THEME.colors.primary,
        fontWeight: '700',
    },
    results: {
        marginTop: THEME.space.md,
        minHeight: 220,
    },
    version: {
        fontSize: 11,
        color: THEME.colors.textFaint,
        textAlign: 'center',
        marginTop: THEME.space.xl,
        paddingHorizontal: THEME.space.lg,
    },
});
