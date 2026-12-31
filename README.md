# Swing & a Miss

Everyone wants to be the batsman or the bowler. I wanted to be the ball.

**[Play in your browser](https://swing-and-a-miss.moka-9186.chatgpt.site/)** · [See it on Astra Games](https://astra-games.ycombinator.com/g/swing-a-miss-2r4)

![A red cricket ball in flight with the batter, keeper and slips ahead](docs/flight.png)

## Why I made this

I built this as a quick, fun side project for YC’s Astra Games. I wanted to see how far I could push the latest models in Codex with 3D modelling and animation, and learn a bit about game mechanics along the way.

One of the first things I learned was that seeing the world through a cricket ball’s eyes is a terrible idea during the bowler’s run-up. The camera shook with every step. So the game starts with the familiar TV angle behind the bowler and moves in until you take control at release.

My favourite part is setting up the batter. Bowl two that bounce high and he starts lifting his bat. Now try slipping a low one underneath it. Suddenly the two balls he defended were the whole point.

I had a lot of fun building this. I also spent far more time than I expected thinking about which way a wicketkeeper’s thumbs should point.

## How to play

You have six deliveries to take one wicket. Hit the stumps, get a catch or trap the batter leg before wicket.

- **← / →** angle the seam for outswing or inswing.
- **↑ / ↓** change the spin for more bounce or a lower skid.
- **On a phone** drag sideways or vertically. Steering stops when the ball pitches.
- **Replay** lets you scrub through a delivery from the side. Press **P** to pause during play.

## Run it locally

Use Node.js 22.23 or later and a browser with WebGL 2.

```sh
npm ci
npm run dev
```

Run `node check.js` for the simulation tests. Run `npm run export` to build the standalone game and motion viewer in the parent directory.

If you’re curious about how it works, start with [the ball physics and batter memory](sim.js), [the bowler’s action](bowler.js) or [the catching rigs](catching.js). The game uses Three.js, procedural animation and Web Audio. The spin and bounce are tuned for play.

[Development notes](DEVELOPMENT.md) · [Asset credits](ASSETS.md) · [Version history](https://github.com/Kar-Ma/swing-and-a-miss/releases)
