const cron = require('node-cron');
const { cleanupFiles } = require('./cleanup');

// State memory (In production, this should be in a database)
let scheduleState = {
    active: false,
    startDate: null,
    uploadTime: null,
    dayCount: 0,
    totalDays: 7,
    images: [], // { day: 1, uploadPath: '', generatedPath: '', status: 'Scheduled/Generated/Posted/Completed' }
    cronJob: null
};

const getScheduleStatus = () => {
    const { cronJob, ...safeState } = scheduleState;
    return safeState;
};

const initSchedule = (startDate, uploadTime, processedImages) => {
    // Reset state
    if (scheduleState.cronJob) {
        scheduleState.cronJob.stop();
    }

    scheduleState = {
        active: true,
        startDate: new Date(startDate),
        uploadTime: uploadTime, // HH:MM
        dayCount: 0,
        totalDays: 7,
        images: processedImages,
        cronJob: null
    };

    const [hours, minutes] = uploadTime.split(':');

    // Set up cron expression: Minute Hour * * *
    const cronExpression = `${minutes} ${hours} * * *`;

    console.log(`[Scheduler] Initializing auto-poster. First post on ${startDate} at ${uploadTime}`);
    console.log(`[Scheduler] Cron expression: ${cronExpression}`);

    scheduleState.cronJob = cron.schedule(cronExpression, () => {
        executeDailyTask();
    });
};

const executeDailyTask = () => {
    if (!scheduleState.active) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const scheduleStart = new Date(scheduleState.startDate);
    scheduleStart.setHours(0, 0, 0, 0);

    // If today is before the start date, do nothing.
    if (today < scheduleStart) {
        console.log(`[Scheduler] Waiting for start date: ${scheduleStart.toDateString()}`);
        return;
    }

    // Determine current day relative to start date
    const diffTime = Math.abs(today - scheduleStart);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    scheduleState.dayCount = diffDays + 1;

    if (scheduleState.dayCount > scheduleState.totalDays) {
        // 7 days are over. End of schedule.
        completeSchedule();
        return;
    }

    const currentImage = scheduleState.images.find(img => img.day === scheduleState.dayCount);

    if (currentImage) {
        console.log(`[Scheduler] Executing Day ${scheduleState.dayCount} -> Posting Image ${scheduleState.dayCount} (${currentImage.generatedPath})`);

        // Update status
        currentImage.status = 'Posted';

        // Here you would add real API calls to Instagram/FB/Twitter
        // e.g: await postToSocialMedia(currentImage.generatedPath, 'Auto posted via Agentic Ads');

    } else {
        console.log(`[Scheduler] Error: Missing image for Day ${scheduleState.dayCount}`);
    }

    if (scheduleState.dayCount === scheduleState.totalDays) {
        // This was the last day. Schedule cleanup for tomorrow or do it now.
        setTimeout(() => {
            completeSchedule();
        }, 10000); // Complete 10 seconds after the final post for demo purposes
    }
};

const completeSchedule = () => {
    console.log('[Scheduler] 7-Day sequence completed.');
    scheduleState.active = false;
    if (scheduleState.cronJob) scheduleState.cronJob.stop();

    // Mark all completed
    scheduleState.images.forEach(img => {
        if (img.status === 'Posted') img.status = 'Completed';
    });

    // Automatically delete all generated & uploaded images
    cleanupFiles();
};

module.exports = {
    getScheduleStatus,
    initSchedule
};
