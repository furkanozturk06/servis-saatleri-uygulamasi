import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants';

// A centred illustrative state card used for the empty / info / error screens
// (no selection yet, same stop chosen, no route between stops, no buses left).
//
// props: icon (emoji), title, body, tone ('info' | 'warn')
export function StateScreen({ icon, title, body, tone = 'info' }) {
    const warn = tone === 'warn';
    return (
        <View style={styles.wrap}>
            <View style={[styles.iconCircle, warn ? styles.iconCircleWarn : styles.iconCircleInfo]}>
                <Text style={styles.icon}>{icon}</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.body}>{body}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        alignItems: 'center',
        paddingVertical: THEME.space.xl,
        paddingHorizontal: THEME.space.lg,
    },
    iconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: THEME.space.lg,
    },
    iconCircleInfo: {
        backgroundColor: THEME.colors.primarySoft,
    },
    iconCircleWarn: {
        backgroundColor: THEME.colors.warnSoft,
    },
    icon: {
        fontSize: 32,
    },
    title: {
        fontSize: 18,
        fontWeight: '800',
        color: THEME.colors.text,
        textAlign: 'center',
        marginBottom: THEME.space.sm,
    },
    body: {
        fontSize: 15,
        lineHeight: 22,
        color: THEME.colors.textMuted,
        textAlign: 'center',
        maxWidth: 320,
    },
});
