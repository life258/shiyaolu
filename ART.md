# 画面与素材记录

本版保留原交接包的剑修、四张场景、标题画、异兽、攻击动作与音乐。原包说明把图像来源记为内置 image_gen 与 Agent Sprite Forge，把配乐来源记为 Sound。旧资产没有附带逐张提示词。天气、战场预警与命中特效由 `paint.js` 在画布上绘制。

## 新增原画

以下七张图使用内置图像生成工具。`route=host-image_gen`，`art_source=host_image`。工具没有返回具体模型版本和 `estimateUsd`。尺寸来自每个 PNG 的文件头。剑修参考帧为 `idle/clean.png`，应龙参考帧为 `boss/clean.png`。

| 文件 | 像素 | 参考 |
| --- | --- | --- |
| [heroes/source/talisman.png](heroes/source/talisman.png) | 1254 × 1254 | 剑修待机帧 |
| [heroes/source/bow.png](heroes/source/bow.png) | 1254 × 1254 | 剑修待机帧 |
| [heroes/source/monk.png](heroes/source/monk.png) | 1254 × 1254 | 剑修待机帧 |
| [heroes/source/runA.png](heroes/source/runA.png) | 2172 × 724 | 符师、弓修、禅武三张立绘，顺序同上 |
| [heroes/source/runB.png](heroes/source/runB.png) | 2172 × 724 | 符师、弓修、禅武三张立绘，顺序同上 |
| [heroes/source/strike.png](heroes/source/strike.png) | 2172 × 724 | 符师、弓修、禅武三张立绘，顺序同上 |
| [boss/ascended.png](boss/ascended.png) | 1254 × 1254 | 应龙原画 |

## 游戏实际使用的帧

符师、弓修、禅武在 `heroes/` 下的编号分别为 1、2、3。每人有待机一帧、移动两帧、攻击一帧。下图按同样顺序排列。向左时水平翻转。应龙二阶段直接使用 `boss/ascended.png`，由游戏缩放并生成受击亮色副本。

![三职业动作帧](qa/heroes.png)

原图使用透明通道。符师的初次底色检查显示，33.7% 的主体颜色接近品红色阈值，超过 0.5% 提示线。复检改用绿色检测，三个角色的立绘均无警告。三张动作合图中的人物越过了部分等分线，直接三等分会切到衣带或武器。按连通区域归属拆分并留边后，逐帧用 Forge 处理，参数为 `--target player --mode player --alpha-hygiene both --background-mode native_alpha --anchor-mode bbox --align feet --single-size 192 --strict-qc`。

[12 张成品帧的检查记录](qa/runtime-frames.json)分别给出文件名、摘要与检查结果。12 张均通过单帧几何检查，输出为 192 × 192。单帧检查不衡量跨帧连续性。移动采用两帧交替，在游戏中保留明显的像素动作节拍。

### 原始合图按等分线检查时的提示

这份表保留原始合图的全部警告和失败项。成品帧已避开等分切图，重新制作时请沿用按归属拆分的方式。检查记录若未提供 files 字段，原图文件见首列。

| 原图 | 工具 | status | id | value | threshold | files |
| --- | --- | --- | --- | --- | --- | --- |
| heroes/source/runA.png | sheet_qc | fail | cross_cell_components | `1` | `0` | 未列出 |
| heroes/source/runA.png | sheet_qc | fail | cross_cell_visible | `1` | `0` | 未列出 |
| heroes/source/runA.png | sheet_qc | warn | boundary_band | `1223` | `0` | 未列出 |
| heroes/source/runA.png | sheet_qc | warn | safe_frame | `3` | `0` | 未列出 |
| heroes/source/runA.png | sheet_qc | warn | faint_specks | `{"floor_px":88271,"detached_components":11}` | `0` | 未列出 |
| heroes/source/runA.png | process | warn | source_edge_touch_frames | `[[0,1],[0,2]]` | `[]` | 未列出 |
| heroes/source/runB.png | sheet_qc | warn | safe_frame | `3` | `0` | 未列出 |
| heroes/source/runB.png | sheet_qc | warn | faint_specks | `{"floor_px":48486,"detached_components":13}` | `0` | 未列出 |
| heroes/source/strike.png | sheet_qc | fail | cross_cell_components | `2` | `0` | 未列出 |
| heroes/source/strike.png | sheet_qc | fail | cross_cell_visible | `2` | `0` | 未列出 |
| heroes/source/strike.png | sheet_qc | warn | boundary_band | `2030` | `0` | 未列出 |
| heroes/source/strike.png | sheet_qc | warn | safe_frame | `3` | `0` | 未列出 |
| heroes/source/strike.png | sheet_qc | warn | faint_specks | `{"floor_px":70592,"detached_components":18}` | `0` | 未列出 |
| heroes/source/strike.png | process | warn | source_edge_touch_frames | `[[0,0],[0,1],[0,2]]` | `[]` | 未列出 |

