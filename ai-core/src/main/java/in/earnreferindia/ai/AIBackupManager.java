package in.earnreferindia.ai;

import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import java.util.zip.*;

/** Creates portable source backups while excluding credentials and runtime state. */
public final class AIBackupManager {
    private static final Set<String> EXCLUDED_NAMES = Set.of(
        ".env", ".env.local", ".env.production", "telegram-hub-state.json",
        "local.properties", "keystore.properties"
    );

    public Path createBackup(Path projectRoot, Path backupDirectory) throws Exception {
        Path root = projectRoot.toRealPath();
        Files.createDirectories(backupDirectory);
        String stamp = Instant.now().toString().replace(':', '-');
        Path archive = backupDirectory.resolve("earnreferindia-source-" + stamp + ".zip");
        Map<String, String> checksums = new TreeMap<>();

        try (ZipOutputStream zip = new ZipOutputStream(Files.newOutputStream(archive))) {
            Files.walk(root).filter(Files::isRegularFile).forEach(file -> {
                try {
                    Path relative = root.relativize(file);
                    if (isExcluded(relative)) return;
                    byte[] bytes = Files.readAllBytes(file);
                    String name = relative.toString().replace(File.separatorChar, '/');
                    checksums.put(name, sha256(bytes));
                    zip.putNextEntry(new ZipEntry(name));
                    zip.write(bytes);
                    zip.closeEntry();
                } catch (IOException error) {
                    throw new UncheckedIOException(error);
                }
            });
            StringBuilder manifest = new StringBuilder("EarnReferIndia Backup Manifest\n");
            manifest.append("createdAt=").append(Instant.now()).append('\n');
            for (Map.Entry<String, String> entry : checksums.entrySet()) {
                manifest.append(entry.getValue()).append("  ").append(entry.getKey()).append('\n');
            }
            zip.putNextEntry(new ZipEntry("BACKUP-MANIFEST.sha256"));
            zip.write(manifest.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));
            zip.closeEntry();
        }
        return archive;
    }

    private boolean isExcluded(Path relative) {
        for (Path part : relative) {
            String name = part.toString();
            if (EXCLUDED_NAMES.contains(name) || name.endsWith(".jks") || name.endsWith(".keystore")
                    || name.equals("node_modules") || name.equals("build") || name.equals(".git")) return true;
        }
        return false;
    }

    private String sha256(byte[] bytes) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(bytes);
            StringBuilder value = new StringBuilder();
            for (byte item : digest) value.append(String.format("%02x", item));
            return value.toString();
        } catch (Exception error) {
            throw new IllegalStateException("SHA-256 is unavailable", error);
        }
    }
}
