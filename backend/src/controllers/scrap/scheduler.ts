import { CronJob } from 'cron';
import { updateAllLeetCodeProfiles } from './autoUpdate';
import { Request, Response } from 'express';

// Create a cron job that runs every 24 hours at midnight
const updateProfilesJob = new CronJob('0 0 * * *', async () => {
  try {
    // Create dummy request and response objects
    const req = {} as Request;
    const res = {
      status: (code: number) => ({
        json: (data: any) => {
          console.log(`[Scheduled Update] Status: ${code}`, data);
        },
      }),
    } as Response;

    // Call the update function
    await updateAllLeetCodeProfiles(req, res);
    console.log('[Scheduled Update] Daily profile update completed');
  } catch (error) {
    console.error('[Scheduled Update] Error:', error);
  }
});

// Start the cron job
updateProfilesJob.start();

// Export the job instance for potential manual control
export default updateProfilesJob;
