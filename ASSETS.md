# Player assets and motion

## Included in the offline build

The three [Mint cricket models](https://mint.gg/free-3d-cricket-models) below are offered under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Each downloaded GLB contained one static mesh, zero skins and zero animation tracks. The adapted sections in models.js retain the original UV coordinates and embedded base-color JPEGs. kit.js builds Three.js geometry and fits the cap under the helmet. The neutral uniforms, skeletal bodies, protective equipment and hands remain custom.

| Source | Adaptation |
| --- | --- |
| [Cricket Bowler Character](https://mint.gg/free-3d-models/cricket-bowler-character) | Head geometry, straightened from the leaning delivery pose and fitted to the bowler and first slip |
| [Cricket Wicketkeeper Character](https://mint.gg/free-3d-models/cricket-wicketkeeper-character) | Capped head, scaled to the catcher rig, recolored and adapted for the striker and keeper helmets and second slip |
| [Cricket Player Character](https://mint.gg/free-3d-models/cricket-player-character) | Boot mesh fitted to the moving ankle assemblies |

The [Cricket Batsman Character](https://mint.gg/free-3d-models/cricket-batsman-character) was inspected and omitted. Its bat, gloves and blue uniform share a single mid-stroke mesh.

## Shortlist for replacing procedural motion

No paid content is included. These are candidates for evaluation, with no verified retargeting to the game yet.

- [Krikey Cricket Sports India](https://www.krikey.ai/3d-motion-capture-animations-library/cricket-sports-india) lists a commercial FBX motion capture pack for $18. The named previews include Cricket Bowling, Cricket Hit and Cricket Catch. The page lists inconsistent totals. Confirm the included filenames, right-arm action and footwork before buying. No specific keeper gather or forward defence is confirmed.
- [Cricket Player – Rigged on Fab](https://www.fab.com/listings/b4105894-5dcc-4195-ab39-282cb0e5100f) lists GLB and FBX, a humanoid rig and protective kit. Check for separate helmet, pads and glove meshes and game distribution rights before selecting a license.
- [Animium Cricket Batting](https://animium.com/2020/09/cricket-batting-motion-capture) advertises a forward step and defensive stroke. Verify game licensing and the actual skeleton first.
- [Player Motion cricket](https://playermotion.games/collections/cricket-animations) covers specialist keeper and slip motions. The publisher describes the animation as scripted, so this is a secondary option for missing actions.

For a motion trial, retarget shoulders, spine, hips and feet first. Keep the existing bat targets and bowling grip. Align the front foot to the crease, then match the last finger contact to the simulation origin and velocity. Compare the motion in the Release and Bowler views before substituting it in gameplay. Keep purchased raw assets outside the public source history.
