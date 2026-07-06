import { StyleSheet, Text, View } from 'react-native';
import { RingBadge } from './RingBadge';
import { TEXTS, THEME } from '../constants';

// Format a minutes-until value into a friendly Turkish countdown label.
function countdownLabel(minutesUntil) {
    if (minutesUntil <= 0) return TEXTS.now;
    if (minutesUntil < 60) return `${minutesUntil} ${TEXTS.minShort} ${TEXTS.departsIn}`;
    const h = Math.floor(minutesUntil / 60);
    const m = minutesUntil % 60;
    const hm = m === 0 ? `${h} sa` : `${h} sa ${m} ${TEXTS.minShort}`;
    return `${hm} ${TEXTS.departsIn}`;
}

// A single departure card: big time, ring badge, live-ish countdown.
// `soon` (< 10 min) gets a coloured accent bar and highlighted countdown.
function DepartureCard({ dep, highlight }) {
    const soon = dep.minutesUntil <= 10;
    return (
        <View style={[styles.card, highlight && styles.cardHighlight]}>
            <View
                style={[
                    styles.accentBar,
                    { backgroundColor: dep.ring === 1 ? THEME.colors.ring1 : THEME.colors.ring2 },
                ]}
            />
            <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                    <Text style={styles.time}>{dep.time}</Text>
                    <RingBadge ring={dep.ring} />
                </View>
                <Text style={[styles.countdown, soon && styles.countdownSoon]}>
                    {countdownLabel(dep.minutesUntil)}
                </Text>
            </View>
        </View>
    );
}

// Renders the "next N departures" list. The first (soonest) card is highlighted.
export function DepartureList({ departures }) {
    return (
        <View style={styles.wrap}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{TEXTS.upcomingTitle}</Text>
                <Text style={styles.headerCount}>{departures.length}</Text>
            </View>
            {departures.map((dep, i) => (
                <DepartureCard key={`${dep.ring}-${dep.time}`} dep={dep} highlight={i === 0} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        marginTop: THEME.space.lg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: THEME.space.md,
        paddingHorizontal: 2,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: THEME.colors.text,
        flex: 1,
    },
    headerCount: {
        fontSize: 13,
        fontWeight: '700',
        color: THEME.colors.textMuted,
        backgroundColor: THEME.colors.bg,
        borderRadius: THEME.radius.pill,
        minWidth: 24,
        textAlign: 'center',
        paddingHorizontal: 8,
        paddingVertical: 2,
        overflow: 'hidden',
    },
    card: {
        flexDirection: 'row',
        backgroundColor: THEME.colors.surface,
        borderRadius: THEME.radius.md,
        borderWidth: 1,
        borderColor: THEME.colors.border,
        marginBottom: THEME.space.sm,
        overflow: 'hidden',
    },
    cardHighlight: {
        borderColor: THEME.colors.primary,
        shadowColor: THEME.colors.primary,
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
    },
    accentBar: {
        width: 5,
    },
    cardBody: {
        flex: 1,
        paddingVertical: THEME.space.md,
        paddingHorizontal: THEME.space.lg,
    },
    cardTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    time: {
        fontSize: 26,
        fontWeight: '800',
        color: THEME.colors.text,
        letterSpacing: 0.5,
    },
    countdown: {
        fontSize: 14,
        color: THEME.colors.textMuted,
        marginTop: 2,
        fontWeight: '600',
    },
    countdownSoon: {
        color: THEME.colors.accentSoon,
        fontWeight: '700',
    },
});
