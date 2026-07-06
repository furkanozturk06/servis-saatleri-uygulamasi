// Centralised UI strings (Turkish) and the app's colour/theme tokens. Keeping
// these in one place makes the interface text easy to review and the styling
// consistent across components.

export const TEXTS = {
    title: "Servis Ring",
    subtitle: "Hafta sonu servis saatleri",
    version: "Ring bilgileri en son 26.06.2026 tarihinde güncellenmiştir.",

    from: "Nereden",
    to: "Nereye",
    fromPlaceholder: "Kalkış durağını seçin",
    toPlaceholder: "Varış durağını seçin",

    swap: "Durakları değiştir",
    searchPlaceholder: "Durak ara...",
    selectStopTitle: "Durak seçin",
    close: "Kapat",

    upcomingTitle: "Sıradaki seferler",
    departsIn: "sonra",           // "12 dk sonra"
    now: "Şimdi",
    minShort: "dk",
    ring: "Ring",

    // Empty / info / error states
    pickBothTitle: "Kalkış ve varış seçin",
    pickBothBody: "Sıradaki servis saatlerini görmek için yukarıdan bir kalkış ve varış durağı seçin.",
    sameStopTitle: "Aynı durağı seçtiniz",
    sameStopBody: "Kalkış ve varış durağı farklı olmalı.",
    noRouteTitle: "Bu iki durak arası servis yok",
    noRouteBody: "Seçtiğiniz duraklar aynı ring hattında birbirine bağlı değil. Farklı bir kalkış veya varış deneyin.",
    noneTitle: "Bugün için sefer kalmadı",
    noneBody: "Seçtiğiniz güzergahta bugünkü son servis çoktan kalktı. Yarın tekrar deneyin.",
    noSearchResults: "Aramanızla eşleşen durak yok.",
};

// Colour + spacing tokens. A calm blue primary with light neutral surfaces.
export const THEME = {
    colors: {
        primary: "#0B63CE",
        primaryDark: "#083F86",
        primarySoft: "#E7F0FC",
        ring1: "#0B63CE",       // blue  -> Ring 1
        ring2: "#0F9D6B",       // green -> Ring 2
        ring1Soft: "#E7F0FC",
        ring2Soft: "#E3F6EE",
        bg: "#F4F6FA",
        surface: "#FFFFFF",
        border: "#E2E6ED",
        text: "#1A2230",
        textMuted: "#66707F",
        textFaint: "#95A0B0",
        danger: "#C0392B",
        warnSoft: "#FDF3E7",
        warn: "#B26A00",
        accentSoon: "#0F9D6B",  // "departing soon" highlight
    },
    radius: {
        sm: 8,
        md: 12,
        lg: 16,
        pill: 999,
    },
    space: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
    },
};
