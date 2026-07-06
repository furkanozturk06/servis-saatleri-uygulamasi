const hs_ring1 = require('./data/hs_ring1.json');
const hs_ring2 = require('./data/hs_ring2.json');

// Full stop orders including the "_2" return leg. A stop can appear twice in a
// ring (e.g. '210' outbound and '210_2' on the return leg); the correct
// schedule column is the occurrence of the origin that lets the rider still
// reach the destination further along the route.
const ring1_order = ['1100', '1030', '1050', '960', '950', '810', 'B4', 'B5', '170', '210', '610', '280', 'G1', '210_2',
    '170_2', 'B5_2', 'B4_2', '810_2', '950_2', '960_2', '1050_2', '1030_2', '1100_2'];
const ring2_order = ['G1', '210', '170', 'B5', '40', '320', '710', '960', '1050', '961', '910', '202', '850', '200',
    '410', '420', '170_2',  '210_2', 'G1_2'];

// How many upcoming departures to surface by default.
export const DEFAULT_LIMIT = 5;

// Find the schedule column for currentLoc within a single ring's stop order.
// Returns "" when currentLoc is not part of this ring OR when the ring does not
// let the rider travel from currentLoc to goalLoc (i.e. goalLoc never appears
// after the chosen occurrence of currentLoc). This second check is what makes a
// route "valid" on a given ring and prevents returning departures for a ring
// that does not actually connect the two stops.
function findColumn(order, currentLoc, goalLoc) {
    if (!order.includes(currentLoc)) {
        return "";
    }
    let column_name = "";
    let reachesGoal = false;
    for (let i = 0; i < order.length; i++) {
        const base = order[i].split('_')[0];
        // Once we have picked an origin column, the first later stop matching
        // the goal confirms the route is valid and fixes the origin column.
        if (column_name !== "" && base === goalLoc) {
            reachesGoal = true;
            break;
        }
        if (base === currentLoc) {
            column_name = order[i];
        }
    }
    // If goalLoc equals currentLoc, or the goal never appears after the origin,
    // the ring does not serve this trip.
    if (!reachesGoal) {
        return "";
    }
    return column_name;
}

// Parse "HH:MM:SS" (or "HH:MM") into minutes since midnight.
function toMinutes(timeStr) {
    const [hr, mn] = timeStr.split(':');
    return Number(hr) * 60 + Number(mn);
}

// Collect every departure on one ring for the given origin/goal that has not
// yet left relative to nowMinutes. Returns an array of
// { ring, time: "HH:MM", minutesUntil }.
function departuresForRing(ring, order, schedule, currentLoc, goalLoc, nowMinutes) {
    const column_name = findColumn(order, currentLoc, goalLoc);
    if (column_name === "") {
        return [];
    }
    const times = schedule[column_name];
    if (!times) {
        return [];
    }
    const out = [];
    for (const idx in times) {
        const raw = times[idx];              // "HH:MM:SS"
        const mins = toMinutes(raw);
        if (mins > nowMinutes) {
            const [hr, mn] = raw.split(':');
            out.push({
                ring,
                time: `${hr}:${mn}`,
                minutesUntil: mins - nowMinutes,
            });
        }
    }
    return out;
}

// Structured API: returns every upcoming departure from currentLoc to goalLoc,
// considering BOTH rings, merged and sorted by time. Each entry carries which
// ring it belongs to and how many minutes remain. `now` can be injected for
// testing; it defaults to the current wall-clock time.
//
// Returns { valid, departures } where `valid` is false only when neither ring
// connects the two stops at all (bad/unsupported pair). An empty `departures`
// with valid === true means the route exists but no buses remain today.
export function getUpcomingDepartures(currentLoc, goalLoc, now = new Date()) {
    if (!currentLoc || !goalLoc || currentLoc === goalLoc) {
        return { valid: false, departures: [] };
    }
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const r1 = departuresForRing(1, ring1_order, hs_ring1, currentLoc, goalLoc, nowMinutes);
    const r2 = departuresForRing(2, ring2_order, hs_ring2, currentLoc, goalLoc, nowMinutes);

    // A route is valid if at least one ring connects the stops, regardless of
    // whether any departures remain today. We re-check connectivity ignoring
    // the time filter so an end-of-day "no buses left" state is distinguished
    // from an unsupported pair.
    const routeExists =
        findColumn(ring1_order, currentLoc, goalLoc) !== "" ||
        findColumn(ring2_order, currentLoc, goalLoc) !== "";

    if (!routeExists) {
        return { valid: false, departures: [] };
    }

    const departures = [...r1, ...r2].sort((a, b) => a.minutesUntil - b.minutesUntil);
    return { valid: true, departures };
}

// Backwards-compatible helper kept for any external callers / tests. Returns
// [found, times[]] where times are the next DEFAULT_LIMIT "HH:MM" strings.
export function getNextTime(currentLoc, goalLoc) {
    const { valid, departures } = getUpcomingDepartures(currentLoc, goalLoc);
    if (!valid || departures.length === 0) {
        return [false, []];
    }
    return [true, departures.slice(0, DEFAULT_LIMIT).map((d) => d.time)];
}
