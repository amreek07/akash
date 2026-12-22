const { About } = require('../model');

const defaultAbout = {
    heroEyebrow: 'About us',
    heroTitle: 'Building Careers Since 2015',
    heroDescription:
        "Coding Hubs Institute is Punjab's trusted name in computer education & university programs. We combine practical training, industry-expert faculty & placement support to help students succeed.",
    storyImage: '',
    storyEyebrow: 'Our story',
    storyTitle: "From a Small Classroom to Punjab's Trusted Institute",
    storyBody:
        'Founded in 2015 with a vision to make quality computer education affordable, Coding Hubs has grown into a full-service career institute. Today we offer 100+ certificate & university courses to over 5000+ enrolled students.',
    missionTitle: 'Our Mission',
    missionText: 'Career-focused, practical education for every student.',
    valuesTitle: 'Our Values',
    valuesText: 'Honesty, quality teaching & student success first.',
};

const getAbout = async () => {
    let about = await About.findOne().sort({ createdAt: 1 });
    if (!about) {
        about = await About.create(defaultAbout);
    }
    return about;
};

const updateAbout = async (payload) => {
    const about = await getAbout();
    about.heroEyebrow = String(payload.heroEyebrow || '').trim();
    about.heroTitle = String(payload.heroTitle || '').trim();
    about.heroDescription = String(payload.heroDescription || '').trim();
    about.storyEyebrow = String(payload.storyEyebrow || '').trim();
    about.storyTitle = String(payload.storyTitle || '').trim();
    about.storyBody = String(payload.storyBody || '').trim();
    about.missionTitle = String(payload.missionTitle || '').trim();
    about.missionText = String(payload.missionText || '').trim();
    about.valuesTitle = String(payload.valuesTitle || '').trim();
    about.valuesText = String(payload.valuesText || '').trim();
    if (payload.storyImage !== undefined) {
        about.storyImage = String(payload.storyImage || '').trim();
    }
    await about.save();
    return about;
};

module.exports = {
    getAbout,
    updateAbout,
};
