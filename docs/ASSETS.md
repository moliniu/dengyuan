# 灯渊 · 美术与音频来源

本项目的图像由 OpenAI 内置图像工具按本作的设定生成。参考图仅来自同一项目。文件名对应实际使用的原图。画布按 `src/art.js` 中的矩形和少数轮廓遮罩即时取帧，粒子、武器角度、房门、地印预警和界面在运行时绘制。没有导入外部游戏的角色、地图或音轨。

两段循环音乐和两份音效素材来自 **Sound**。首领出现时切换音乐，清房后切回探索曲。短音效基于原始 WAV 的实际音量与时间分布截取，片段起止、缩放与淡入淡出见 [slice_audio.py](slice_audio.py)。播放时，部分相近动作复用同一片段并调整速度和响度。下方保留的是生成输入，实际剪辑范围以脚本为准。原始 WAV 可在 assets 中找到，docs 中的同名 dat 为生成时留下的辅助数据，独立游戏不依赖这些文件。

## 美术文件

| 文件 | 用途 | 本项目参考图 |
|---|---|---|
| [cover.png](../assets/cover.png) | 标题背景与绯灯的形象 | — |
| [title.png](../assets/title.png) | 中文题字 | — |
| [cast.png](../assets/cast.png) | 三名旅人、蛙商与八种普通怪物 | — |
| [stride.png](../assets/stride.png) | 三名旅人的行走与进攻姿态 | cast |
| [attack.png](../assets/attack.png) | 怪物的攻击姿态 | cast |
| [props.png](../assets/props.png) | 三位首领、宝箱、泉水、石柱和可破坏物件 | — |
| [rage.png](../assets/rage.png) | 首领蓄力与狂怒形态 | props |
| [items.png](../assets/items.png) | 武器、护甲、饰品、药瓶、金钱、提灯与闪避图标 | — |
| [boons.png](../assets/boons.png) | 十六种祝福 | — |
| [seals.png](../assets/seals.png) | 三种地印的暗态和激活态 | — |
| [moss.png](../assets/moss.png) | 苔灯遗迹 | — |
| [frost.png](../assets/frost.png) | 寒月藏阁 | moss |
| [kiln.png](../assets/kiln.png) | 焚星熔宫 | moss |
| [market.png](../assets/market.png) | 蛙商 | moss |
| [spring.png](../assets/spring.png) | 灵泉 | moss |
| [vault.png](../assets/vault.png) | 宝库 | moss |
| [dawn.png](../assets/dawn.png) | 日出结局 | cover、cast |

## 美术生成记录

### cover.png

原始输出 `exec-effd2601-b4c3-4cd6-973a-c5fa1af10be7.png`

```text
Create a magnificent finished full bleed, very wide 16:9 landscape PIXEL ART TITLE SCREEN BACKGROUND for a premium original indie action fantasy roguelite, no interface, NO LETTERS OR TITLE ANYWHERE. Major art direction: meticulous hand-placed clusters of sharply square visible chunky pixels (art at 550x310 nearest-neighbor enlarged), limited jewel tone midnight ink palette, beautiful atmospheric perspective in stepped layers. No vector gradients, no blur or anti-aliasing, zero realism. A magical, wistful and adventurous nocturnal scene with a bold graphic silhouette and jaw-dropping sense of scale.
Composition is crucial. Reserve the leftmost 40 percent as a shadowy very dark blue-black, low contrast space for my title and menu, framed only by overhanging ancient temple rocks, heavy chains, foliage and intermittent pinprick orange fireflies near its outer edges, organic transition. The entire focal action occupies the RIGHT 60 percent. Viewed from low, from behind and slightly from side, a small brave chibi traveler in an oversized deep navy pointed cat-eared hood, wearing a BONE WHITE fox mask with two pointed ears and a single large amber-lit eye visible in side profile, short dark armored boots, broad ragged vermilion red scarf with two long red-orange tails flowing dramatically to the RIGHT, an ornate sheathed sword at waist. Place traveler LARGE in right foreground with feet at 82 percent image height and tip of ears at 37 percent height, at x=71%. Traveler faces LEFT into the abyss, holding up a beautiful bright square brass lantern with a golden yellow flame that throws strong warm amber edge light onto their mask and cape. Traveler stands on a projecting broken moss-covered ancient stone ledge almost suspended over a vast bottomless gorge. Small glowing orange wildflowers, embers, trailing ivy, blue grass, tiny broken gravestones and rubble detail foreground at bottom right.
Far in the deep background a monumental half-ruined many tiered East Asian pagoda citadel with dozens of tiny lit amber windows is perched over a ghostly turquoise waterfall chasm, flanked by distant bridges, layer upon layer of jagged spirelike mountain ruins and dangling chains. A giant intensely luminous pale mint full moon behind the pagoda, slightly right of center, in upper third, against a radiant saturated cyan-teal sky, broken pixelated sweeping clouds, tiny flocks of birds. Nighttime. Exquisite rim lighting. Make the orange and red and turquoise really pop amid the deep indigo shadows. Pixel art masterpiece. ONE SINGLE IMAGE. No frame, no borders, no lettering, no numbers, no UI.
```

