"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncScheduler = exports.SyncScheduler = void 0;
const sync_service_1 = require("../../services/sync.service");

class SyncScheduler {
    upcomingSyncTimer = null;
    liveSyncTimer = null;
    isLiveSyncing = false;
    isUpcomingSyncing = false;

    startScheduler() {
        console.log('[Sync Scheduler] Starting background football sync scheduler (every 10s for live fixtures)...');
        
        // 1. Initial Sync Execution
        this.runUpcomingSync();
        this.runLiveSync();

        // 2. Schedule Upcoming Fixtures Sync every 30 minutes
        this.upcomingSyncTimer = setInterval(() => {
            this.runUpcomingSync();
        }, 30 * 60 * 1000);

        // 3. Schedule Live Fixtures & Events Sync every 10 seconds (as requested)
        this.liveSyncTimer = setInterval(() => {
            this.runLiveSync();
        }, 10 * 1000);
    }

    stopScheduler() {
        if (this.upcomingSyncTimer) clearInterval(this.upcomingSyncTimer);
        if (this.liveSyncTimer) clearInterval(this.liveSyncTimer);
        console.log('[Sync Scheduler] Background football sync scheduler stopped.');
    }

    async runUpcomingSync() {
        if (this.isUpcomingSyncing) return;
        this.isUpcomingSyncing = true;
        try {
            console.log('[Sync Scheduler] Running upcoming competitions and fixtures sync...');
            await sync_service_1.FootballSyncService.syncCompetitions();
            const count = await sync_service_1.FootballSyncService.syncFixtures();
            console.log(`[Sync Scheduler] Upcoming fixtures synced: ${count} fixtures processed.`);
        }
        catch (err) {
            console.error('[Sync Scheduler Error - Upcoming Sync]', err.message || err);
        }
        finally {
            this.isUpcomingSyncing = false;
        }
    }

    async runLiveSync() {
        if (this.isLiveSyncing) return;
        this.isLiveSyncing = true;
        try {
            const count = await sync_service_1.FootballSyncService.syncLiveFixtures();
            if (count > 0) {
                console.log(`[Sync Scheduler] [10s Tick] Live fixtures & events updated: ${count} active match(es).`);
            }
        }
        catch (err) {
            console.error('[Sync Scheduler Error - Live Sync]', err.message || err);
        }
        finally {
            this.isLiveSyncing = false;
        }
    }
}

exports.SyncScheduler = SyncScheduler;
exports.syncScheduler = new SyncScheduler();
