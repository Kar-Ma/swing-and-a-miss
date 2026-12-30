# Swing & a Miss

A six-delivery cricket game from the ball’s point of view. Open the sibling HTML in a WebGL2 browser. The game combines custom geometry with adapted CC0 head and shoe meshes. See [asset notes](ASSETS.md). The two commentary voices and stadium ambience are embedded. No network connection required.

Take a wicket in six deliveries. Space or click starts the next ball. After release, tap or hold left for outswing, right for inswing, up for more spin and bounce or down for a skidding delivery. The pitch response is a gameplay choice. The default 480 rpm retains the original bounce. Each delivery reports the height at the bat. Drag on touch devices. The seam holds its angle when released. The pitch ends your control. Try one straight delivery, then a short early nudge. A full-strength curve often misses everything.

Try two straight deliveries at 900 rpm. When the batter expects extra bounce, use 300 rpm on the same line. The batter remembers the kick off the pitch separately from swing. A ball that clears the raised toe still has to beat the pad and hit the stumps. Changing the bounce weakens the read, and a new over clears it.

## Development

Use Node 22 and npm ci if dependencies are missing. Run npm run dev for Vite. Run npm run export to regenerate dist and the sibling standalone file. Use node check.js for 14,652 simulation cases and targeted checks. After export, npm test exercises recorded commentary, replay, mute controls, a complete over, restart and a setup wicket. Use node test.js mobile for simulated touch. The browser checks require Chrome and save screenshots in ../../work.

- sim.js integrates in SI units at 1,200 steps per physical second. The camera runs at a different time scale.
- main.js controls the over, camera, inputs and outcomes.
- world.js, people.js and ball.js generate the ground, characters and close foreground ball.
- sound.js synthesises wind, impacts and footsteps. The crowd uses a CC0 field recording.

This prototype uses an authored hand POV, a defensive shot and leave with a history-dependent guard, tuned swing and bounce, swept planes for contacts, simplified catch zones and an LBW check assuming a genuine shot. Wear is visual only. There is no scoring, video replay, cutter input or reverse swing yet. Character motion and stadium are procedural. No public deployment.

## Second playtest

Tap a past delivery after each ball to inspect its measured deviation at the bat, final seam angle, spin before bounce and pad decision. Less than 1.8 cm of movement counts as straight. The batter remembers recent deviation with reduced weight for leaves. Watch the guard and change direction when the batter starts anticipating you. The model is deterministic.

## Commentary

Sound generated 35 English cues across two voices. The original takes were cut, faded and levelled. clips.js holds mono 24 kHz PCM. radio.js schedules the call and reply against the Web Audio clock. No remote speech service or API key is needed during play.

Comms starts on. Switch it off for effects only. The speaker button silences both. Select a delivery after play to hear its exchange again. A new over or final ball gets its own introduction. Other replies may finish during the run-up and fade before release. On-screen text is a separate summary.

The desktop test records a local sample of the wicket call with the game effects for checking the mix.

Run node check.js for outcome checks and node measure.js for a compact chart of the effect of steering. The fixed-angle comparison uses all six release presets, 5–15 revolutions per second and 1–18 degrees of inswing with a neutral guard. This is a sensitivity test, not a player win probability.

## Visual and sound pass

The batter uses shaped cross-sections, a moving front foot, linked shoulder and elbow poses, procedural head tracking, and a guarded face under the helmet. The grip uses curved sections along each finger with a staggered release. Terraces, steelwork and short grass are rendered in 3D. Spectators remain a painted texture on sloping tiers.

