# NOTICE — provenance

verre is MIT-licensed. Ideas came from these MIT/Apache-2.0 projects; no component code was copied.
Source: research report falak-work/state/snipt-allinone-20261130/research/REPOS-BATISSEUR-UI-20261130.md §3.

| Rung | Tool | Use for | Cost / note |
|---|---|---|---|
| 0 | aapt2 dump badging / manifest (Android SDK build-tools, already in /mnt/MD/AI-tools/android-sdk) | permissions, components, SDK levels | seconds, no extra install |
| 1 | apktool (Apache-2.0, Java) | decode manifest + resources to near-original XML, read smali | needs a JRE; decode only, do not rebuild or re-sign target apps |
| 2 | a dex decompiler to Java (jadx is the usual choice [I]; not among the repos reviewed, install needs owner approval) | read logic of Kotlin/Java classes | moderate RAM |
| 3 | Ghidra (Apache-2.0) or kuna (Apache-2.0, single Rust binary) | native libraries (.so) only | Ghidra is heavy; its README asks for JDK 25 while the local JDK is 21.0.13 [F], so Ghidra is blocked until the owner approves a JDK. Kuna needs no JVM. |
| 4 | REA (MIT, npm, MCP) | orchestration over rungs 1-3 plus evidence records | see section 4; setup edits agent config, so owner gate |
| 5 | dynamic: adb logcat, dumpsys, emulator | runtime behaviour of intents, notifications | after static rungs, emulator only |

## 4. Tool notes
- apktool: `apktool d app.apk -o out/ --no-src` when only manifest/resources matter (skips smali, faster). Never `apktool b` a target.
- REA: CLI works without MCP (`rea --help`). `rea setup` registers an MCP server and installs skills in the agent
  config: treat as a config change (backup, owner approval). Analysis runs locally. Its DISCLAIMER excludes DRM/auth bypass.
- kuna: `kuna decompile ./lib.so main`; `kuna install-skill --print` to read its skill without installing.

## 5. Workflow
1. Question in one sentence ("how does app X surface OTP codes from notifications?"). State legal basis.
2. Rung 0: list permissions, services, receivers, intent filters. Record in SPEC.md.
3. Rung 1-2 only for the class names found in step 2. Read narrowly (grep for the component, not the whole app).
4. Write SPEC.md: Observed (with evidence path), Inferred (label it), Unknown, Our design, Test plan on device.
5. Delete the decoded tree when done unless the owner wants it kept; keep SPEC.md.
6. Implementation follows ANDROID-BUILD-CHECKLIST.md. Review compares the implementation against SPEC.md, not against the target's code.
~~~~

### 2.2 docs/ANDROID-BUILD-CHECKLIST.md (full proposed text)
~~~~markdown
# Android app build checklist (batisseur reference for android-phone)

Use after `batisseur route` selects android-phone. Each line is a gate with a check. Package id is `<pkg>`.
adb lives at /mnt/MD/AI-tools/android-sdk/platform-tools/adb (not on PATH): `ADB=/mnt/MD/AI-tools/android-sdk/platform-tools/adb`.
Items marked [U] are from Android docs knowledge and must be re-verified against current docs when implemented.

## 1. Device ready (before any on-device test)
- `$ADB devices -l`: exactly one device, state "device" (not unauthorized/offline). Several: always pass `-s <serial>`.
- Stay awake while plugged in (so long tests do not lock): `$ADB shell svc power stayon true` (USB/AC/wireless),
  or `$ADB shell settings put global stay_on_while_plugged_in 3` (3 = AC+USB). Restore at the end: `settings put global stay_on_while_plugged_in 0` [U].
- Confirm awake and unlocked: `$ADB shell dumpsys power | grep -E 'mWakefulness|Display Power'`; wake with `input keyevent KEYCODE_WAKEUP`.
  A secure lock screen still blocks UI tests: owner unlocks or uses a test profile.
- Install: `$ADB install -r app-debug.apk`; launch: `$ADB shell monkey -p <pkg> -c android.intent.category.LAUNCHER 1`.
- Always record: device model, Android version (`getprop ro.build.version.release`), targetSdk, app versionName.

## 2. Permissions (minimal-permissions verifier)
- List requested: `$ADB shell dumpsys package <pkg> | grep -A40 'requested permissions'`. Every one needs a one-line reason in the repo.
- SMS: READ_SMS, SEND_SMS, RECEIVE_SMS, RECEIVE_MMS, RECEIVE_WAP_PUSH are runtime/restricted; Play only allows them for the default SMS
  handler or narrow exceptions [U]. Offline app: no INTERNET, `android:allowBackup="false"`, no READ_CONTACTS unless a feature needs it.
- Request in context (when the user taps the feature), handle denial and "don't ask again" with a settings deep link.