### title.png

原始输出 `exec-e16d460e-fd64-4772-95c0-cd955bfefe7c.png`

```text
The logo of an original high-budget Chinese pixel art adventure video game. Just the two Chinese characters "灯渊" EXACTLY using Simplified Chinese, horizontal left to right, filled with warm glowing ivory-white ink, flowing into pale golden at the lower tips. Big powerful expressive Chinese BRUSH CALLIGRAPHY, broken sweeps and bold confident flying strokes, meticulously crafted pixel art with hard-edged chunky stairstep square pixels instead of smooth curves. Extremely legible, heroic and graceful. Precise stylization, ivory with golden ocher highlights, some dark burnt orange shaded extruded depth under strokes, and a very dark navy thin outline for contrast on a dark background. Subtle fire flicks on the first stroke of 灯. A small beautiful glowing red pixel art lantern with gold tassel hanging down directly from the terminal right stroke of the last character 渊 as part of the wordmark. Daring, striking, stylish, playful and highly polished. Horizontal composition with the two glyphs close together, isolated on a completely TRANSPARENT BACKGROUND. No brush background, no frame, no ribbons, no border, no base, nothing behind the lettering, no other symbols or words, no English. Just 灯渊. Wide landscape aspect ratio.
```

### cast.png

原始输出 `exec-0665484f-2293-4211-ba61-098250d3f8fb.png`

```text
A production 2D PIXEL ART game asset sprite sheet for a top-down dungeon action RPG. Wide 4:3 rectangle. Fully transparent background with transparent gaps. Exactly 12 isolated large character sprites positioned in a strict uniform grid of 4 COLUMNS and 3 ROWS (four across, three down), one full body centered INSIDE each imaginary square cell, with generous even 15 percent empty margins around each sprite. NO visible grid lines, NO labels or text, NO other icons, NO platforms, NO ground shadows. Each sprite is standing facing toward the camera and a little towards the right, with large readable silhouettes, head bigger than body, feet showing. Classic Japanese fantasy 32x32 pixel sprite look enlarged nearest neighbor, very crisp square pixel edges, clustered shades, shiny 3-tone highlights, bold near-black continuous outline around every character, strongly saturated jewel tones. Cute, fierce, memorable. Consistent chunky pixel scale. Focus on clean simple shapes.
Read left to right:
ROW ONE, four unique allied heroes: 1. Signature lantern knight, small dark midnight navy cat-ear hood, beautiful IVORY WHITE pointed eared FOX MASK covering entire face with two black eye shapes with glowing amber eyes inside them, a red forehead marking, crimson red long scarf flowing left, little dark tunic, belt and boots, EMPTY-HANDED. 2. Pale mint-white-haired witch with an oversized indigo wide brim pointed hat with gold trim and a purple crystal, amethyst cape, empty hands. 3. A chubby rust-orange armored raccoon ranger with striped furry tail, moss green hooded cloak, brown leather boots and ears sticking out, empty hands. 4. Friendly wandering merchant toad with green face under woven golden conical straw hat, smiles with a large rolled-up backpack and tiny round spectacles.
ROW TWO, four hostile dungeon monsters: 1. Round emerald green slime with furious gold eyes, tiny leaf sprouting on top. 2. purple bat with outstretched violet wings, two fangs, and fierce scarlet eyes. 3. Cursed bone-white skull skeleton warrior in broken steel helm with red eyes and raised cleaver. 4. red-orange flamelike one-eyed imp with two curved horns and menacing long claws.
ROW THREE, four different hostile dungeon monsters: 1. Hooded amethyst purple faceless cultist with luminous lilac eyes holding a floating magic orb. 2. Blue grey stocky boulder golem with big rock fists and glowing jagged turquoise cracks. 3. Huge dark red and black beetle with spiked shell and golden mandibles. 4. A floating icy aqua spectral jellyfish with pale cyan ghost fire tentacles, angry eyes.
Maintain all twelve centered on their separate invisible grid cells. No sprite touching any other sprite. No items outside the sprites. Transparent background.
```

### stride.png

原始输出 `exec-df40ba95-e00c-4a4c-9da1-9ff4cc96e48e.png`

