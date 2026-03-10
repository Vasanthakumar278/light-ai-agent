const fs = require('fs');
const path = require('path');

const cleanupFiles = () => {
    console.log('[Cleanup] Starting 7-day automated cleanup...');

    const directories = [
        path.join(__dirname, 'uploads'),
        path.join(__dirname, 'generated')
    ];

    directories.forEach(dir => {
        if (fs.existsSync(dir)) {
            fs.readdir(dir, (err, files) => {
                if (err) {
                    console.error(`[Cleanup Error] Could not read directory: ${dir}`, err);
                    return;
                }

                files.forEach(file => {
                    const filePath = path.join(dir, file);
                    fs.unlink(filePath, unlinkErr => {
                        if (unlinkErr) {
                            console.error(`[Cleanup Error] Failed to delete file: ${filePath}`, unlinkErr);
                        } else {
                            console.log(`[Cleanup] Deleted: ${filePath}`);
                        }
                    });
                });
            });
        }
    });
    console.log('[Cleanup] Completed. All uploads and generated posters have been removed.');
};

module.exports = {
    cleanupFiles
};
