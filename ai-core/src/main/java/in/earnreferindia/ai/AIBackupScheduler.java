package in.earnreferindia.ai;

import java.nio.file.Path;
import java.time.Duration;
import java.util.concurrent.*;

/** Optional recurring source backup runner; the host service controls its lifecycle. */
public final class AIBackupScheduler implements AutoCloseable {
    private final AIBackupManager backupManager;
    private final ScheduledExecutorService scheduler;

    public AIBackupScheduler(AIBackupManager backupManager) {
        if (backupManager == null) throw new IllegalArgumentException("backupManager is required");
        this.backupManager = backupManager;
        this.scheduler = Executors.newSingleThreadScheduledExecutor(runnable -> {
            Thread thread = new Thread(runnable, "earnrefer-source-backup");
            thread.setDaemon(true);
            return thread;
        });
    }

    public ScheduledFuture<?> start(Path projectRoot, Path backupDirectory, Duration interval) {
        if (interval == null || interval.compareTo(Duration.ofMinutes(15)) < 0) {
            throw new IllegalArgumentException("Backup interval must be at least 15 minutes");
        }
        return scheduler.scheduleWithFixedDelay(() -> {
            try {
                backupManager.createBackup(projectRoot, backupDirectory);
            } catch (Exception error) {
                System.err.println("EarnReferIndia source backup failed: " + error.getClass().getSimpleName());
            }
        }, 0, interval.toMillis(), TimeUnit.MILLISECONDS);
    }

    @Override public void close() {
        scheduler.shutdown();
        try {
            if (!scheduler.awaitTermination(10, TimeUnit.SECONDS)) scheduler.shutdownNow();
        } catch (InterruptedException interrupted) {
            scheduler.shutdownNow();
            Thread.currentThread().interrupt();
        }
    }
}