## 3. Default-SMS role (only if Snipt-style apps replace the system SMS app)
- Request with RoleManager ROLE_SMS (`android.app.role.SMS`), not the old Telephony intent [U].
- Manifest must declare (all four, or the role is not offered) [U]: receiver SMS_DELIVER with permission BROADCAST_SMS; receiver
  WAP_PUSH_DELIVER with BROADCAST_WAP_PUSH; activity for ACTION_SENDTO (sms:, smsto:, mms:, mmsto:); service for
  ACTION_RESPOND_VIA_MESSAGE with SEND_RESPOND_VIA_MESSAGE.
- As default app we must write sent/received messages to the Telephony provider ourselves.
- Check: `$ADB shell cmd role get-role-holders android.app.role.SMS` shows <pkg>; send and receive a test SMS between two test SIMs.
- Roll back plan: owner can pick the old app again in Settings; document it in INSTALL notes.

## 4. NotificationListenerService
- Service with `android.permission.BIND_NOTIFICATION_LISTENER_SERVICE` and the listener intent-filter. The user grants "Notification access"
  in Settings; no runtime dialog exists. Show an explanation screen first, then deep link `Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS`.
- Check enabled: `$ADB shell settings get secure enabled_notification_listeners` contains <pkg>/<service>.
- Treat notification text as private: never log it, never send it off-device, redact in crash reports.
- Battery: no polling, no foreground service for it; the system binds the listener.

## 5. RemoteInput (reply from notification)
- Build the reply action with RemoteInput + PendingIntent; for RemoteInput the PendingIntent must be FLAG_MUTABLE on Android 12+ [U].
- Check: post a test notification, reply from the shade, confirm the receiver gets the text (logcat tag of our own receiver, not message body).

## 6. Biometric
- androidx.biometric BiometricPrompt. Authenticators: BIOMETRIC_STRONG, optionally with DEVICE_CREDENTIAL (that combination is not supported on
  API 28-29 [U]). Gate app open and sensitive actions, not every screen. Provide a PIN fallback if no biometrics are enrolled.
- Check on device with enrolled fingerprint: success, cancel, 5 failures lockout, app backgrounded mid-prompt.

## 7. Home-screen widgets
- AppWidgetProvider or Glance. `updatePeriodMillis` has a 30-minute floor [U]; prefer update-on-event over timers (idle-frame-budget).
- Provide a preview image, resizable layouts, solid fallback colours (no blur in RemoteViews), and tap target >= 48dp.
- Check: add the widget, resize, reboot device, rotate, toggle dark mode; no crash in `$ADB logcat -b crash`.

## 8. Ship gates (run the batisseur verifiers, see APP-VERIFIERS.md)
- idle-frame-budget, jank-budget, memory-budget: `$ADB shell dumpsys gfxinfo <pkg>`, `dumpsys meminfo <pkg>`.
- edge-to-edge-insets, predictive-back (targetSdk >= 36), touch-targets 48dp, reduced-transparency, font scale 1.3.
- Build artefacts: signed release APK/AAB, SHA256SUMS, versionCode bumped, same version on every platform (synchronized-release).
- Restore device settings changed in section 1 and report what was run and the result.
~~~~

## 3. Proposal: own free open-source UI/UX kit "verre"

Where [R]: new local git repo `/mnt/MD/AI-tools/verre/` (name follows batisseur/tisserand French naming; "verre" = glass). Not inside snipt (shared by Falak Console and later apps), not in /mnt/MD/AI-tools/CSS (that folder holds research notes, 00_index..05_governance [F]). Local-only; publication is an owner gate. Registration in index.md after creation (owner/orchestrator step).

Licence: MIT for verre (matches every source). All five sources are MIT [F], so ideas and small value adaptations are compatible; MIT needs the copyright notice kept when substantial portions are copied. Plan: copy no code; write our own values and wording; list sources in NOTICE.md anyway.
Not used: Apple Liquid Glass assets/guidelines text (Apple's design resources have their own terms [U]); we only reference the concept.

Idea provenance:
| Idea in verre | Source |
|---|---|
| Semantic token names, themes as variable sets, radius/size/border vocabulary | daisyui (MIT) |
| Glassmorphism recipe (blur 10-20px, 1px light border, translucent fill) and its "requires contrast, reduced-motion" caveats; Liquid Glass "navigation only, not dense reading" | ui-ux-pro-max (MIT) |
| One-system, plain-copy, equal-edge, slop-rejection rules; perf-budget thinking | taste-skill (MIT) |
| Glass chrome patterns (dock, notification banner), agent-kit layout (SKILL + references) | opensourceui (MIT) |
| Checkable gates (idle frame, jank, memory, permissions, reduced transparency) | our batisseur APP-VERIFIERS.md |
| Crisp Solid / Liquid Glass / OLED modes | our Snipt docs/APPLE-ARCHITECTURE.md |

Contrast numbers below were computed by me with the WCAG relative-luminance formula (script run in this session), not copied from a source.

Seed files (126 + 48 + 56 = 230 lines, under the 400 limit). NOTICE.md and LICENSE (MIT text, copyright owner) are trivial and not reproduced; NOTICE.md lists the five repos, licence and what idea was used.

