// Stop metadata: the single source of truth for which stops exist and which
// ring(s) serve each one. Derived from the ring route orders defined in
// data_retriever.js. Stop codes (e.g. "1100", "B4", "G1") are the physical
// stop/gate codes used on the printed ring schedules; no invented building
// names are added here.

// Base route orders (first outbound leg, before the "_2" return leg).
export const RING1_STOPS = [
    '1100', '1030', '1050', '960', '950', '810', 'B4', 'B5', '170', '210', '610', '280', 'G1',
];

export const RING2_STOPS = [
    'G1', '210', '170', 'B5', '40', '320', '710', '960', '1050', '961', '910', '202', '850', '200', '410', '420',
];

const ring1Set = new Set(RING1_STOPS);
const ring2Set = new Set(RING2_STOPS);

// Union of every stop, keeping a stable, human-friendly order: Ring 1 order
// first, then Ring 2-only stops appended in their route order.
const orderedIds = [
    ...RING1_STOPS,
    ...RING2_STOPS.filter((s) => !ring1Set.has(s)),
];

// STOPS: array of { id, label, rings }
//   id     -> stop code used to look up schedule columns
//   label  -> what the user sees (currently identical to the code)
//   rings  -> array of ring numbers (1 and/or 2) that serve this stop
export const STOPS = orderedIds.map((id) => {
    const rings = [];
    if (ring1Set.has(id)) rings.push(1);
    if (ring2Set.has(id)) rings.push(2);
    return { id, label: id, rings };
});

// Quick lookup by id.
export const STOPS_BY_ID = STOPS.reduce((acc, s) => {
    acc[s.id] = s;
    return acc;
}, {});

// Convenience helper: the ring badge list for a stop id (empty if unknown).
export function ringsForStop(id) {
    const s = STOPS_BY_ID[id];
    return s ? s.rings : [];
}
