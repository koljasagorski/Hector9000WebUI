// Draws the pictures on the drinks (media/drinks/*.svg, media/bell.svg, media/vomit.svg) as PNG files with their
// dark edge already in them. The page shows only the PNG files: an SVG with a filter for the edge is drawn again
// and again while the pages move, and that was too much for the Raspberry Pi.
// Needed after every new or changed SVG (all files, or only the ones named):
//   node tools/symbol_png.js [media/drinks/tschunk.svg ...]        needs Playwright with Chromium
const fs = require("fs"), path = require("path"), {chromium} = require("playwright");

const SIZE = 192;               // enough for 12vh on a display of 1600 lines
const EDGE = 0.35 / 12.7;       // 0.35vh of a picture that is 12vh plus the edge on both sides
const COLOR = "#031202";        // --c-B in css/congress.css

const media = path.join(__dirname, "..", "media");
const all = fs.readdirSync(path.join(media, "drinks")).filter(f => f.endsWith(".svg")).map(f => path.join(media, "drinks", f))
    .concat(path.join(media, "bell.svg"), path.join(media, "vomit.svg"));

(async function () {
    const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: SIZE, height: SIZE}});
    const edge = SIZE * EDGE, shadow = (x, y) => `drop-shadow(${x * edge}px ${y * edge}px 0 ${COLOR})`;
    for (const file of process.argv.length > 2 ? process.argv.slice(2) : all) {
        const src = "data:image/svg+xml;base64," + fs.readFileSync(file).toString("base64");
        await page.setContent(`<style>body{margin:0;background:transparent}img{position:absolute;left:${edge}px;top:${edge}px;width:${SIZE - 2 * edge}px;` +
            `height:${SIZE - 2 * edge}px;filter:${[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => shadow(x, y)).join(" ")}}</style><img src="${src}">`);
        await page.evaluate(() => document.querySelector("img").decode());
        await page.screenshot({path: file.replace(/\.svg$/, ".png"), omitBackground: true});
    }
    await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
