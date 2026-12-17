package com.earnreferindia.bdg;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/** Java control wrapper. Node.js performs public-result polling and Telegram delivery. */
public final class BdgEngine {
    private BdgEngine() {}

    public static void main(String[] args) throws IOException, InterruptedException {
        String node = System.getenv().getOrDefault("BDG_NODE_BIN", "node");
        String script = System.getenv().getOrDefault("BDG_ENGINE_SCRIPT", "src/index.mjs");
        List<String> command = new ArrayList<>();
        command.add(node);
        command.add(script);
        Process process = new ProcessBuilder(command)
                .inheritIO()
                .directory(new java.io.File(System.getenv().getOrDefault("BDG_ENGINE_DIR", ".")))
                .start();
        Runtime.getRuntime().addShutdownHook(new Thread(process::destroy));
        int exit = process.waitFor();
        if (exit != 0) {
            throw new IllegalStateException("BDG Node engine exited with code " + exit);
        }
    }
}