```text
Use the attached fantasy sprite sheet ONLY for the design of the first THREE heroes in the first row. Create the animation frames of those 3 heroes in a new sprite sheet. Same consistent pixel art style, colors, chibi head-to-body ratio, facial details, and proportions. Keep their designs identical. Landscape 4:3 ratio image. Strictly FOUR columns and THREE rows, FOUR different animation poses across EACH row for ONE character, exactly TWELVE evenly spaced complete sprites. No visible grid. Each subject is entirely inside its own square tile with sufficient 12% transparent margin on all sides and consistent head size and foot baseline. Fully transparent background, no text or floor or shadows, empty hands, no weapons or props, no magic or trails.
First row of four = four poses of JUST the navy cat-eared hooded hero with bone-white fox mask, glowing amber eyes, red forehead mark, crimson red scarf streaming to the left, belt and boots.
Second row of four = four poses of JUST the mint-white haired violet-hatted purple witch.
Third row of four = four poses of JUST the orange raccoon ranger with green hood, striped tail and brown boots.
All sprites are facing RIGHT (not left), 3/4 front-side view, both eyes clearly visible. Same precise pose order for each row:
Column 1) running to the right, front leg far FORWARD back leg stretched behind, right arm behind, left fist pumping in front of chest. Horizontal momentum. Column 2) mid-stride passing pose where feet briefly come together and both elbows bend. Column 3) running with legs in OPPOSITE stride from column 1, rear leg stretched forward and front leg kicks back, arms pumping in opposite direction. Column 4) low crouched ready-to-attack lunging pose with right hand thrust forward for striking. Strong punchy motion, scarf / hair / tail trailing behind them. Clusters of square chunky pixels, dark pixel outlines. No clipping or overlapping. This is a clean grid of distinct run cycle poses. No fourth character, no enemies, no weapons.
```

### attack.png

原始输出 `exec-4e0ace47-302b-4072-ac2c-26103fe959e2.png`

```text
Use this 4 by 3 sprite sheet as a design reference. Draw the monsters ONLY. Create a single new sprite sheet of these same EIGHT MONSTERS while attacking, in the same cute Japanese fantasy action game chunky pixel art, bold near-black outlines, saturated jewel tones and specular highlights. Landscape 2:1 aspect ratio image. Strictly FOUR columns by TWO rows, eight different enemies in a 4x2 grid. One centered enemy with clear separation and some transparent padding inside each square. Transparent background. No grid lines, no lettering, NO player characters, no extra objects, no ground shadows. Each enemy should keep exact original design but show a clearly different action pose, visible attack mode. Same order as reference excluding heroes:
ROW 1: 1. The green slime with leaf sprouts in an angry squashing pose, opening a big mouth showing a pair of white fangs, lunging. 2. The red eyed purple bat with its wings flapping downwards, fangs bared. 3. The angry white skeleton warrior with steel helmet, opening its mouth and raising its cleaver over its head ready to strike. 4. The orange fiery imp with a single big glowing eye, bright flame and curved dark horns, both claws up in the air.
ROW 2: 1. The hooded faceless purple mage with glowing violet eyes, raising both hands over his head to channel purple orb. 2. The bulky gray rock golem with glowing turquoise cracks and both massive fists raised high over its head. 3. The burgundy red spiky insect with yellow mandibles WIDE OPEN preparing to charge, facing slightly toward the camera. 4. The luminous icy blue spectral jellyfish, all its tentacles extended outwards.
Consistent head shape, body size and proportions for each creature as in source. Eight sprites only. Aligned to a uniform 4x2 square grid, fully visible, no cropped edges. Genuine transparent canvas.
```

### props.png

原始输出 `exec-59d2777c-51ae-45ce-8c93-c10db9f334ab.png`

```text
Production-ready 2D pixel art video game sprites for a top down fantasy dungeon crawler RPG on a TRANSPARENT background. Exactly TWELVE individual sprites arranged in a 3 COLUMN by 4 ROW strict invisible grid, portrait image aspect ratio 3:4. All sprites centered within their own imaginary square cell, 12% transparent empty space along each edge of cell. No objects touching. Bold near black outline, chunky square pixels, detailed luminous colors, highlights, chibi style, 16-bit retro Japanese action game style. Crisp clearly defined pixel art, each sprite is a complete low-resolution 64x64 pixel asset enlarged nearest-neighbor. Front facing, top down 3/4 view with feet visible. No grid lines, no labels, no interface, no shadows or floor underneath. Each of 4 rows contains THREE distinct sprites left to right.
Top row: three spectacular large dungeon monster bosses, cute and deadly with terrifying big eyes. 1. A massive hulking moss-covered ancient stone temple guardian gorilla idol with huge block fists and glowing yellow eyes, golden ornaments and a tree sprouting from head. 2. A flying skeletal owl ice sorcerer with huge open frozen wings and glowing cyan eyes, purple wizard robes, spiky crown of frost. 3. Giant angry samurai demon king, spiky black armor, fiery crimson flowing hair, two enormous golden horns and flaming greatsword, red glowing eyes.
Second row: 1. Closed brown treasure chest with thick shiny gold trim and lock. 2. Open version of same treasure chest with a pile of glowing gold coins. 3. Little round ancient stone fountain with pool of turquoise glowing water.
Third row: 1. Broken mossy bluish square stone pillar stump in ruins. 2. Cluster of sharp purple ice crystals and blue rocks. 3. Pile of black obsidian boulders with glowing orange magma cracks.
Bottom row: 1. Wooden crate with iron corners. 2. Purple glazed breakable clay vase. 3. Red explosive barrel with skull on front.
Very bold and readable, strong, saturated colors. No background or floor, only 12 different sprites aligned in three columns and four rows.
```


