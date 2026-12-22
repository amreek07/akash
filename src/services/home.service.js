const { Home } = require('../model');
const ApiError = require('../utils/ApiError');
const { isValidObjectId } = require('mongoose');

const defaultStats = [
    { value: '5000+', label: 'Students Trained' },
    { value: '100+', label: 'Courses Offered' },
    { value: '4.9', label: 'Google Rating' },
    { value: '15+', label: 'Expert Faculty' },
];

const defaultHome = {
    logo: '',
    heroImage: '',
    badgeText: 'Admissions Open 2026-27',
    heading: "Punjab's Trusted Institute for Computer & University Education",
    headingHighlight: 'Computer & University',
    description:
        '5000+ students, 100+ courses, expert faculty & 100% placement assistance. Build your career with certified computer courses & UGC-recognised university degrees.',
    recognition: 'Govt. Recognised',
    rating: '4.9 Google Rating',
    scholarship: 'Scholarship Available',
    stats: defaultStats,
};

function parseStats(raw) {
    let items = raw;
    if (typeof raw === 'string') {
        try {
            items = JSON.parse(raw);
        } catch {
            return null;
        }
    }
    if (!Array.isArray(items)) return null;
    return items.map((item) => {
        const next = {
            value: String(item.value || '').trim(),
            label: String(item.label || '').trim(),
        };
        if (item.id && isValidObjectId(item.id)) next._id = item.id;
        if (item._id && isValidObjectId(item._id)) next._id = item._id;
        return next;
    });
}

const getHome = async () => {
    let home = await Home.findOne().sort({ createdAt: 1 });
    if (!home) {
        home = await Home.create(defaultHome);
        return home;
    }
    let dirty = false;
    if (!home.recognition) {
        home.recognition = defaultHome.recognition;
        dirty = true;
    }
    if (!home.rating) {
        home.rating = defaultHome.rating;
        dirty = true;
    }
    if (!home.scholarship) {
        home.scholarship = defaultHome.scholarship;
        dirty = true;
    }
    if (!Array.isArray(home.stats) || home.stats.length === 0) {
        home.stats = defaultStats;
        dirty = true;
    }
    if (dirty) await home.save();
    return home;
};

const updateHome = async (payload) => {
    const home = await getHome();
    home.badgeText = String(payload.badgeText || '').trim();
    home.heading = String(payload.heading || '').trim();
    home.headingHighlight = String(payload.headingHighlight || '').trim();
    home.description = String(payload.description || '').trim();
    home.recognition = String(payload.recognition || '').trim();
    home.rating = String(payload.rating || '').trim();
    home.scholarship = String(payload.scholarship || '').trim();
    if (payload.stats !== undefined) {
        const stats = parseStats(payload.stats);
        if (!stats || !stats.length || stats.some((stat) => !stat.value || !stat.label)) {
            throw new ApiError(400, 'Stats must include a value and label for each item');
        }
        home.stats = stats;
    }
    if (payload.logo !== undefined) {
        home.logo = String(payload.logo || '').trim();
    }
    if (payload.heroImage !== undefined) {
        home.heroImage = String(payload.heroImage || '').trim();
    }
    await home.save();
    return home;
};

module.exports = {
    getHome,
    updateHome,
};
