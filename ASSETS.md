# Player assets and motion

## Included in the offline build

The three [Mint cricket models](https://mint.gg/free-3d-cricket-models) below are offered under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Each downloaded GLB contained one static mesh, zero skins and zero animation tracks. The adapted sections in models.js retain the original UV coordinates and embedded base-color JPEGs. kit.js builds Three.js geometry and fits the cap under the helmet. The neutral uniforms, skeletal bodies, protective equipment and hands remain custom.

| Source | Adaptation |
| --- | --- |
| [Cricket Bowler Character](https://mint.gg/free-3d-models/cricket-bowler-character) | Head geometry, straightened from the leaning delivery pose and fitted to the bowler and first slip |
| [Cricket Wicketkeeper Character](https://mint.gg/free-3d-models/cricket-wicketkeeper-character) | Capped head, scaled to the catcher rig, recolored and adapted for the striker and keeper helmets and second slip |
| [Cricket Player Character](https://mint.gg/free-3d-models/cricket-player-character) | Boot mesh fitted to the moving ankle assemblies |

The [Cricket Batsman Character](https://mint.gg/free-3d-models/cricket-batsman-character) was inspected and omitted. Its bat, gloves and blue uniform share a single mid-stroke mesh.

## Leather and lighting

The project uses only free assets. Both Poly Haven sources below carry the [CC0 dedication](https://polyhaven.com/license). All three files ship inside the standalone exports. No asset service, account or network is required to play.

| File | Source | Use |
| --- | --- | --- |
| materials/leather_normal.jpg | [Leather Red 02](https://polyhaven.com/a/leather_red_02), OpenGL normal, 1K | Pebble relief and fine creases |
| materials/leather_rough.jpg | [Leather Red 02](https://polyhaven.com/a/leather_red_02), roughness, 1K | Vary the width of reflections across the surface |
| materials/stadium.hdr | [Stadium 01](https://polyhaven.com/a/stadium_01), Radiance HDR, 1K | Reflected light in both game cameras and the motion viewer |

The material is a visual approximation of a match ball. The source hide is a general leather scan. Its grain is scaled for a small sphere. A separate generated colour layer supplies red dye and faint pigment variation. A tangent-plane projection centres the original XI foil stamp on the pole of the stitched hemisphere. The clear coat preserves a sharp highlight above the fine grain. [Three.js material documentation](https://threejs.org/docs/pages/MeshStandardMaterial.html) describes how roughness and normal maps interact with environment lighting.

[Dukes’ production notes](https://www.dukescricket.com.au/dukes-production.htm) describe the hand stitching and finishing polish. [The Cricket Monthly](https://www.thecricketmonthly.com/story/1160615/how-kookaburra-balls-came-to-rule-the-world) describes the six rows. In leather.js each row uses 72 slightly irregular lengths of curved thread. That count and the seam height are artistic choices. The two secondary joins run at right angles. The normal and roughness maps blend into planar projections at both ends of the spin axis so the leather does not pinch as it turns.

The [Dukes red match ball](https://www.dukescricket.co.uk/cricket_balls/dukes_match_a_cricket_ball_156g_red/11778_p.html) informed the new-ball finish. Both halves stay polished for all six deliveries. The stamp rotates with the leather during play.

## Player and equipment references

The bowler’s shoulder centres sit 352 mm apart with a sleeve envelope of about 484 mm in a neutral pose. These are artistic proportions. Shoulder angles, stride timing, catch timing and launch target remain unchanged.

The [Kookaburra long-cut glove](https://www.kookaburrasport.co.uk/kookaburra-lc-40-cricket-wicket-keeping-gloves-2027) informed the extended cuff and textured catching face. The keeper has an independent glove mesh. A short web joins the thumb to the index and follows its curl. The slips retain bare hands.

The [MCC Laws of Cricket](https://www.lords.org/getmedia/a4ef9f77-2a25-4f5b-a286-4601f08e6334/Laws-of-Cricket-2017-Code-4th-Edition-%282026%29_5.pdf), Laws 8 and 27, informed the wicket dimensions and webbing. The stumps span 228.6 mm and stand 711.2 mm high. Each bail measures 109.5 mm. The turned shape, painted bands and grain are original interpretations of [natural wooden match stumps](https://cricketershop.com/products/sg-club-cricket-stumps-full-size). These product references contributed no assets or logos.

## Next free improvements, in priority order

1. **Capture footwork and weight transfer.** No reusable free cricket-specific motion set with clear game distribution terms was verified in this search. Research-only motion libraries such as [SFU](https://mocap.cs.sfu.ca/) were excluded. [FreeMoCap](https://freemocap.org/) supports synchronized recording and offline import. With permission from a performer, record a delivery, forward defence and low gather from two fixed views. Include the feet, bat and top of the arm arc. Retain the custom fingertips, ball and bat targets so the contacts remain accurate.
2. **Check the motion before retargeting.** Use [Blender motion paths](https://docs.blender.org/manual/en/latest/animation/motion_paths.html) to trace wrist speed through release and heel displacement during the front-foot plant. Match poses at back foot, front foot, handoff and recovery. Reject a take if the wrist stalls or the hand departs visibly from the simulated ball. Compare with release-test.js and rig-test.js.
3. **Make the catchers react to different edges.** Record one low take, one chest-high take and a lateral step. Blend from the predicted intercept and preserve the existing catch-zone rules. Inspect both near and far hands from the side in the motion viewer.
4. **Test motion on real phones.** The current renderer embeds high-frequency textures and a lighting capture. Check release frame time and seam readability on a physical phone before increasing geometry density. Reduce texture resolution first if loading or thermal performance is poor.

## Seam and sound

The six rows span about 14 mm including the thread. This is a deliberate exaggeration for the flight camera. The circular stamp sits on the spin axis. The keeper has a stylised continuous catching cup with a separate thumb, based on the [cupped glove profile](https://www.networldsports.co.uk/cricket/wicket-keeping-equipment/fortress-original-black-wicket-keeper-gloves.html).

The two-handed grip follows [Engadine Dragons coaching guidance](https://www.engadinedragonscc.org.au/cricket/coaching-for-batting/). The wrist targets in rig-test.js independently check the attachment points.

### XI Pro bat

The [Kookaburra Prism 4.1 Hero](https://www.kookaburrasport.co.uk/kookaburra-prism-41-hero-cricket-bat) informed the square toe, shallow scallops, oval handle and 857 mm overall length. The 540 mm blade peaks at a 65 mm spine and 37 mm edges, 205 mm above the toe. The [Gray-Nicolls range](https://www.gray-nicolls.co.uk/blogs/the-game/new-gray-nicolls-2026-range-reveal-first-look) informed the use of contrasting decals. The XI lettering, lime and graphite graphics, grip, willow grain and geometry are original. No external bat assets are included.

[Cricket (Sport) by OroborosNZ on Freesound](https://freesound.org/people/OroborosNZ/sounds/141250/) is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The offline mix uses mono 24 kHz excerpts starting at 418.2, 177.75 and 452.2 seconds with 1.2-second crossfades. The five-second reaction starts at 345.08 seconds and fades under the commentary.