### rage.png

原始输出 `exec-87d74dfa-c5de-442f-a155-e2d1b0166882.png`

```text
Design a matching sprite sheet for a premium top-down 16 bit fantasy video game. Use the THREE BOSS MONSTERS in the top row of my reference, and only those 3 characters. Show their battle poses and evolved, enraged second phases. Landscape 3:2 aspect ratio, an evenly aligned strict invisible grid of exactly THREE columns, TWO rows, SIX enemy sprites in total. Identical pixel art style to reference, high detail cute but fierce chibi proportions, slightly top down and front-facing, bold near-black pixel outlines, hard edged square pixel clusters. Full body standing, complete sprites with room to spare, 12 percent transparent margin inside every square. No backgrounds, no text, no ground, no extra elements. Actual transparent PNG background, no blending or touching between sprites.
Row one: the same 3 bosses as the original image, in NEW windup poses just before unleashing their attack. 1) Mossy blue stone temple idol gorilla with golden rings and green foliage, both massive fists raised above its head, golden eyes and roaring mouth aglow. 2) Skeletal ice wizard owl with icy crown, glowing icy blue eyes and white wings, now wings swept inwards and downward as if diving, holding a glowing frost orb. 3) Enormous red haired horned samurai demon king with black armor, preparing to strike with a curved glowing orange greatsword raised high, mouth roaring.
Row two: their three evolved phase two forms in an enraged battle stance, same silhouette but more striking, crackling with power. 1) Temple stone gorilla with a huge crown of autumn orange maple leaves and glowing golden runes and massive fists. 2) Skeletal sorcerer owl with its wings outstretched, now saturated violet purple ice feathers with a brilliant magenta glowing eye and ghostly white skull. 3) Final terrifying horned demon samurai now with brilliant white flaming mane, fierce glowing orange eyes, gold armor over crimson and black and two flaming broadswords. Full fierce action poses, developed designs faithfully based on reference. Only 6 boss sprites completely isolated, no other characters or items outside the figures.
```

### items.png

原始输出 `exec-41fbca8e-00f5-480f-8684-8bbc93647a5a.png`

```text
A production video game INVENTORY ICONS SPRITE SHEET. Square image with exactly TWENTY FIVE distinct icons in a perfectly aligned UNIFORM FIVE COLUMN by FIVE ROW INVISIBLE GRID. Each item floats completely isolated in the middle of an equal sized square cell with GENEROUS transparent padding so no sprites touch. All items roughly same size. Transparent background. Bright saturated classic Japanese 16-bit action RPG pixel art style. Very distinct pixelated silhouettes, 3-5 tones per hue, bright specular highlights, bold continuous near-black pixel outlines, charming detailed fantasy game treasures. Clean crisp chunky pixels. Single object per cell. NO characters, NO text, NO gridlines, NO frames, NO backgrounds, NO plates or icon containers. Each item fully visible.
Reading across from left to right:
ROW 1: silver short katana sword with red hilt diagonal blade tip to upper right; gold and turquoise crescent boomerang; archer's wooden recurve longbow with nocked arrow; huge steel battle axe with red grip; long silver spear with red tassel.
ROW 2: chunky wooden crossbow; glowing swirling orange fireball; bright violet lightning bolt; icy light blue crystal shard; blazing falling red meteor.
ROW 3: glowing purple vortex; bright ivory sunburst with gold rays; armored iron breastplate; white feathered green cape; royal blue wizard robe.
ROW 4: forest green armor with ivy; crimson fang pendant; yellow amber ring; interwoven red and cyan double jade pendant; golden star on dark blue charm.
ROW 5: health potion glass flask filled with bright RED liquid and cork stopper; blue mana potion flask; fat shiny gold coin; flaming golden Chinese lantern; pair of winged boots with cyan speed trail.
Carefully align 5 by 5 as a game ready grid with clear space between all icons and equal width and height cells. Transparent background.
```

### boons.png

原始输出 `exec-618e0d3e-6ab4-46d1-91d9-fc4dab5ef17e.png`

