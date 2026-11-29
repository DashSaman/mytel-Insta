# Season 01 — Director V4 canonical
 
The first actual pilot cost 48 credits according to the historical production report. It was rejected by the user for story, telephone mechanics and continuity, even though the MP4 had the correct length. All 30 episodes now have specific local cues, start/action/end blocking and distinct prompts. Never use old generic shot templates, V1 timing, or its QA results as V4 approval.
 
## Source precedence
- Canonical: three episode JSON files + config.json. Deterministic full per-episode Markdown in `seasons/season-01/episodes/`. Run `node production/scenario-v4/scenario.mjs --check` before production; after script edits use `--render`, review and rerun.
- Read [ASSETS](ASSETS.md), [QA-GATE](QA-GATE.md) and the character bible. G0–G3 must pass on actual evidence before ANY video credit. Structural PASS is not media PASS.
- Reuse existing Flow project https://flow.google.com/project/9d5c55e4-b707-49b3-b852-77411ff81ec0, seven characters and voices. The ep01-production branch preserves original registry, V1 assets and diagnostics. Check current availability; no new voice/asset is assumed created.
- Design: beginning 1375/1996, push-button and brick mobile around 1379–1380, controlled time jump to 1405/2026. Human-view physical props and private animated-object layer share shape, never duplicate handset. Modern clinic uses separate active SIP phone, old phone remains unplugged. Guest voices and age variant are pending. Added causality between episodes without changing titles/main arc.
- Phone states: idle=not in call, dial=digits/setup, ring=remote ringback or incoming ringing, live=connected, busy=caller's failed busy attempt while father's separate call remains live, dead=disconnected line, offline=unplugged antique. ring>idle can include answer and hang-up or abandoned ringing only when explicit in action/cues. Time/scope changes require explicit marks. No fabricated exact Iranian dial-tone frequencies.
 
## Methods and external references (adapted, not copied)
- [Google Flow video/ingredients/voices](https://support.google.com/flow/answer/16353334), [characters and assets](https://support.google.com/flow/answer/16935308): use saved refs, actual supported model, voice references in Ingredients, validate picker and costs; don't assume Frames and voice refs work together.
- [Google Cloud video best practices](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/best-practice?hl=en), [Veo prompt guide](https://deepmind.google/models/veo/prompt-guide/): one short scene, clean reference images, clear action/camera and separate audio directions; speaker colon rather than quotation marks.
- [Blender Studio storyboard](https://studio.blender.org/tools/pipeline-overview/pre-production/storyboard), [animation workflow](https://studio.blender.org/tools/artist-guide/shot-production/animation): blocking, fixed set/props, audio and frame range before animation, review each shot.
- [OpenTimelineIO time ranges](https://github.com/AcademySoftwareFoundation/OpenTimelineIO/blob/main/docs/tutorials/time-ranges.md): distinguish local cues and global edit timing; this is a lightweight JSON implementation of similar principles, not an OTIO dependency.
- [Historical telephone operating instructions, Library of Congress](https://tile.loc.gov/storage-services/public/gdcmassbookdig/usteledirec01000/usteledirec01000.pdf): handset first, dial tone, rotary finger stop and return, ringing/busy after dialing. US directory used for mechanical principle only, not Iranian numbering.
 
No claim of perfect generation, exact timing enforcement by Flow, zero failures, or real video validation.

Executable media review gate: [media-gate.mjs](media-gate.mjs); see QA-GATE for required preflight records and actual V4 subtitles. No V1 cues allowed.

## Every episode — end signature
Mandatory recurring spoken CTA after the cliffhanger: «قسمت بعدی؟ پیج رو فالو کن!» plus matching Persian end-card text. Use the shared CTA-POLICY, add locally after the six story shots, no seventh paid generation. Actual audible CTA is a release requirement; preserve 48–50 s and story dialogue. See [CTA-POLICY](CTA-POLICY.md).

## Safe prompt delivery
[FLOW-SAFE-SUBMIT](FLOW-SAFE-SUBMIT.md) is mandatory before every shot. `prepare-flow-prompt.mjs` produces exact single-line prompts offline, no network/submit action. Windows CRLF is normalized for the static Markdown drift comparison; all substantive differences still fail. Actual review-only versus FINAL remains distinguished.
