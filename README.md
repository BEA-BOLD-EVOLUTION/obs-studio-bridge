# OBS Creator Assistant

OBS Creator Assistant connects OBS Studio to ChatGPT through a secure local companion and a native OBS dock.

The ChatGPT app also includes an embedded **Creator Dashboard** designed for non-technical creators who want to keep up with streaming formats and trends without learning OBS internals. Ask “Open my OBS Creator Dashboard” to see linked computers, live connection and output state, one-tap viewer choices, and guided creator shortcuts without leaving the conversation. Live mode avoids text entry; setup and naming stay behind Configure mode.

## Release status

The official Windows installer is built from this public repository and signed through Microsoft Azure Artifact Signing. Windows identifies the verified publisher as **TPC Global**.

Every published Windows release:

- Is built from this public repository by GitHub Actions.
- Is signed using the TPC Global public-trust certificate profile in Azure Artifact Signing.
- Has its Authenticode signature validated before publication.
- Includes a SHA-256 checksum and a link to the source commit.

Do not download installers from mirrors or third-party sites.

The permanent branded download address is [obs.boldevolution.net/download](https://obs.boldevolution.net/download). It redirects to the latest official signed installer.

An experimental Microsoft Store MSIX path is being evaluated separately. It is a
private feasibility build, not an approved download. See the
[MSIX feasibility test](docs/MSIX_FEASIBILITY.md) for its security boundaries and
the decisive OBS plugin-discovery test.

## Install on Windows

1. Open [obs.boldevolution.net/download](https://obs.boldevolution.net/download) to download **OBS-Creator-Assistant-Setup.exe** from the official signed release.
2. Close OBS Studio.
3. Double-click the installer and approve the Windows prompt.
4. Reopen OBS Studio and choose **Docks → OBS Creator Assistant**.

Because this is a newly issued public-trust certificate, Microsoft Defender SmartScreen may initially show **Windows protected your PC** while reputation builds. Select **More info** and verify that the publisher is **TPC Global** before choosing **Run anyway**. Stop if the publisher is missing or different, and download a fresh copy from the branded address above.

That one installer adds both the OBS plugin and the desktop helper, detects the local OBS WebSocket settings, starts the helper automatically with Windows, and opens the first-run wizard. The wizard offers **Program View**, **Viewer View**, or **Both** and keeps ChatGPT account approval as a separate, optional user action. Existing connection settings are preserved when upgrading.

No ZIP extraction, terminal, Node.js installation, token generation, or manual file editing is required.

See [First-run setup](docs/FIRST_RUN_SETUP.md) for the creator flow, encrypted Windows credential storage, authorization boundary, transport policy, and release checklist.

## Capabilities

OBS Creator Assistant intentionally exposes a limited set of OBS actions. The hosted ChatGPT connection has a smaller remote allowlist than the local bridge.

### Available from ChatGPT

#### Connect and manage your OBS computers

- Pair an OBS computer to your signed-in account with the six-digit code displayed by the desktop helper.
- List the OBS computers paired to your account.
- See whether each paired computer is currently online.
- Select a specific paired computer when more than one is available.
- Give each computer a friendly name and assign a **Background** or **Camera/Compositor** role.
- Choose a default computer for requests that do not name one.
- Access only computers owned by the authenticated account.

Example requests:

- “Pair code 483921.”
- “Is my OBS computer online?”
- “List my connected OBS computers.”

#### Save and check a dual-PC TikTok production

- Save the Background PC scene, Camera/Compositor scene, receiving source, camera, overlays, resolution, and frame rate as a reusable preset.
- Prevent a preset from referencing a computer owned by a different account.
- Check both computers without changing OBS.
- Verify that both computers are online and that the required scenes and sources exist and are enabled.
- Compare both OBS outputs with the preset resolution and frame rate.
- Check OBS Virtual Camera availability and clearly distinguish **OBS ready**, **ready to start Virtual Camera**, and **ready for TikTok preview**.
- After explicit confirmation, prepare the Background PC first, enable required compositor sources, switch the Camera/Compositor scene, and start OBS Virtual Camera.
- Record every changed scene, source, and output state in an account-owned production session.
- Restore changed state in reverse order after a failed startup or a confirmed stop request.
- Avoid repeating an already active production and block overlapping unresolved sessions.
- Inspect both computers during an active or unresolved session for connection state, OBS versions, output state, CPU, memory, FPS, render lag, and encoding lag.
- Report performance warnings per computer while clearly stating that transport-independent snapshots cannot verify the underlying inter-PC video signal.
- After explicit confirmation, switch a scene or change an existing source's visibility on the Background or Camera/Compositor role during an active session.
- After explicit confirmation, mute/unmute or set bounded volume on an existing OBS audio input on the selected production role.
- Capture every role-specific update so a confirmed stop restores changes in reverse order, and compensate immediately when an update fails or times out.
- Inspect whether TikTok LIVE Studio is installed or running, and open it only after explicit creator confirmation.
- Keep TikTok LIVE Studio sign-in, source and audio setup, preview, **Go LIVE**, and **End LIVE** under creator control.

Example requests:

- “Save my two-computer TikTok setup as Weekend LIVE.”
- “Check whether Weekend LIVE is ready, but do not change anything.”
- “Prepare Weekend LIVE, then ask me before changing both computers.”
- “Is either OBS computer dropping frames?”
- “Change the Background computer to Neon City.”
- “Hide the Lower Third source on the Camera/Compositor computer.”
- “Lower Music on the Background computer to -12 dB.”
- “Mute Mic/Aux on the Camera/Compositor computer.”
- “I ended the TikTok LIVE. Restore both OBS computers.”

#### Inspect OBS

- Read the OBS and OBS WebSocket versions.
- Check whether streaming is active.
- Check whether recording is active.
- Check whether the replay buffer is active.
- List all scenes.
- Identify the current program scene and preview scene.

Example requests:

- “Is OBS connected and am I streaming?”
- “What scene is live right now?”
- “List my OBS scenes.”

#### Control the live scene

- Switch the current program output to an existing named scene.
- Safely report an error when the requested scene does not exist.

Example request:

- “Switch OBS to the Battle scene.”

#### Prepare OBS Virtual Camera for TikTok LIVE Studio

- Check whether OBS Virtual Camera is available and active.
- Start OBS Virtual Camera after explicit creator confirmation.
- Stop OBS Virtual Camera after explicit creator confirmation.
- Avoid accidental toggles by checking the current state before every start or stop request.
- Verify the reported state after OBS accepts a change.
- Clearly distinguish an active OBS Virtual Camera from an active TikTok LIVE.

TikTok LIVE Studio must run on the same computer as the Camera/Compositor OBS instance and use **OBS Virtual Camera** as its Camera source. OBS Creator Assistant can inspect whether LIVE Studio is installed or running and, after confirmation, open it. TikTok sign-in, camera-source selection, preview, audio configuration, **Go LIVE**, and **End LIVE** controls remain in TikTok LIVE Studio.

Example requests:

- “Is my OBS virtual camera running?”
- “Start OBS Virtual Camera for TikTok Studio.”
- “I ended my TikTok LIVE; stop OBS Virtual Camera.”

#### Configure the complete OBS video setup

- Inspect Base Canvas, Output Resolution, fractional FPS, and every available OBS output without changing anything.
- Offer complete creator-friendly presets for TikTok portrait or landscape at 30 or 60 FPS.
- Support a custom setup only when Base Canvas width/height, Output width/height, and FPS numerator/denominator are all supplied.
- Show the exact values and require explicit creator confirmation before changing OBS.
- Refuse the change while streaming, recording, replay, Virtual Camera, or another OBS output is active.
- Apply all six video values together and read them back from OBS.
- Make no change when the requested setup is already active.
- Restore the previous video settings if OBS does not report the complete requested setup after applying it.

Example requests:

- “Set up OBS for TikTok portrait at 1080 by 1920 and 30 FPS.”
- “Show me my complete canvas, output, and FPS setup without changing anything.”
- “Use a landscape 60 FPS preset, but ask before applying it.”

The video preset intentionally does not set an OBS streaming bitrate or encoder because TikTok LIVE Studio receives the finished video through OBS Virtual Camera. TikTok microphone selection, audio testing, account settings, and final **Go LIVE** remain in TikTok LIVE Studio.

#### Inspect and control existing jump scares and videos

- List media sources that OBS reports as controllable without exposing their local file paths.
- Show the current playback state, cursor, and duration when OBS provides them.
- Require explicit creator confirmation before playing, pausing, stopping, or restarting a named source.
- Validate that the exact source exists and is a controllable media input.
- Read the playback state back from OBS and report a failure if OBS does not apply the requested action.
- Make play, pause, and stop requests idempotent when the source is already in the requested state.

Example requests:

- “Show me the jump-scare and video sources already configured in OBS.”
- “Restart Jump Scare 2 after I confirm.”
- “Stop the Dragon Video.”

#### Identify cameras and build a multi-camera scene

- List existing OBS camera inputs together with their active state and settings.
- Discover Windows camera devices and separate physical cameras from virtual cameras.
- Ask the creator to identify each device in plain language, such as **Main**, **Overhead**, **Side**, **Pet Cam**, **Phone**, or a custom name.
- After explicit confirmation, create a new OBS scene using existing OBS camera inputs in **Fullscreen**, **Side by side**, **Picture in picture**, **Three camera**, or **Grid** layouts.
- Size the layout to the current OBS canvas, including portrait canvases used for TikTok.
- Verify every scene-item transform after OBS accepts the change.
- Preserve existing scenes and camera inputs; this action does not delete or replace them.

Example requests:

- “Which cameras are connected to this computer?”
- “Help me identify my overhead and pet cameras.”
- “Create a three-camera scene with Main, Overhead, and Side.”
- “Put Main and Pet Cam side by side for TikTok.”

Physical camera discovery identifies Windows devices. Before the assistant can place a camera in a scene, that camera must already exist as an OBS **Video Capture Device** input. Device discovery does not guess which camera is which or silently create an input with an unverified DirectShow identifier.

#### Inspect and open TikTok LIVE Studio

- Report whether TikTok LIVE Studio is installed and currently running.
- Open the installed application only after explicit creator confirmation.
- Never enter credentials, sign in, change LIVE Studio settings, or click **Go LIVE**.

Example requests:

- “Is TikTok LIVE Studio installed?”
- “Open TikTok LIVE Studio.”

#### Run a three-part media transition

- Switch to an existing media scene.
- Play a transition-in media source.
- Play a featured media source.
- Play a transition-out media source.
- Wait for each clip to finish before continuing.
- Hide the sequence sources when finished.
- Return to the scene that was live before the sequence began.
- Attempt to restore the previous scene and audio state if the sequence fails.

The sequence engine works with AI-generated videos or any compatible OBS media inputs.

Example request:

- “Run my AI transition using Transition In, Dragon Video, and Transition Out on my Media scene.”

#### Share a screen or window already configured in OBS

- Show an existing display-capture or window-capture source.
- Fit the capture source to the OBS canvas.
- Present it fullscreen.
- Present it with an existing camera source as picture-in-picture.
- Position and scale the camera overlay.
- Report which scene to return to when sharing is finished.
- Restore the previous scene if setup fails.

This feature uses sources that already exist in OBS; it does not create a new capture source or choose a new window for you.

Example request:

- “Share my Chrome capture on the Screen Share scene and keep my camera picture-in-picture.”

#### Run custom creator workflows

A custom workflow may contain up to 100 ordered actions:

- Switch to an existing scene.
- Show or hide an existing source.
- Restart an existing media input.
- Restart a media input and wait for it to finish.
- Wait for a specified duration.
- Mute or unmute an audio input.
- Set an audio input volume between -100 dB and +26 dB.

A workflow can optionally restore the previous live scene and affected mute states when it completes. Restoration after a failed workflow is enabled by default.

Example request:

- “Switch to Starting Soon, play my countdown, wait for it to finish, then switch to Live.”

### Available through the local bridge

The localhost-only MCP bridge includes additional tools for local integrations and development. These tools are not currently exposed through the hosted ChatGPT remote-command allowlist.

#### Detailed inspection

- List sources in a scene, including visibility and transform metadata.
- List inputs that support audio, including mute and volume values.
- Read base resolution, output resolution, frame rate, and video format.
- Read CPU usage, memory usage, active FPS, render time, render lag, and encoding lag.
- Diagnose render lag, encoding lag, dropped frames, and network congestion.
- List the built-in creator workflows.

#### Direct controls

- Show or hide an existing source in a named scene.
- Mute or unmute an existing audio input.
- Set an existing audio input volume between -100 dB and +26 dB.
- Start or stop streaming.
- Start or stop recording.
- Inspect, start, or stop OBS Virtual Camera.
- Inspect and configure Base Canvas, Output Resolution, and FPS as one confirmed, verified, restorable setup.
- Discover physical and virtual Windows cameras and inspect existing OBS camera inputs.
- Create a confirmed multi-camera layout from existing OBS camera inputs and verify its transforms.
- Inspect or, after confirmation, open TikTok LIVE Studio.
- Save the current replay buffer.
- Create, duplicate, and rename scenes after confirmation, with post-change verification.
- Permanently remove an inactive scene only after explicit approval and exact-name confirmation; the current program scene, current preview scene, and last remaining scene are protected.
- Run the same media-transition, screen-sharing, and custom-workflow engines described above.

Output controls check the current state first, so repeated start or stop requests do not unnecessarily toggle an output.

### What it does not do

OBS Creator Assistant does not currently:

- Execute arbitrary OBS WebSocket requests.
- Delete or rename sources, profiles, or scene collections. Guarded scene creation, duplication, renaming, and removal are available in the current source.
- Reorder the scene list. The current OBS WebSocket protocol does not expose scene-list ordering; source layering is a separate supported-protocol capability planned for the next scene/source slice.
- Create a screen/window capture source or change which window an existing source captures.
- Install OBS plugins or modify arbitrary files on the computer.
- Close applications, restart the computer, or provide general operating-system control.
- Click arbitrary controls or type into TikTok LIVE Studio or other desktop applications.
- Control an OBS computer that is not paired to the authenticated user's account.
- Send the OBS WebSocket password to ChatGPT or the hosted relay.
- Expose local-only output controls through the current hosted ChatGPT allowlist.
- Start or end a TikTok LIVE; OBS Creator Assistant prepares and restores OBS, while TikTok's final LIVE controls remain creator-controlled.

## Phase 2 roadmap

Phase 2 is being delivered in guarded slices. Virtual Camera control, complete confirmed video setup, named computer roles, reusable dual-PC presets, read-only readiness, confirmed coordinated startup, restoration, on-demand dual-PC health snapshots, confirmed role-specific scene/source/audio updates, camera discovery, confirmed multi-camera scene creation, guarded scene creation/duplication/renaming/removal, and guarded TikTok LIVE Studio inspection and launch are available in the current source. The remaining items below are planned and may change based on testing, security review, OBS compatibility, and code-signing approval.

### Safer remote production controls

- Start and stop streaming from ChatGPT with an explicit confirmation step.
- Start and stop recording from ChatGPT.
- Start the replay buffer and save replays from ChatGPT.
- Add preflight checks before going live, including OBS connection, output state, encoder health, and scene readiness.
- Add guardrails that prevent accidental duplicate starts, stops, or scene changes.

### Scene and source management

Implemented in the current source: confirmed scene creation, full-scene duplication using existing sources and layout, conflict-safe renaming, and exact-name-confirmed removal with active/preview/last-scene protections. Scene-list reordering is not exposed by the current OBS WebSocket protocol and will require a separately reviewed native OBS-side capability.

- Create, duplicate, rename, reorder, and remove scenes. *(Create, duplicate, rename, and guarded remove implemented; scene-list reorder blocked by the supported protocol.)*
- Create and configure supported source types.
- Change the display or window targeted by a capture source.
- Move, resize, crop, align, and layer scene items.
- Copy sources and layouts between scenes.
- Save and restore scene-layout snapshots.

### Advanced audio control

Confirmed mute/unmute and bounded volume changes for existing inputs are implemented for active dual-PC sessions. TikTok LIVE Studio audio routing and testing remain creator-controlled.

- Display live audio levels and clipping warnings.
- Control audio monitoring, sync offsets, and track assignments.
- Add and configure supported audio filters.
- Save reusable audio presets.
- Run microphone and desktop-audio readiness checks.

### Reusable automation

- Save custom workflows instead of submitting every step each time.
- Create workflow templates for starting a show, taking a break, sharing a screen, playing media, and ending a broadcast.
- Add conditional steps, retries, timeouts, and recovery actions.
- Preview and validate a workflow before it changes OBS.
- Add a visual workflow builder for non-technical creators.

### Monitoring and troubleshooting

- Continuously monitor dropped frames, render lag, encoding lag, CPU load, memory use, and network congestion.
- Notify the creator when performance crosses configurable thresholds.
- Compare current settings with available hardware and intended streaming targets.
- Generate a pre-show readiness report.
- Keep a local diagnostic history that can be exported for support.

### Profiles, scene collections, and backups

- Inspect and switch OBS profiles and scene collections.
- Back up supported OBS configuration before major changes.
- Restore a known-good configuration after a failed setup or workflow.
- Clearly preview and confirm high-impact configuration changes.

### Dual-PC TikTok LIVE Studio production

Naming, role assignment, preset storage, read-only readiness, ordered startup, production-session auditing, reverse-order restoration, on-demand health snapshots, confirmed role-specific scene/source/audio updates, camera discovery, multi-camera scene creation, and guarded LIVE Studio inspection/launch are implemented. Continuous notifications, target-bound LIVE Studio configuration, and synchronized cross-computer transitions remain planned.

Support creators who use one OBS computer for backgrounds and a second OBS computer for camera composition, overlays, and effects, with the finished video delivered to TikTok LIVE Studio through OBS Virtual Camera:

- Name both computers and assign **Background** and **Camera/Compositor** roles.
- Save the scenes, receiving source, overlays, effects, and final output as a reusable production preset.
- Verify that both computers, both OBS instances, required scenes, and the receiving source are ready.
- Coordinate scene changes on both computers in the correct order.
- Inspect, start, and stop OBS Virtual Camera on the Camera/Compositor PC.
- Use OBS Virtual Camera as a Camera source inside TikTok LIVE Studio.
- Validate the OBS resolution, frame rate, and portrait or landscape framing before the creator goes live.
- Keep TikTok's preview, audio test, LIVE settings, and final **Go LIVE** / **End LIVE** actions under creator control.
- Monitor performance and output status on both OBS computers.
- Restore each computer's previous scene and affected state after a failure or when production ends.
- Keep the inter-PC video connection transport-independent so creators can use an existing capture card, NDI, OBS Teleport, SRT, or another configured OBS source.
- Require explicit confirmation before starting or stopping OBS Virtual Camera.
- Never claim that TikTok is live merely because OBS Virtual Camera is active.

See the complete [dual-PC production design and acceptance criteria](docs/PHASE_2_DUAL_PC_PRODUCTION.md).

See the [Phase 2 test plan](docs/PHASE_2_TEST_PLAN.md) for automated, Windows OBS, and TikTok LIVE Studio validation requirements.

### Multi-computer and team workflows

- Name computers, select a default computer, and organize multiple OBS devices.
- Show device health and version information in one view.
- Add optional team roles and permissions without weakening account isolation.
- Maintain an audit history of remote actions.

### Installation and updates

- Publish only signed Windows installers after signing approval.
- Provide signed update notifications and checksum verification.
- Support a trusted OBS plugin distribution or plugin-manager flow where technically available.
- Make upgrades preserve pairing, OBS connection settings, and creator workflows.

Phase 2 remote actions will remain allowlisted. Features that can interrupt or publish a live production will require clear user confirmation, account authorization, and auditable execution.

## If setup needs attention

- In OBS, open **Docks → OBS Creator Assistant**.
- Select **Open Setup** to view connection status and the pairing code. Codes last 10 minutes; select **Get a new code** if yours has expired.
- If OBS reports that the assistant is offline, select **Start Assistant**, wait a few seconds, and select **Refresh**.
- Installer logs are saved by Windows Setup and can be attached to a GitHub support issue if installation fails.

## Security boundaries

- The desktop helper and local MCP bridge listen only on `127.0.0.1`.
- OBS credentials remain on the Windows computer.
- A separate random bridge token is generated automatically.
- Local MCP requests require the bearer token.
- Hosted commands are restricted to the smaller remote allowlist documented above.
- Devices are isolated by authenticated account ownership.
- WebSocket and HTTP payload sizes are capped.
- Custom workflows accept only the documented action types.

Anyone who gains access to your authenticated account, local bridge token, or device credentials may be able to control the allowlisted OBS actions. Protect those credentials like passwords.

See the [privacy statement](PRIVACY.md) for the information transferred when the hosted connection is enabled.

## Code signing policy

Windows releases are signed through [Microsoft Azure Artifact Signing](https://azure.microsoft.com/products/artifact-signing/) using the public-trust certificate profile owned by TPC Global. GitHub Actions authenticates to Azure with short-lived OpenID Connect credentials; no reusable Azure client secret is stored in the repository.

The release workflow signs the desktop helper, native OBS plugin DLL, and final installer, then requires Windows Authenticode verification to report `Valid` before the installer can be uploaded as a release candidate.

See the full [code signing policy](CODE_SIGNING_POLICY.md), including team roles and verification requirements.

## Development

Requirements: Node.js 22 or newer and pnpm 11.

```powershell
corepack enable
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
pnpm start
```

End users should install only the signed Windows release from [obs.boldevolution.net/download](https://obs.boldevolution.net/download), not temporary CI artifacts or unsigned packages.

The root PowerShell scripts and `installer/Setup.cmd` are developer/test harnesses only. They deliberately remain available for local integration work but are excluded from the signed installer payload and are not part of creator onboarding.
