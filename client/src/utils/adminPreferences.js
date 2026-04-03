export const DEFAULT_ADMIN_PREFERENCES = {
    theme: 'light',
    language: 'en',
    dashboardCards: [
        { id: 'summary', visible: true },
        { id: 'pendingApprovals', visible: true },
        { id: 'alerts', visible: true },
        { id: 'rejected', visible: true },
    ],
    dashboardOrder: ['summary', 'pendingApprovals', 'alerts', 'rejected'],
};

export const normalizeAdminPreferences = (preferences = {}) => {
    const safeCards = Array.isArray(preferences.dashboardCards) && preferences.dashboardCards.length > 0
        ? preferences.dashboardCards
        : DEFAULT_ADMIN_PREFERENCES.dashboardCards;

    const dashboardCards = safeCards
        .map((card) => ({
            id: String(card?.id || '').trim(),
            visible: card?.visible !== false,
        }))
        .filter((card) => card.id);

    const dashboardOrder = Array.isArray(preferences.dashboardOrder) && preferences.dashboardOrder.length > 0
        ? preferences.dashboardOrder.map((item) => String(item).trim()).filter(Boolean)
        : DEFAULT_ADMIN_PREFERENCES.dashboardOrder;

    const mergedOrder = [
        ...dashboardOrder,
        ...dashboardCards.map((card) => card.id),
        ...DEFAULT_ADMIN_PREFERENCES.dashboardOrder,
    ].filter((id, index, array) => id && array.indexOf(id) === index);

    return {
        theme: ['light', 'dark', 'system'].includes(preferences.theme) ? preferences.theme : DEFAULT_ADMIN_PREFERENCES.theme,
        language: ['en', 'ta', 'si'].includes(preferences.language) ? preferences.language : DEFAULT_ADMIN_PREFERENCES.language,
        dashboardCards: DEFAULT_ADMIN_PREFERENCES.dashboardCards.map((fallbackCard) => {
            const existing = dashboardCards.find((card) => card.id === fallbackCard.id);
            return existing || fallbackCard;
        }),
        dashboardOrder: mergedOrder,
    };
};