```text
A game-ready pixel art video game ABILITY ICON SPRITE SHEET. Square image with exactly SIXTEEN different standalone icons centered on an invisible, perfectly regular grid of FOUR columns by FOUR rows. One isolated icon per square cell occupying approximately 72% of the cell width, generous transparent padding on all sides, no overlap. Bold, high-contrast, saturated, hand-crafted retro fantasy 16-bit Japanese action role-playing game icons. Each sprite has crisp oversized chunky square pixels, a solid near-black stair-stepped pixel outline, 3–5 vibrant shades per hue and brilliant white specular highlights. Highly legible at 36 pixels tall. No characters. NO text, NO backdrop, NO labels, NO gridlines, NO card frames or boxes. Transparent background with only the sixteen bright compact icon silhouettes. 
ROW 1 from left to right: 1 two silver crossed Chinese sabers with red grips; 2 a sparkling ruby red heart with leafy green sprouts; 3 a cyan lightning rune flashing from a thick open magical book; 4 a dense diagonal volley of THREE golden arrows with red feathers.
ROW 2: 1 a bright blue water droplet in a miniature fan of water splash; 2 a red glowing eye inside a golden crosshair; 3 a pair of lustrous green feather wings; 4 a cluster of three red and yellow flames rising from an exploding orange ring.
ROW 3: 1 two violet echoing half moons side by side with twinkle stars; 2 a red vampire blood drop enveloped by two purple bat wings; 3 a blazing orange boot with red flame trail; 4 silver tower shield featuring a blue mountain.
ROW 4: 1 a small gold-orange magical fox made of fire with a swooping tail; 2 bright blue six-pointed ice snowflake shattering; 3 three light green sharp curved blade wind streaks; 4 a golden radiant phoenix bird rising up with wings open.
STRICT 4x4 invisible grid, four evenly-spaced icons across each row, deliberate blank space between all icons to enable sprite extraction, readable silhouettes. Perfectly flat orthographic. Transparent.
```

### seals.png

原始输出 `exec-1026fdcf-be13-4071-9d39-09dab9020814.png`

```text
Create a transparent 2D game sprite sheet of SIX floor pressure plates for an original 16-bit Chinese folklore dungeon action RPG. Wide landscape sheet aspect ratio 3:2, exactly THREE equal columns and TWO equal rows, perfect invisible square grid. Each sprite sits alone in the center of a square cell and has a clear transparent margin on all sides, no touching or overlap, consistent size. Each plate is a low flat, completely top-down stone disk set into the ground. Its silhouette is a perfect circle with chunky, solid dark pixel outer edges. No perspective, NO side thickness. Strong colorful 32-bit era RPG item pixel art, chunky pixel steps, compact clean design, unmistakably pixelated. High contrast and legible at 64x64. Eastern temple motifs with subtle gold trim on dark stone. Only the six separate disks. Absolutely no text or lettering, no shadows or glows extending outside the outer rim, no floor texture behind them, no characters, no frames or UI.
TOP ROW: three unlit stone disks. At left a mossy cool dark blue stone ring inlaid with a large simple dull green sprout motif, with three broad leaves. At center a dark blue jade stone ring inlaid with a big icy pale blue six arm snowflake symbol. At right a dark obsidian ring inlaid with a large dim copper orange flame symbol.
BOTTOM ROW: same three disk designs in the same exact order, activated with their symbols lit to brilliant luminosity, their rings with fine color cracks from within. Left a brilliant emerald luminous three-leaf sprout disk. Center a brilliant cyan white six-arm snowflake disk. Right a brilliant orange gold flame disk.
Three aligned floor disks per row, two rows, exactly six complete round sprites. Transparent canvas. Keep generous padding on edges.
```

### moss.png

原始输出 `exec-bf2089cf-0dae-4789-bcc4-dfca68a966e7.png`

```text
Draw the entire playable level background for a premium indie 16 bit pixel art top down dungeon crawler video game. EXTREMELY WIDE 16:9 landscape. One SINGLE RECTANGULAR ROOM fully visible filling the entire frame straight on. Strict orthographic, looking DOWN like a tile map, NOT isometric, NO horizon line, perfectly straight walls parallel to frame edges. A BIG empty unobstructed stone tiled fighting arena with fully enclosed low stone walls on all four sides. The floor must cover nearly the whole image, from x=6% to 94%, from y=16% to 92%. Narrow strip of surrounding walls visible only at the extreme edges, no black border. Include FOUR passage openings centered on the four sides: ornate recessed open arched door with pitch black interior at TOP MIDDLE of the back wall centered at x=50% framed with a small golden diamond emblem and a pair of warm glowing flaming torch sconces on either side, at the very bottom center a matching gap in the front wall with short stairs downwards cut off by the canvas edge. Both thin side walls have short stone pillars flanking open door gaps at exact mid-height. Door widths about two floor tiles. Absolutely nothing blocking the playfield. 
Atmosphere: first floor, ancient underground moss shrine, deep dusky desaturated blue slate floor made from large WORN UNEVEN SQUARE FLAGSTONES in varied muted navy blue-grey shades (about 20 columns wide) with dark thin seams, subtle cracks, a few scattered small pebbles, a delicate weathered circular geometric rune medallion carved flush in the exact center almost invisible. Gorgeous highly detailed ancient carved temple walls dark blue stone bricks accented with hanging vines and rich emerald green moss and tiny yellow flowers, little torch flames in iron braziers and warm orange-red light at corners and either side of top door, pools of amber light against the walls, trailing ivy and roots around the outside, little cyan glowing mushrooms. Midnight blue shadows at edges, evocative fantasy atmosphere, rich lighting. High-end detailed but CLEAN retro pixel art style, distinct crisp square pixels, clustered shapes and highlights, limited color palette. Quieter, even midtone low contrast floor for gameplay. 
Environment only! No people, no enemies, no characters, no sprites, no objects, no UI, no text, no logo, no treasure, no large obstacles on the floor. NO perspective, NO diagonal walls, NO ceiling. The four walls run along the four edges of the image. Full bleed game background.
```

