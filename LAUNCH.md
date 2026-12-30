# Swing & a Miss

## Astra Games listing draft

**Title**  Swing & a Miss

**Kind**  Game

**Short description**

You’re a cricket ball with six deliveries to take one wicket. Make the batter expect a high bounce, then sneak under his bat. Watch it back in slow motion.

**How it was made**

I built this with Codex in Three.js. The first challenge was making it feel like you’re the ball without shaking the camera with every stride. The camera starts behind the bowler and locks onto the ball at release. The second was giving six deliveries a story. The batter remembers how you swing the ball and how it jumps off the pitch, so an uneventful defensive shot might be the start of your best wicket.

**Optional prompt excerpt from the original brief**

> You're basically a cricket ball, and you have some consciousness, and it's your, your mission to get the batsman out, right? So it's all from the POV of the cricket ball.

This is an excerpt from an iterative project. Use the excerpt alone if sharing a prompt. Keep the rest of the development conversation private.

## Player instructions

Press Space or tap Bowl first ball. Once the ball leaves the hand, tap left or right to angle the seam. Up adds bounce and down makes the ball skid. On touchscreens, drag horizontally and vertically. The controls lock at the bounce. Get a wicket by hitting the stumps, finding a catch or beating the bat for LBW.

The batter learns from earlier deliveries. Select a ball in the over to hear its call, then choose Replay to see the action from the side. Drag the slider to inspect contact. Press P or use the pause button during a delivery.

## Launch post

What if the cricket ball had a plan? You get six balls to take one wicket. The batter remembers your last delivery. Make him expect the wrong one.

## Publishing checklist

1. Deploy the contents of the web ZIP to a static host. Serve index.html at the public game address over HTTPS. Keep the launch materials and private repository separate. Enable Brotli or gzip if available. The standalone HTML includes scripts, images, fonts if present, audio and the Three.js notice.
2. Open the public link signed out. Confirm the game starts without an account or download. Check hardware-accelerated WebGL 2, audio after the first tap, drag controls and rotation on a physical phone. Test a complete over and scrub a replay. Try Safari and a second desktop browser.
3. For a quick demonstration, hold Up for two straight deliveries, then hold Down on the third. The expected progression is two defensive shots and a bowled wicket. The silent Gameplay.mp4 is an edited capture of this sequence. The game has sound.
4. Sign in with a YC account at [Astra Games](https://astra-games.ycombinator.com/) and use Submit Yours with the public play link. The [listing guide](https://astra-games.ycombinator.com/llms.txt) accepts Codex projects, encourages prompts and public source links, and describes review before listing. Leave the source link empty while the repository is private. Check the listing status after submitting.

## Credits and scope

The game uses custom animation, adapted free character meshes, CC0 leather and lighting assets, recorded crowd audio and generated commentary. See ASSETS.md for asset sources and production notes. The game simplifies cricket adjudication and tunes bounce for gameplay. Desktop Chrome and simulated touch checks do not establish device performance.
