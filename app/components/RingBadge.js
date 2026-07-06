import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants';

// Small coloured pill showing which ring a stop / departure belongs to.
// ring: 1 or 2. size: 'sm' (default) or 'md'.
export function RingBadge({ ring, size = 'sm' }) {
    const isRing1 = Number(ring) === 1;
    const bg = isRing1 ? THEME.colors.ring1Soft : THEME.colors.ring2Soft;
    const fg = isRing1 ? THEME.colors.ring1 : THEME.colors.ring2;
    const md = size === 'md';
    return (
        <View style={[styles.badge, { backgroundColor: bg }, md && styles.badgeMd]}>
            <View style={[styles.dot, { backgroundColor: fg }]} />
            <Text style={[styles.text, { color: fg }, md && styles.textMd]}>Ring {ring}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: THEME.radius.pill,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    badgeMd: {
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 5,
    },
    text: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    textMd: {
        fontSize: 13,
    },
});