### frost.png

原始输出 `exec-6c517027-5088-4a8a-a061-2e472ac00f81.png`

```text
Re-skin this 16:9 pixel-art RPG arena to a totally new second level: the sunken ice archive, haunted by moon spirits. PRECISELY KEEP THE SAME GAMEPLAY GEOMETRY AND FRAMING AND PIXEL ART STYLE, all four openings their exact position, tiles size, wall thicknesses and floor area. Transform visual theme across all tile surfaces: deep indigo midnight-blue and grey-violet stone floor with little icy cracks, slightly different geometric tiles in back wall, snow and frosty icicles and pale cyan crystals taking the place of vegetation, blue and amethyst glowing ghost flame braziers instead of orange, small details of snapped chains, skulls and bones at the edges, a decorative guardian owl head carved above top stone doorway. In the floor at center a SUBTLE dark circular engraved snowflake different from the reference design. Everything crisp 16-bit pixel art, rich atmospheric lighting at the perimeter. Relatively dark unobstructed low contrast playfield with empty floor. No enemies, no interface, no text. NO objects scattered in the playable area. Preserve aspect ratio. Floor extends from x=5% to 95%, y=15% to 89%. Four door openings at middle of each side MUST BE IN SAME POSITIONS.
```

### kiln.png

原始输出 `exec-8fdc9158-d401-40f2-8ed2-0028b56585a5.png`

```text
Re-skin the entire 16:9 pixel-art RPG arena as the last level in an original action RPG: The Abyssal Ember Kiln. PRECISELY KEEP THE SAME GAMEPLAY GEOMETRY AND FRAMING AND PIXEL ART STYLE, all four openings their exact position, tiles size, wall thicknesses and floor area. Change theme completely across all surfaces to Japanese volcanic forge fortress made of charcoal black iron and deep oxblood-red brick walls, at outer edge molten lava lighting and burning coals, snapped golden chains, grim brass horned skull ornaments, red and gold banners hung instead of any vines or greenery. At top center an intricately ornamented horned dragon archway with black open doorway. Flanking it and in the corners blazing tangerine forges. The floor is made of worn DARK muted slate with a few dim maroon cracks and very few embers, at floor center a subtle dark round engraved three-spoke sun symbol carved flush on floor. Gloomy, dramatic, rich vibrant orange red accents against charcoal and blue-purple shadows. No objects on floor. Keep floor quiet, neutral and low contrast for playability. Masterful 16 bit pixel art. No text, no UI, no characters. Same aspect ratio. Floor extends from x=5% to 95%, y=15% to 89%. Four open door openings at middle of each side MUST BE IN SAME POSITIONS.
```


### market.png

原始输出 `exec-53e7936f-5066-4980-8081-ad6cacd3ed29.png`

```text
Re-skin this 16:9 overhead pixel art dungeon room as a beautiful cozy fantasy MERCHANT SHOP interior, a hidden wandering bazaar room in a Japanese-influenced lantern world. KEEP EXACTLY the four doors in middle of each side and the top-down orthographic floor geometry of the reference. Top edge wall is decorated with an exquisitely detailed golden ocher and red striped merchant awning over little wooden potion shelves, packed tiny books, scrolls and bottles and glowing red lanterns, a carved stone merchant frog logo on the top center above the open door. Replace outer corner vines with hanging red & golden tassels, strings of brass coins, cloth, little rice sacks and small props. Warm orange torches lighting. Bottom edge and very thin side walls dark wooden planks with brass and rich trading outpost decor, gap at exact center of each edge. Rest of the space is a flat EMPTY unobstructed walkable rustic warm deep brown horizontal wooden floor, large beautiful intricate deep red rug with golden traditional geometric embroidery and diamond on the EXACT CENTER of the floor centered x=50% y=51%, about 32% image width and 42% image height. This is where I will insert my merchant sprite later, so leave the entire floor EMPTY. No characters or people or animals, no icons, no writing, no interface, no text, NO obstacles in the playfield. All objects only on walls. Exquisite strongly pixelated high end fantasy RPG art with dark blue-purple shadows and bright amber highlights and beautiful lighting, same crisp pixel art style as the reference. Surrounding walls only at edges, open walkable rectangle x5%-95% y15%-89%. Keep ALL FOUR doorways at exactly the same positions and sizes. No other exits.
```

### spring.png

原始输出 `exec-4cd6369f-fd2e-4122-ba54-b6b09b84caa2.png`