## 场地

四张场景均沿用现有图像。前三章补建 Forge 场地数据，青崖台沿用原边界。对四张地图执行了场地校验、导航测试和浏览器预览的路线遍历。每张场景从玩家出生点到六个标记点均能抵达。预览使用半径 16 的调试角色，实际首领的体积与动作另由游戏测试覆盖。

[雨竹林](qa/grove-scene-snapshot.json) · [照月水榭](qa/pier-scene-snapshot.json) · [惊雷云巅](qa/peak-scene-snapshot.json) · [青崖台](qa/ground-scene-snapshot.json)

## 生成提示词原文

### heroes/source/talisman.png

Game asset for a Chinese cultivation pixel action RPG. Use the reference as a peer sprite to match art style, bold dark outline, chunky pixels, head-to-body ratio (~4.5 heads), scale and right-facing side perspective. Draw a different original full-body hero. An adult Chinese woman Daoist talisman adept with a high bound black bun and a small golden crown, a long ink-black ponytail and two fluttering violet streamers trailing left. Her ivory inner robe has a rich aubergine purple wide-sleeved overcoat with lavender hems and a broad purple sash. Black cloth boots. She holds two clearly visible upright rectangular yellow paper charms with a vermilion red squiggle at chest height in her outstretched right hand. Unmasked and focused. No blade, no metal weapon. Exactly ONE isolated standing combat-ready sprite facing RIGHT, both feet fully on the same floor line near bottom edge. Square composition and natural margins on all sides. At 80px display the shape and class must read instantly. Classic hand-placed pixel art, hard-edged stepped color clusters and clear silhouette, high contrast shading, clean outline. No scenery, no base, no glow, no shadow below feet, no particles, no letters, no ground line, no text, no border. Transparent background.

### heroes/source/bow.png

Game asset for a Chinese cultivation pixel action RPG. Use the reference as a peer sprite to match art style, bold dark outline, chunky pixels, head-to-body ratio (~4.5 heads), scale and right-facing side perspective. Draw a different original full-body hero. An adult Chinese woman archer from a mountain sect with a short black ponytail bound with a long gold ribbon blowing left, focused face looking right, forest green hood down on her back, fitted emerald tunic with bronze shoulder armor, leather gauntlets, dark fitted trousers and riding boots, clearly visible leather quiver of white-feathered arrows on her back. Holds a tall recurved brown and gold bow upright ahead of her to the right in a ready stance, bowstring visible, no blade. Exactly ONE isolated standing combat-ready sprite facing RIGHT, both feet fully on the same floor line near bottom edge. Square composition and natural margins on all sides. At 80px display the shape and class must read instantly. Classic hand-placed pixel art, hard-edged stepped color clusters and clear silhouette, high contrast shading, clean outline. No scenery, no base, no glow, no shadow below feet, no particles, no letters, no ground line, no text, no border. Transparent background.

### heroes/source/monk.png

Game asset for a Chinese cultivation pixel action RPG. Use the reference as a peer sprite to match art style, bold dark outline, chunky pixels, head-to-body ratio (~4.5 heads), scale and right-facing side perspective. Draw a different original full-body hero. A tall athletic adult male Shaolin-style martial monk from ancient China, completely shaved bald head, dark thick eyebrows, no facial hair, face looking right. Distinctive vivid saffron-orange broad robe draped over one shoulder, dark navy tied baggy pants, black wrapped boots, bronze forearm bracers, one large dark brown wooden bead necklace, long burnt red waist sash streaming left. Both fists held up in martial guard facing right in a grounded kung-fu stance. No weapon, no sword, no head gear. Exactly ONE isolated standing combat-ready sprite facing RIGHT, both feet fully on the same floor line near bottom edge. Square composition and natural margins on all sides. At 80px display the shape and class must read instantly. Classic hand-placed pixel art, hard-edged stepped color clusters and clear silhouette, high contrast shading, clean outline. No scenery, no base, no glow, no shadow below feet, no particles, no letters, no ground line, no text, no border. Transparent background.

### heroes/source/runA.png

