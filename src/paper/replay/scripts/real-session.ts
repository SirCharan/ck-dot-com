import type { ReplayScript } from "../types";

/**
 * Source: a real Claude Code session on OpenWispr (the macOS dictation app),
 * project "whispr", recorded 2026-11-06. One unattended work item from a longer
 * release plan: add Sparkle auto-update. Condensed from about 45 turns; prompt
 * wording, tool names, file names, the error and the fix are the real ones.
 *
 * Redacted: home-directory and plan-file paths (now repo-relative), the update
 * signing public key and where the private key is stored, the name of the
 * outside author of the open-source reference app, a local job-temp path, the
 * commit hash, and the full feed URL. No tokens, emails, IPs or private URLs.
 */
export const realSession: ReplayScript = [
  {
    kind: "prompt",
    text: "Read GRIND.md. Do exactly ONE unchecked item: read the matching plan section, implement it, run its verify command, then tick the checkbox and append a one-line result under State. Commit and push.",
    duration: 2800,
  },
  { kind: "thinking", text: "Next unchecked item is 2: Sparkle auto-update. Plan says signed feed, menu entry, Settings toggle, and a headless probe to prove it.", duration: 1600 },
  { kind: "tool", label: "Bash", text: "cat GRIND.md && git status --short && git log --oneline -3 origin/master", duration: 800 },
  { kind: "output", text: "# GRIND: OpenWispr 0.20.0\nGoal: ship 0.20.0 (\"dictation you can trust\")\n- [x] 1. Paste ownership + per-app formatting\n- [ ] 2. Sparkle auto-update", duration: 1300 },
  { kind: "tool", label: "Bash", text: "cat Package.swift build_app.sh Resources/Info.plist", duration: 700 },
  { kind: "output", text: "Package.swift: one dependency so far (FluidAudio)\nbuild_app.sh: ad-hoc codesign step\nInfo.plist: no feed URL, no update key", duration: 1250 },
  {
    kind: "diff",
    label: "Package.swift",
    text: "  .package(url: \"https://github.com/FluidInference/FluidAudio\", from: \"0.12.4\"),\n+ .package(url: \"https://github.com/sparkle-project/Sparkle\", from: \"2.9.3\"),\n  ...\n  .product(name: \"FluidAudio\", package: \"FluidAudio\"),\n+ .product(name: \"Sparkle\", package: \"Sparkle\"),",
    duration: 1950,
  },
  { kind: "tool", label: "Bash", text: "swift package resolve", duration: 600 },
  { kind: "output", text: "Downloading binary artifact Sparkle-for-Swift-Package-Manager.zip\nResolved Sparkle 2.10.1", duration: 1050 },
  { kind: "thinking", text: "Updates need an EdDSA keypair. Generate it once; the public half goes in Info.plist, the private half stays out of git.", duration: 1400 },
  { kind: "tool", label: "Bash", text: "Sparkle/bin/generate_keys", duration: 600 },
  { kind: "output", text: "A key has been generated and saved in your keychain.", duration: 800 },
  {
    kind: "diff",
    label: "Sources/Whispr/Updater.swift",
    text: "+ @MainActor\n+ final class Updater {\n+     static let shared = Updater()\n+     private let controller = SPUStandardUpdaterController(startingUpdater: true, updaterDelegate: nil, userDriverDelegate: nil)\n+     func checkForUpdates() { controller.checkForUpdates(nil) }\n+ }",
    duration: 2300,
  },
  { kind: "thinking", text: "I want proof the feed works, not a hope. Add a headless --update-test probe and point it at a local appcast with a fake 0.20.1 build.", duration: 1600 },
  { kind: "tool", label: "Bash", text: "./build_app.sh && codesign --verify --deep --strict build/OpenWispr.app", duration: 900 },
  { kind: "output", text: "==> codesign (Whispr Dev)\nVERIFY_OK\nWrote 1 new update to appcast.xml", duration: 1250 },
  { kind: "tool", label: "Bash", text: "OpenWispr --update-test http://localhost:8765/appcast.xml", duration: 800 },
  {
    kind: "output",
    text: "error SUUpdater -retrieveFeedURL:error: must be called on the main thread\nrc=1",
    duration: 1300,
  },
  { kind: "thinking", text: "My delegate prints main=true, so the thread is fine. The probe never starts a run loop; dispatchMain() is not what Sparkle expects.", duration: 1750 },
  { kind: "tool", label: "Edit", text: "Sources/Whispr/Updater.swift", duration: 600 },
  {
    kind: "diff",
    label: "Sources/Whispr/Updater.swift",
    text: "- dispatchMain()\n+ NSApplication.shared.setActivationPolicy(.prohibited)\n+ NSApplication.shared.run()\n+ exit(1)",
    duration: 1950,
  },
  { kind: "tool", label: "Bash", text: "./build_app.sh && OpenWispr --update-test http://localhost:8765/appcast.xml", duration: 900 },
  { kind: "output", text: "==> done: build/OpenWispr.app\nfound 0.20.1\nrc=0", duration: 1300 },
  { kind: "tool", label: "Bash", text: "./build_app.sh && OpenWispr --selftest && (cd core && cargo test -q)", duration: 900 },
  { kind: "output", text: "selftest rc=0\ntest result: ok. 31 passed; 0 failed", duration: 1250 },
  {
    kind: "diff",
    label: "CHANGELOG.md",
    text: "+ ## 0.20.0 (unreleased)\n+ - Sparkle auto-update: \"Check for Updates…\" in the menu, an automatic-check toggle in Settings, signed update feed.",
    duration: 1750,
  },
  { kind: "tool", label: "Bash", text: "git add -A && git commit && git push origin master", duration: 800 },
  { kind: "output", text: "feat: Sparkle auto-update with signed local-feed spike\n   master -> master", duration: 1150 },
  {
    kind: "result",
    text: "Item 2 done and pushed. Gate green: signed build, selftest 0, cargo 31 passed. The update check found the fake 0.20.1 build. I did not run the install-and-relaunch step, only the check.",
    duration: 2650,
  },
];

export default realSession;