```text
Re-skin this 16:9 pixel art action RPG dungeon room into a hidden sacred SPRING SANCTUARY in a secret underground forest. Preserve the exact same top-down orthographic layout, framing, low wall thickness, four entrances and floor proportions. The room should look truly enchanting, alive like a secret oasis. Replace the little vines along the edges with lush thick hanging emerald leafy plants, pink wisteria and cherry blossom branches around the outer walls, little cyan mushrooms, fireflies, blue lanterns and two stone fox shrines flanking the top central doorway. Small narrow pools of glowing turquoise spring water with lily pads along the SIDE EDGES and bottom corners ONLY. Magical bright turquoise and emerald green light at the edges, hints of pastel pink. Keep the entire middle of the image as a clear open floor: worn bluish teal square flagstones cross the whole room with small plants between, a few scattered cherry petals, and a big round lily flower motif carved FLUSH into a circle centered on the ground where I will insert my fountain later. All walking area is clear open space. Crisp detailed retro 16-bit pixel art. NO actual fountain. NO OBJECTS on floor. No people, no creatures, no text, no UI and no signage. Crucial: walking area is a flat EMPTY rectangle from x=5%-95%, y=15%-89%, walls are thin on edges with all FOUR openings in exact same locations centered on each side of the arena as in the reference. Beautifully detailed and luminous.
```

### vault.png

原始输出 `exec-c5f7ccfa-ac3b-4cfb-8530-3d827b99f6ef.png`

```text
Re-skin the reference 16:9 pixel-art RPG arena into a sumptuous hidden imperial GOLD TREASURE VAULT of an underground lantern pagoda. Keep PRECISELY the geometry, orthographic top-down view, walls as thin as in the original and four exits centered on each side. Exact same floor space, same scale. In the extreme corners and against the thin wall edges ONLY, little mounds of bright gold coins, a few urns, rubies and amethyst crystals, gold chains, ornate East Asian bronze architecture, dark indigo stone walls with triumphal gilt key-pattern carvings, golden lanterns and braziers providing warm atmosphere. Two carved dragon heads in relief either side of the top door. Rich gold against midnight indigo and muted plum, palette of royal purple, brilliant golden highlights. The entire middle is quiet, low contrast walkable dark amethyst-purple tiled floor with small delicate brass line inlays. A concentric geometric octagonal gold crest and lattice pattern engraved flush in center, exactly x50% y51%, on the ground where I will add a treasure chest sprite afterwards. NO chests anywhere, NO actual chest in the image, no people, characters, creatures or text or UI. No props on playfield. Pixel art masterpiece in classic Japanese 16-bit style. Empty floor extends from 5 to 95% of width, 15 to 89% of height. Keep the FOUR exit gaps in the exact same positions.
```

### dawn.png

原始输出 `exec-009c4c05-c149-41e5-afab-9e929bd73709.png`

```text
Create a unique, joyful VICTORY ending illustration, cinematic ultra wide 16:9 pixel art for the same original game as the first reference. Show this cliff and this same spectacular fantasy kingdom of ancient Chinese pagodas on high arches, but when the game is WON. After a long night the sky has turned a breathtaking luminous peach, rose and honey sunrise, thousands of golden lit windows, ropes of lanterns, tiny brilliant orange flying paper lanterns ascending, luminous turquoise waterfalls glowing with golden reflections. Fluffy clouds streaked with pink. Shafts of golden light. Blossoms and flowers frame the cliff. A magnificent warm and emotional scene of homecoming at dawn. Premium evocative atmospheric high detail retro 16-bit widescreen pixel art with visible square pixels and clear dark silhouettes, matching the first reference.
CRUCIAL COMPOSITION: keep the LEFTMOST 43% of the image as DARK negative space in the shadow of a massive tree covered in vines and a dark ruined stone gate overhang which opens into the vista, low contrast deep cool violet-blue shadows, no figures or focal points on the left. Later this area will be covered by a results panel, do not draw any panel or dark rectangle. Put the luminous pagoda castle and the radiant rising sun around x=64%, y=28%. In the RIGHT foreground specifically in x=54% to 98% and y=45% to 88%, put THREE chibi adventure companions on the cliff, happy, mostly seen from behind as they look out, close together. Their character designs are exactly the first three designs in the TOP ROW of the second reference image (ignore all other sprites and never include the frog or any monsters). The little raccoon archer with the large striped fluffy tail, green hood and a bow, is sitting to the left of the fox adventurer. In the center of this group the dark navy fox-eared hood and crimson flying red scarf, white fox mask in side profile, carrying a single ornate glowing golden lamp in one hand just like the first reference. At the right is the pointed-eared white-haired witch with an oversize purple pointed hat with a gold rim and a purple cloak. They are all looking out together in wonder. Strong silhouettes rim-lit in gold, wind blows the scarlet scarf to the right, vibrant amber light along the cliff. They are reunited. Make the three adventurers large, expressive, and very readable despite the detail. 
Full bleed LANDSCAPE 16:9. No text, no glyphs, no logo, no interface, no frame. One scene only.
```


## 音频生成记录

### 探索与普通战

