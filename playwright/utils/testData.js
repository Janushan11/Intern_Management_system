function uniqueSuffix() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function uniqueTitle(prefix) {
    return `${prefix} ${uniqueSuffix()}`;
}

function buildCoverLetter() {
    return `Playwright generated application note ${uniqueSuffix()}. I am excited to contribute and learn in this internship.`;
}

function buildFeedbackText() {
    return `Playwright feedback ${uniqueSuffix()}: the platform feels clear and structured for internship workflows.`;
}

function buildDiaryText() {
    return `Completed automation validation tasks and documented results ${uniqueSuffix()}.`;
}

function buildLeaveReason() {
    return `Personal leave request created by Playwright ${uniqueSuffix()}.`;
}

function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}

module.exports = {
    uniqueSuffix,
    uniqueTitle,
    buildCoverLetter,
    buildFeedbackText,
    buildDiaryText,
    buildLeaveReason,
    todayIsoDate,
};