[OroborosNZ on Freesound](https://freesound.org/people/OroborosNZ/sounds/141250/) recorded a T20 match. The Crowd switch controls the murmur and wicket applause independently of commentary. A single loop plays at natural speed and recedes in flight and between deliveries. The master speaker controls all audio. No remote assets are needed.

## Rigged motion

Open Motion study.html to orbit the batter or bowler and scrub through the release. The viewer retimes a defensive delivery for inspection. The 2.54-second approach uses an elevated centre-line tracking shot and a gradual push toward the seam. The arm slows through the delivery stride and control starts at release. The viewer shows the complete follow-through. The viewer is silent. Both standalone files are rebuilt with npm run export.

The Three.js rigs use bone hierarchies and weighted vertex deformation. The 21-joint batter has a segmented spine, two-bone arm and leg solvers, moving clavicles and rigid accessories. The 17-joint bowling hand includes the wrist, palm and three joints per finger. The right-arm bowler drives the hand from a 16-joint body rig with a keyed shoulder arc, leg inverse kinematics and timed footfalls. The keeper and slips have skinned limbs, cupped hands and animated finger groups. Select Keeper or Slip in the viewer to inspect a staged catch. The live game uses the simulated ball trajectory and catch zones.

Run node rig-test.js for the joint and alignment checks. Run node motion-test.js for the standalone viewer controls at two viewport sizes. Run node bowler-test.js for the bowler and camera snapshots. These tests use local Chrome.

## Version history

The Git repository tracks source, audio, dependency lockfile, tests and export scripts. The two standalone HTML files are rebuilt from source. Use git log --oneline --decorate to see checkpoints. The history begins with the working slow-release build.

- slow-release preserves the 2.94-second approach.
- broadcast-camera restores the 2.54-second approach with the earlier players.
- player-models keeps the 2.54-second approach and adds the revised players and catch views.
- driving-release adds the new shoulder and wrist motion, textured model sections and tracking shadows. The Release tab magnifies 55 milliseconds around the live rig’s release. Run node release-test.js to check hand velocity, forward travel, launch alignment and follow-through.

- leather-and-light adds the six-row leather ball, a rotatable ball view, contact shadows, soil and stadium reflections. See [visual research](ASSETS.md).
- match-day-kit refines player proportions, encloses the keeper gloves, centres the XI stamp on new leather and seats turned bails in grooved wooden stumps. Select Wicket in Motion study.html to inspect them.
- seam-and-sound moves the stamp onto the seam axis, widens the stitching, reshapes the willow and gloves and adds a real T20 crowd.
- tailored-kit adds shoulder and elbow deformation, shaped cuffs and folds over the waistband. The bowler’s shirt follows the raised arm while staying tucked. Run node pose-check.js sample to save all joint transforms at 41 poses in ../../work/sample.json for comparison across builds.
- trouser-fit joins the seat and legs in a continuous mesh. Knee sections follow a tangent arc between the existing thigh and shin directions. Fabric folds respond to hip lift and knee flexion. The comparison viewer pairs seven frames with tailored-kit.
- xi-pro adds a square-toed match bat with a textured oval handle. Select Bat in the motion viewer to inspect the face, edge and spine together.
- wicket-impact animates dislodged stumps and bails and follows grounded edges until they stop. In Motion study.html select Wicket and choose Bowled, Played on or Edge to scrub through examples. Run `node aftermath-test.js` and `node aftermath-test.js mobile` to check the sequence and reset.
- bowler-end adds the second wicket and a standing umpire in the game. Run `node end-test.js` to check spacing, camera clearance and independent wicket transforms.
- soft-hands adds padded keeping gloves and height-dependent catches. Select Keeper or Slip in the motion viewer and switch between Waist height and Low catch. Run `node catch-test.js` and `node catch-test.js mobile` for simulated keeper, slip and missed-bat takes.
- diving-catches adds staggered steps, keeper and first-slip dives and a wider camera on diving catches. In Motion study select Keeper or Slip and then Dive. The second slip covers the play.

The private [GitHub repository](https://github.com/Kar-Ma/swing-and-a-miss) preserves the source and checkpoint tags. Download both standalone files from [Releases](https://github.com/Kar-Ma/swing-and-a-miss/releases). The Motion study file opens directly in the ball view if its URL ends in `#ball`.

To try an older version without touching this checkout, clone the bundle into a separate directory. For example, from the directory containing the bundle, run the following commands. Exports go one level above the cloned repository.

```sh
git clone "Swing and a Miss.bundle" review/crease
cd review/crease
git switch --detach broadcast-camera
npm ci
npm run export
```

The offline bundle is a snapshot. Push new commits and tags to origin and recreate the bundle when making a release.

## Catching hand checks

In Motion study select Keeper or Slip and toggle Hands. The links #keeper-hands and #slip-hands pause at the catch. Drag to orbit and scrub through the gather. Run `node palm-test.js` to check the actual thumb and little-finger mesh positions across the keeper and both slips and through two diving takes. Run `node arm-test.js` to check elbow continuity.

For catches below the chest the little-finger edges form the cup and the thumbs spread apart. See [New Zealand Cricket skills cards](https://www.nzc.nz/media/3783/nzc-nz-post-superstarter-skills-cards-yr-3-4-web.pdf#page=22) and [Sikana's catching demonstration](https://www.sikana.tv/en/sport/cricket/catch-the-ball).

## Release candidate

Use P, Escape or the pause button during a delivery. Select a completed ball and choose Replay to review the recorded path and scrub from approach to outcome. Escape returns to the over. The replay is silent and does not change the result.

After export, run `node package-test.js` for the HTTP smoke test. Run `node capture.js` to capture a sequence of 1280 × 720 frames for an edited 24 fps gameplay preview and six stills. See [the launch notes](LAUNCH.md) for copy and publication checks.

## Playtest feedback

The live Sites deployment serves the game with the data-playtest attribute and a write-only POST endpoint. The standalone export omits the feedback button because it has no database. Inspect the feedback table in the Site database or request a summary through the Sites connector. Omit comments beginning with [Setup test] when reporting results.

After npm run export, run node feedback-test.js with Node 22.23 or later to exercise the form and Worker against an in-memory SQLite database. For Sites updates, keep the existing project ID and DB binding. Copy the new standalone export to game.html in the Site checkout, preserve its migration history and run scripts/build.sh before publishing. The hosted directory mirrors the Worker, migration and build scripts.