[music.wav](../assets/music.wav)　·　Sound 任务 `audiogen_6b2b7572662e17657263f38b4e9d5d6c`

```json
{
  "seconds": 80,
  "caption": {
    "description": "Leaping lanterns in the ruins. An original looping instrumental videogame soundtrack for exploring and fighting in a mysterious underground temple in a modern pixel-art action roguelite. Immediately a driving but soft mid-tempo plucked Chinese lute ostinato over deep clean bass, atmospheric airy pad, understated taiko and wooden clacks, playful pentatonic bamboo flute phrases and distant glassy bells. Engaging, cool and mysterious with a lilting lead theme, not too busy so as to leave space for sound effects. Warm polished modern game production with retro synth details. Consistent energy and volume, full groove until the end designed to loop seamlessly. Instrumental only, absolutely no voices.",
    "genres": [
      "soundtrack",
      "electronic",
      "fantasy"
    ]
  }
}
```

### 首领战

[boss.wav](../assets/boss.wav)　·　Sound 任务 `audiogen_6b2b77dba44d3c8de671ae007898ee15`

```json
{
  "seconds": 62,
  "caption": {
    "description": "Original looping battle theme for a pixel dungeon game's boss fights in a cursed ancient Chinese city. Urgent rhythmic and exciting deep taiko drums, crisp snare rhythm, staccato erhu and dramatic sharp plucked pipa racing against driving distorted synth bass, high soaring woodwind tune and rhythmic swordlike cymbal accents. A memorable fast melodic 16-bit videogame boss soundtrack in a polished contemporary orchestral arrangement with a touch of crunchy chiptune. No vocal sounds, no chanting or speech, no ambience. Starts immediately, consistent intensity, continuous for looping, clear mix."
  }
}
```

### 动作音效素材

[sfx.wav](../assets/sfx.wav)　·　Sound 任务 `audiogen_6b2b75b4b3b87c748481471ce7e326e7`

```json
{
  "caption": {
    "description": "Sound effects sample library for a fantasy pixel game. Exactly eight short separate different clean isolated game sound effects, one every 1.5 seconds, complete silence in between. First brisk sharp steel blade swish, then crystalline magic energy shot, then a small heavy impact clunk, then a rapid airy dash whoosh, then picking up a gold coin, then a brief wooden chest opening and clack, then a shimmery level up magical sparkle, then a deep monster growl. Each sample very short and dry with a fast attack. Pure effects, no background music, no voices, no ambient sounds."
  },
  "seconds": 12,
  "sections": [
    {
      "description": "Short sword swing whoosh",
      "start": 0,
      "end": 0.8
    },
    {
      "description": "Magic energy shot",
      "start": 1.5,
      "end": 2.3
    },
    {
      "description": "Punch impact thud",
      "start": 3,
      "end": 3.8
    },
    {
      "description": "Air dodge swoosh",
      "start": 4.5,
      "end": 5.3
    },
    {
      "description": "Single gold coin clink",
      "start": 6,
      "end": 6.8
    },
    {
      "description": "Wooden chest clack",
      "start": 7.5,
      "end": 8.3
    },
    {
      "description": "Level up magical sparkle",
      "start": 9,
      "end": 9.8
    },
    {
      "description": "Beast growl",
      "start": 10.5,
      "end": 11.3
    }
  ]
}
```

### 法术与场景音效素材

[magic.wav](../assets/magic.wav)　·　Sound 任务 `audiogen_6b2b77f91a01d2c7f07b9bccb32a311a`

```json
{
  "seconds": 12,
  "caption": {
    "description": "A game sound effect sample pack with eight different one-shot fantasy arcade RPG effects isolated cleanly by 1 second of silence each. Bright clear charming little retro game sounds with immediate punchy attack and defined ends. Very short and satisfying. First sound is a laser-like energy blast, then an electric zap, then glass breaking, then an arrow firing, then a bubble gulp, then an explosion, then a pickup chime, then a rising level up sound. No background, no people, no voices, no backing music."
  },
  "sections": [
    {
      "description": "High sharp fantasy wizard magic missile discharge pew then silence",
      "start": 0,
      "end": 0.8
    },
    {
      "description": "Crackling lightning zap then silence",
      "start": 1.5,
      "end": 2.3
    },
    {
      "description": "Glassy ice shards shattering then silence",
      "start": 3,
      "end": 3.8
    },
    {
      "description": "Wood bow twang and arrow zip then silence",
      "start": 4.5,
      "end": 5.3
    },
    {
      "description": "Bubbly potion gulp then silence",
      "start": 6,
      "end": 6.8
    },
    {
      "description": "Heavy magical fire explosion then silence",
      "start": 7.5,
      "end": 8.3
    },
    {
      "description": "Sparkling bell-like treasure pickup dling then silence",
      "start": 9,
      "end": 9.8
    },
    {
      "description": "Positive level up game notification jingle then silence",
      "start": 10.5,
      "end": 11.3
    }
  ]
}
```