An original 2D pixel game class lineup on transparent background. 3:1 very wide landscape. Draw the THREE DIFFERENT heroes in the three references in order, ONCE EACH, side by side in a single horizontal row, all facing RIGHT. Preserve each exact character design, equipment, proportions, colors, thick dark outline and crisp hand-pixeled style of the reference sprites. All three are in a wide and fast bounding running pose toward the RIGHT. Torso leaning strongly forward, front leg extended far forward to right near the ground, back leg stretched out low and far behind to left. Clothes, ribbons streaming horizontally behind. Talisman woman holds her yellow papers close to her chest. Archer carries her curved bow diagonally with one hand, with quiver still visible. Monk runs with bent fists, one forearm pumping forward at chest height. All full body, isolated, no trails. IMPORTANT equal layout. Left character exactly centered at 1/6 of the image width, middle character at 1/2, right character at 5/6. Each isolated character fits ENTIRELY in their own third with ample empty transparent margins either side. Equal body scale and feet at same baseline. No contact between figures. All feet and equipment visible and inside the image, no clipping. True alpha background, no shadows, no typography, no ground, no scenery, no grid lines.

### heroes/source/runB.png

An original 2D pixel game class lineup on transparent background. 3:1 very wide landscape. Draw the THREE DIFFERENT heroes in the three references in order, ONCE EACH, side by side in a single horizontal row, all facing RIGHT. Preserve each exact character design, equipment, proportions, colors, thick dark outline and crisp hand-pixeled style of the reference sprites. All three are in the mid-stride support phase of a sprint to the RIGHT. Each has one planted foot directly beneath them bearing the full weight, the knee of the other leg sharply folded and heel raised up close to their own rear, elbows bent, torso leaning forward, hair and robe trailing to the left. No split stride! For these very compact poses the feet must be close below the torso. Talisman woman carries her yellow paper charms, archer carries her bow diagonally forward in one hand with her quiver on back. Monk runs with fists clenched and arms pumping. IMPORTANT equal layout. Left character exactly centered at 1/6 of the image width, middle character at 1/2, right character at 5/6. Each isolated character fits ENTIRELY in their own third with ample empty transparent margins either side. Equal body scale and feet at same baseline. No contact between figures. All feet and equipment visible and inside the image, no clipping. True alpha background, no shadows, no typography, no ground, no scenery, no grid lines.

### heroes/source/strike.png

An original 2D pixel game class lineup on transparent background. 3:1 very wide landscape. Draw the THREE DIFFERENT heroes in the three references in order, ONCE EACH, side by side in a single horizontal row, all facing RIGHT. Preserve each exact character design, equipment, proportions, colors, thick dark outline and crisp hand-pixeled style of the reference sprites. Each character performs THEIR OWN primary attack, in a grounded stance facing RIGHT. Left third: purple talisman woman extends her forward hand horizontally, flinging a single yellow charm that still touches her fingertips. Center third: the jade archer braces in a forward lunge, bow held ahead to the right, pulling the bowstring all the way back to her cheek with a straight, horizontal, nocked golden arrow pointed to the right. Right third: the martial monk extending one fist in a powerful straight punch horizontally forward to the right, other fist guarding his chest, rightmost leg bent, rear leg straight. Dynamic silhouettes, streamed robes. No special effects. IMPORTANT equal layout. Left character exactly centered at 1/6 of the image width, middle character at 1/2, right character at 5/6. Each isolated character fits ENTIRELY in their own third with ample empty transparent margins either side. Equal body scale and feet at same baseline. No contact between figures. All feet and equipment visible and inside the image, no clipping. True alpha background, no shadows, no typography, no ground, no scenery, no grid lines.

### boss/ascended.png

Use the attached original Chinese winged dragon sprite as design reference. Draw the same boss Yinglong transformed into its thunder god second phase for a pixel art game. ONE new full body monster on a truly transparent square canvas. Same left-facing readable silhouette with the head low on the left and tail curled at right, all four claws visible, soaring huge raised wings of gold tipped crimson feathers, roaring open jaw, deep indigo scales armored in bright burnished gold and a flame-white mane streaming upward, brilliant long branched golden horns, fierce cyan eyes. Visibly stronger, reared up in a new battle pose, three-quarter side, same game perspective. Chunky classic 16-bit high contrast pixel clusters, crisp dark outlines like the reference, small-scale readability. Body centered, touches near bottom edge, fills 94% of square. No cropping, no cast shadow, no background or aura, no text, no frame.
