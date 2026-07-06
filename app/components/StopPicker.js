import { useMemo, useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { STOPS, STOPS_BY_ID } from '../data/stops';
import { RingBadge } from './RingBadge';
import { TEXTS, THEME } from '../constants';

// Value used when nothing is selected yet.
export const NO_SELECTION = null;

// A tappable field that opens a searchable, ring-aware stop list in a modal.
// Every stop from BOTH rings is selectable here (Ring 2-only stops such as 40,
// 320, 710, 910, 200, 410, 420 included), each labelled with its ring badge(s).
//
// props:
//   label        -> field label ("Nereden" / "Nereye")
//   placeholder  -> text shown when nothing is selected
//   value        -> selected stop id, or NO_SELECTION
//   onChange     -> (stopId) => void
//   accent       -> accent colour for the field icon/border when selected
export function StopPicker({ label, placeholder, value, onChange, accent = THEME.colors.primary }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');

    const selected = value != null ? STOPS_BY_ID[value] : null;

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return STOPS;
        return STOPS.filter((s) => {
            const inLabel = s.label.toLowerCase().includes(q);
            const ringMatch =
                (q === 'ring 1' || q === 'ring1' || q === '1') ? s.rings.includes(1) :
                (q === 'ring 2' || q === 'ring2' || q === '2') ? s.rings.includes(2) :
                false;
            return inLabel || ringMatch;
        });
    }, [query]);

    function pick(stopId) {
        onChange(stopId);
        setOpen(false);
        setQuery('');
    }

    return (
        <>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${selected ? selected.label : placeholder}`}
                onPress={() => setOpen(true)}
                style={({ pressed }) => [
                    styles.field,
                    selected && { borderColor: accent },
                    pressed && styles.fieldPressed,
                ]}
            >
                <View style={styles.fieldInner}>
                    <Text style={styles.fieldLabel}>{label}</Text>
                    {selected ? (
                        <View style={styles.fieldValueRow}>
                            <Text style={styles.fieldValue} numberOfLines={1}>
                                {selected.label}
                            </Text>
                            <View style={styles.fieldBadges}>
                                {selected.rings.map((r) => (
                                    <RingBadge key={r} ring={r} />
                                ))}
                            </View>
                        </View>
                    ) : (
                        <Text style={styles.fieldPlaceholder} numberOfLines={1}>
                            {placeholder}
                        </Text>
                    )}
                </View>
                <Text style={[styles.chevron, { color: accent }]}>▾</Text>
            </Pressable>

            <Modal
                visible={open}
                animationType="slide"
                transparent
                onRequestClose={() => setOpen(false)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{TEXTS.selectStopTitle}</Text>
                            <Pressable
                                onPress={() => setOpen(false)}
                                accessibilityRole="button"
                                accessibilityLabel={TEXTS.close}
                                hitSlop={10}
                            >
                                <Text style={styles.modalClose}>✕</Text>
                            </Pressable>
                        </View>

                        <TextInput
                            style={styles.search}
                            placeholder={TEXTS.searchPlaceholder}
                            placeholderTextColor={THEME.colors.textFaint}
                            value={query}
                            onChangeText={setQuery}
                            autoCorrect={false}
                            autoCapitalize="none"
                        />

                        {filtered.length === 0 ? (
                            <View style={styles.emptySearch}>
                                <Text style={styles.emptySearchText}>{TEXTS.noSearchResults}</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={filtered}
                                keyExtractor={(item) => item.id}
                                keyboardShouldPersistTaps="handled"
                                initialNumToRender={16}
                                renderItem={({ item }) => {
                                    const isSel = item.id === value;
                                    return (
                                        <Pressable
                                            onPress={() => pick(item.id)}
                                            accessibilityRole="button"
                                            style={({ pressed }) => [
                                                styles.row,
                                                isSel && styles.rowSelected,
                                                pressed && styles.rowPressed,
                                            ]}
                                        >
                                            <Text style={[styles.rowLabel, isSel && styles.rowLabelSelected]}>
                                                {item.label}
                                            </Text>
                                            <View style={styles.rowBadges}>
                                                {item.rings.map((r) => (
                                                    <RingBadge key={r} ring={r} />
                                                ))}
                                            </View>
                                        </Pressable>
                                    );
                                }}
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    field: {
        backgroundColor: THEME.colors.surface,
        borderRadius: THEME.radius.md,
        borderWidth: 1.5,
        borderColor: THEME.colors.border,
        paddingHorizontal: THEME.space.lg,
        paddingVertical: THEME.space.md,
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldPressed: {
        backgroundColor: THEME.colors.primarySoft,
    },
    fieldInner: {
        flex: 1,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: THEME.colors.textMuted,
        marginBottom: 2,
    },
    fieldValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldValue: {
        fontSize: 18,
        fontWeight: '700',
        color: THEME.colors.text,
        marginRight: 8,
    },
    fieldBadges: {
        flexDirection: 'row',
        gap: 6,
    },
    fieldPlaceholder: {
        fontSize: 16,
        color: THEME.colors.textFaint,
    },
    chevron: {
        fontSize: 18,
        marginLeft: 8,
    },

    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(15,23,42,0.35)',
        justifyContent: 'flex-end',
    },
    modalSheet: {
        backgroundColor: THEME.colors.surface,
        borderTopLeftRadius: THEME.radius.lg,
        borderTopRightRadius: THEME.radius.lg,
        paddingHorizontal: THEME.space.lg,
        paddingTop: THEME.space.lg,
        paddingBottom: THEME.space.xl,
        maxHeight: '82%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: THEME.space.md,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: THEME.colors.text,
    },
    modalClose: {
        fontSize: 18,
        color: THEME.colors.textMuted,
        paddingHorizontal: 4,
    },
    search: {
        backgroundColor: THEME.colors.bg,
        borderRadius: THEME.radius.md,
        borderWidth: 1,
        borderColor: THEME.colors.border,
        paddingHorizontal: THEME.space.lg,
        paddingVertical: THEME.space.md,
        fontSize: 16,
        color: THEME.colors.text,
        marginBottom: THEME.space.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: THEME.space.md,
        borderRadius: THEME.radius.sm,
    },
    rowSelected: {
        backgroundColor: THEME.colors.primarySoft,
    },
    rowPressed: {
        backgroundColor: THEME.colors.bg,
    },
    rowLabel: {
        fontSize: 17,
        fontWeight: '600',
        color: THEME.colors.text,
    },
    rowLabelSelected: {
        color: THEME.colors.primaryDark,
    },
    rowBadges: {
        flexDirection: 'row',
        gap: 6,
    },
    emptySearch: {
        paddingVertical: THEME.space.xl,
        alignItems: 'center',
    },
    emptySearchText: {
        fontSize: 15,
        color: THEME.colors.textMuted,
    },
});
