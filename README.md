# 广东高职高考（3+证书）学习系统

一个面向 iPhone 的纯静态备考应用：语文、数学、英语三科原创选择题，默认只给“今日 3 个小步”的极简课表，支持知识地图、四步小节、25 分钟专注、每日消灭旧错题、练习进度自动保存、考试倒计时与 Base64 数据备份，并可安装到 iPhone 主屏幕离线使用。

**线上地址（GitHub Pages）：** <https://tangyongxuan10-max.github.io/gd3z-study/>

- **零后端、零框架依赖**：全部 HTML/CSS/JS 和题库内联在页面中；英语阅读视频随项目一起部署，通过同源 `<iframe>` 内嵌播放，不影响其余离线功能。
- **移动优先**：按 320–430px 竖屏设计，375×812 为基准，页面不出现横向滚动。
- **本地数据**：所有学习数据保存在 `localStorage`，不上传任何服务器。
- **两套形态**：HTTPS/PWA 版（可添加到主屏幕）＋ 单文件离线版（可 AirDrop 到 iPhone）。

---

## 一、项目文件

```text
广东3+证书学习系统/
├── index.html                      # 主应用（已内联 CSS/JS/题库，部署入口）
├── manifest.webmanifest            # PWA 配置（standalone / 相对 start_url、scope）
├── sw.js                           # 可选 Service Worker，离线缓存 app shell
├── icons/
│   ├── icon-180.png                # iOS 主屏幕图标（apple-touch-icon）
│   ├── icon-192.png                # Android/PWA 常用图标
│   ├── icon-512.png                # PWA 高分辨率图标
│   └── icon-maskable-512.png       # Android 自适应遮罩图标
├── standalone/
│   └── index-standalone.html       # 单文件离线版（图标、题库、逻辑全部内联）
├── content/                        # 原始题库（构建源，非运行时依赖）
│   ├── chinese.json
│   ├── math.json
│   └── english.json
├── src/                            # 构建源（改这里的文件后重新生成）
│   ├── shell.html                  # HTML 骨架与 PWA meta
│   ├── app.css                     # 全部样式
│   └── app.js                      # 全部交互逻辑
├── tools/
│   ├── build.py                    # 构建：校验题库 → 内联生成两个 HTML
│   ├── make_icons.py               # 重新生成 icons/ 下的 PNG 图标
│   ├── qa.mjs                      # 全量 Edge/Chromium 验收（93 项）
│   ├── sw-update-test.mjs          # SW 更新提示 / 接管 / 安装失败专项（15 项）
│   ├── micro-test.mjs              # 微学习专项验收
│   ├── product-test.mjs            # 产品化专项验收（课表/小节/错题/专注/备份）
│   ├── video-test.mjs              # 教学视频播放专项验收
│   ├── render_report.py            # 生成送审报告 HTML
│   └── package_submission.py       # 生成交付 zip
├── auto_process_videos.py          # 视频 → 音频 → Whisper 转写（阶段一）
├── ai_extract_cards.py             # 转写 → 知识卡 + 配套题（阶段二）
├── docs/
│   └── VIDEO_PIPELINE.md           # 视频转知识卡完整操作说明
├── screenshots/                    # 自动验收截图（45 张，开发用，可删除）
└── README.md
```

> 部署时只需要 `index.html`、`manifest.webmanifest`、`sw.js`、`icons/`；  
> 单文件版只需要 `standalone/index-standalone.html`。`src/`、`content/`、`tools/` 是开发源文件，不会影响线上运行。

---

## 二、直接部署（推荐，支持“添加到主屏幕”）

PWA 安装和 Service Worker 需要 **HTTPS**（`localhost` 除外）。以下任选一种。

### 1. GitHub Pages

1. 新建 GitHub 仓库（例如 `gd3z-study`），把本项目**根目录下**的文件上传到仓库根目录（至少包含 `index.html`、`manifest.webmanifest`、`sw.js`、`icons/`）。
2. 打开仓库 **Settings → Pages**。
3. **Build and deployment → Source** 选择 `Deploy from a branch`，分支选 `main`，目录选 `/ (root)`，保存。
4. 等待 1–2 分钟，访问 `https://<你的用户名>.github.io/gd3z-study/`。
5. 若仓库名不是 `<用户名>.github.io`，页面会运行在子路径下；本项目全部使用相对路径，可以直接工作。

### 2. Netlify（最简单：拖拽上传）

1. 打开 <https://app.netlify.com/drop>。
2. 拖入已经准备好的 `dist-netlify/` 文件夹（不要拖项目根目录，避免把源码、题库源文件和截图一起发布）。
3. 等待生成 `https://xxxx.netlify.app` 地址，用 iPhone Safari 打开即可。
4. 若连接 Git 仓库部署：Build command 留空，Publish directory 填 `dist-netlify`。
5. 当前没有可用的 Netlify 凭证时，请看 [`docs/NETLIFY_DEPLOY.md`](docs/NETLIFY_DEPLOY.md)；不要把本地 404 地址当作线上地址。

### 3. Vercel

1. 在 <https://vercel.com> 选择 **Add New → Project**，导入存放本项目的 Git 仓库。
2. Framework Preset 选 **Other**；Build Command 留空；Output Directory 填 `.`。
3. Deploy，获得 `https://xxxx.vercel.app` 地址。

### 4. Cloudflare Pages

1. 打开 Cloudflare Dashboard → **Workers & Pages → Create → Pages**。
2. 选择 **Direct Upload** 上传项目文件夹，或连接 Git 仓库。
3. Build command 留空，Build output directory 填 `/`，Deploy。
4. 获得 `https://xxxx.pages.dev` 地址。

> **更新部署后看不到新版本？** 先把 `sw.js` 的 `CACHE_NAME`（当前 `v1.2.0`）改成一个新版本号并重新部署。新版本会先停在 waiting；当前页面底部出现“发现新版本，请刷新以获取最新内容”提示，点“刷新”后发送 `SKIP_WAITING`，接管完成会自动 reload。若 4 秒内未接管，提示会改为“更新已下载，请完全关闭 App 后重新打开”，不会白屏或卡死；新版本安装失败（缓存资源缺失等）时旧版本继续可用，不会误弹提示。首次安装不会弹提示；单文件版不注册 SW。

---

## 三、本地预览

不能双击 `index.html` 来测试 PWA 安装/离线缓存；请用本地静态服务器：

```bash
cd 广东3+证书学习系统
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。  
在电脑上可以用 Chrome/Edge 的“设备模拟”查看 iPhone 尺寸；但 **添加到主屏幕、状态栏和安全区只有真机才能最终验收**。

---

## 四、iPhone 安装步骤（HTTPS 版）

1. 用 **Safari** 打开已部署的 HTTPS 地址（不要用微信内置浏览器、Chrome for iOS 或文件预览）。
2. 页面正常加载后，点 Safari 底部的 **分享** 按钮（方框向上箭头）。
3. 向下找到 **添加到主屏幕**，点它。
4. 名称确认是 **3+证书学习**（如被截断，可手动改短），点右上角 **添加**。
5. 回到主屏幕，点击新图标启动。应满足：
   - 全屏启动，没有 Safari 地址栏和底部工具栏；
   - 顶部状态栏文字为浅色，内容不被刘海/灵动岛遮挡；
   - 首页、练习、错题本、我的四个 Tab 正常切换。

> 首次安装后建议联网打开一次，让 Service Worker 把 app shell 缓存下来；之后飞行模式也能进入。  
> 如果分享面板里没有“添加到主屏幕”：确认是 Safari、地址是 HTTPS、不是无痕浏览；iOS 16 以下旧版可能要把页面加入书签后再从分享菜单查找。

---

## 五、单文件离线版（AirDrop 到 iPhone）

文件：`standalone/index-standalone.html`（约 277 KB，全部内容内联，断网可用）。

### 操作步骤

1. 在 Mac/PC 上通过 **AirDrop** 把 `index-standalone.html` 发送到 iPhone；在 iPhone 上选择 **存储到“文件”**。
2. 打开 iPhone 的 **文件 App**，找到该 HTML 文件。
3. 点按文件。若系统直接在“快速查看”中打开且样式正常，可直接使用。
4. 若快速查看限制脚本或样式：点分享按钮 → **用 Safari 打开**（不同 iOS 版本菜单文字略有差异；也可先在“文件”中长按 → 共享 → 拷贝链接，再在 Safari 地址栏打开 `file://` 路径）。
5. 在 Safari 中确认页面完整（能看到 106 道题、四个 Tab、图标）。
6. 点 Safari 分享 → **添加到主屏幕** → 添加。
7. 断网后从主屏幕图标启动，确认仍可做题、错题本、计划、数据持久化。

### 重要限制

- `file://` 页面**不能注册 Service Worker**，也**不能安装 manifest**；单文件版本身不依赖它们，所以断网可用，但“添加到主屏幕”在部分 iOS 版本上可能被限制或不显示。
- 若 `file://` 无法添加到主屏幕，有两个替代方案：
  1. **推荐**：把主项目部署到 HTTPS，再按第四节安装；单文件版继续作为离线备份/分享文件。
  2. 在电脑和 iPhone 同一 Wi-Fi 下运行 `python -m http.server 8080`，iPhone Safari 打开 `http://<电脑局域网IP>:8080/`。用于临时预览可以，但局域网 HTTP 不是安全上下文，Service Worker/完整 PWA 能力不可用。
- 单文件版的 `localStorage` 归属 `file://`；如果文件被移动、重命名或 iOS 清理文件缓存，数据可能读不到。重要进度请在“我的 → 备份学习数据”里复制 JSON 保存。

---

## 六、图标替换

当前 `icons/` 已包含可用的 180/192/512 PNG。若要换成自己的图标：

1. 准备四张 PNG（建议同源设计）：
   - `icons/icon-180.png`：180×180，iOS 主屏幕图标，建议不透明；
   - `icons/icon-192.png`：192×192；
   - `icons/icon-512.png`：512×512；
   - `icons/icon-maskable-512.png`：512×512，主体图形留在中间约 80% 安全区内。
2. 覆盖同名文件。
3. 在项目根目录运行：
   ```bash
   python tools/build.py
   ```
   脚本会把 180×180 图标以 base64 重新内联进 `standalone/index-standalone.html`，并更新两个 HTML。
4. 重新部署，iPhone 上删除旧主屏幕图标后重新添加（iOS 会缓存旧图标）。

> 如果环境没有 Python，也可以只替换 `icons/` 并部署主项目；`index.html` 的 `apple-touch-icon` 会直接引用 `icons/icon-180.png`。但单文件版的内联图标需要重新构建或手动替换其中的 data URI。

---

## 七、数据保存与备份

- 存储键：`gd3z_v1`（`localStorage`）。
- 保存内容：累计作答/正确数、每日练习量、每题最近结果、错题状态与连续答对次数、练习进度 session、顺序练习游标、考试日期、今日微目标/星星/连续天数/错因统计，以及知识地图小节完成状态、专注记录、每日错题变式和当前小节步骤。
- 刷新页面后：练习进度会以“继续练习”卡片出现在练习页；首页计划完成状态、错题本、统计均保留。
- 备份：我的 → **数据安全** → **生成备份码**，复制以 `GD3Z1.` 开头的 Base64 文本，粘贴到备忘录/文件。
- 恢复：我的 → **数据安全** → **恢复备份** → 粘贴 Base64 备份码 → 确认覆盖。
- 清除 Safari 网站数据、删除 App 或使用无痕模式会导致数据丢失；换设备请先备份再恢复。
- 本应用没有账号、没有云同步、不会上传任何数据。

> 计划口径：首页只保留“看 1 张知识卡、学 1 个小节、消灭 3 道旧错题”3 个小步；完成一项自动打勾。若连续 2 天没有完成任何小步，会自动切到保底模式，只显示 1 张知识卡；保底模式按最近完成日重新计算，不会在恢复当天误判为中断。三科顺序/随机/错题练习仍在练习页。

---

## 八、修改与重新构建

运行时不依赖构建工具；只有修改源文件后才需要重新生成：

```bash
# 1. 修改题库（每科 30 题以上，JSON 数组）
#    content/chinese.json / content/math.json / content/english.json
# 2. 修改界面/逻辑
#    src/shell.html / src/app.css / src/app.js
# 3. 重新构建（Python 3.9+，只用标准库）
python tools/build.py
```

构建会：

1. 校验三科题库（字段、题量、选项数、答案范围、ID/题干唯一性、A/B/C/D 分布提示、微学习 `micro_step` 字段）；
2. 校验 manifest 的 `standalone`、`start_url`、`scope` 和 180/192/512 图标；
3. 校验 `sw.js` 语法与本地图标真实 PNG 尺寸，防止 404 图标造成 SW 安装失败；
4. 把 CSS、题库、JS 内联生成根目录 `index.html`；
5. 生成 `standalone/index-standalone.html`，内联 180 图标为 data URI，移除 manifest，设置 `window.__STANDALONE__ = true`，保证零外部请求。

### 可选自动验收

需要 Node.js 与 Edge/Chromium，并先启动本地服务器和无头浏览器（详见 `tools/qa.mjs` 顶部说明）：

```bash
node tools/qa.mjs
```

当前全量 QA 为 **93 PASS / 0 FAIL**，覆盖 390×844 主流程、375×812 / 320×568 / 430×932 布局矩阵、刷新与续练、计划持久化、连续答对 2 次移出错题本、真离线（浏览器缓存禁用 + 断网）和单文件零请求，并输出 29 张全量截图。

产品化专项（课表/四步小节/每日消灭/专注/Base64 备份）：

```bash
node tools/product-test.mjs
```

当前产品化专项 **ALL PASS**；运行后会输出 8 张页面截图到 `screenshots/product-*.png`。

SW 更新专项（独立临时站点 8138，需 Edge CDP 9333）：

```bash
node tools/sw-update-test.mjs
```

当前 **15 PASS / 0 FAIL**：真实 waiting 状态、toast 文案与安全区位置、点击刷新、SKIP_WAITING、controllerchange 重载、4 秒回退文案、v1.2.0 缓存接管、旧缓存清理、安装失败不误弹且旧版本继续可用。

### 教学视频

知识卡页的“播放视频讲解”会优先使用题库里的 `videoUrl`。英语“阅读七类题型识别”已内置一段 7 分钟视频讲解（项目仓库 `video/reading-types-web.mp4`，随站点同源加载）；其他小节可通过“视频配置”绑定自己的链接。手动配置的链接只保存在本机 `localStorage`（键名 `gd3z_video_links_v1`），不会写进题库，也不会跟随数据备份上传。

- 支持：mp4 / m3u8 / webm 直链（用内嵌 iframe 播放）、B 站 BV 号或视频链接（转换为 B 站 iframe 播放器）、YouTube 链接、已经可直接嵌入的播放页。
- 不支持直接播放的网盘链接会显示“在浏览器打开”，避免在 iframe 里白屏。
- 入口 1：练习 → 知识地图 → 任一小节 → 微课卡底部按钮。
- 入口 2：我的 → 数据安全 → “教学视频配置（隐藏入口）”。

批量接入新题库时，可参考 [`content/template.json`](content/template.json)：它演示了同一道题如何用 `video.bvid` 或 `video.iframe` 填入 B 站视频，以及 `card_title` / `card_points` 知识卡字段；构建脚本会校验模板格式，但不会把模板题计入正式题库。

批量把网盘视频转成知识卡和配套题的完整操作见 [`docs/VIDEO_PIPELINE.md`](docs/VIDEO_PIPELINE.md)。没有视频、没有 `ffmpeg`/Whisper 或没有 AI Key 时，脚本会明确报错，不会生成假内容。

---

## 九、题库说明

- 语文 32 题、数学 32 题、英语 42 题，共 106 题；其中英语新增 10 道“阅读七类题型”配套题。全部为原创示例题，未复制受版权保护的真题或教辅内容。
- 覆盖语文基础（字音、字形、成语、病句、标点、修辞、文学常识等）、数学基础（集合、不等式、函数、三角、数列、向量、直线与圆、概率统计、立体几何等）、英语基础（冠词、时态、非谓语、从句、主谓一致、情景交际、词汇辨析等）。
- 每题包含：科目、知识点、题干、四个选项、正确答案索引、解析。解析用于学习，不构成考试命题预测。
- 题目仅作学习演示；正式备考请以广东省教育考试院最新考试说明和官方教材为准。

---

## 十、iPhone 验收自检表

建议按顺序在真机执行；每项都通过再交付使用。

| # | 检查项 | 操作 | 通过标准 |
|---|---|---|---|
| 1 | 页面可打开 | Safari 打开 HTTPS 地址 | 首页完整显示，无乱码、无报错 |
| 2 | 主屏幕安装 | 分享 → 添加到主屏幕 | 主屏幕出现“3+证书学习”图标 |
| 3 | 独立窗口 | 从主屏幕图标启动 | 全屏无 Safari 工具栏；状态栏不遮挡内容 |
| 4 | 安全区 | 观察刘海/灵动岛与底部 Home 条 | 顶部标题、底部 Tab 不被遮挡 |
| 5 | 无横向滚动 | 首页、练习、答题、错题本、我的逐页左右滑；320 / 375 / 430 都看一次 | 页面不左右移动，内容不超出屏幕 |
| 6 | 三科入口 | 首页点语文/数学/英语 | 进入对应科目练习页 |
| 7 | 答题与反馈 | 做 2–3 题 | 选中后显示对/错、正确答案和解析 |
| 8 | 中途刷新恢复 | 做 2 题后刷新页面 → 练习 Tab | 出现“继续练习”，题号与之前一致 |
| 9 | 完成后持久化 | 完成 10 题 → 刷新 | 总作答、正确率、错题数不回退；错题本有记录 |
| 10 | 首页小步 | 完成看卡/小节/消灭错题中的一项 → 刷新 | 对应小步显示已完成，刷新后仍保留 |
| 11 | 每日消灭 | 错题本 → 开始今日消灭 → 变式题答对 | 原错题从待复习列表移出；答错则保留 |
| 12 | 考试日期 | 我的 → 考试倒计时 → 修改日期 | 首页倒计时同步更新，刷新后保留 |
| 13 | 断网可用 | 安装并首次打开过一次后开飞行模式，从主屏幕启动 | 仍能进入并做题（PWA 缓存版） |
| 14 | 单文件离线 | AirDrop `index-standalone.html` → 文件 → Safari 打开 | 106 题完整，断网可用，无外部请求；内置视频不包含在单文件版中 |
| 15 | 单文件安装（可选） | Safari 分享 → 添加到主屏幕 | 若系统允许则独立打开；不允许则按第五节替代方案 |
| 16 | 备份恢复 | 我的 → 数据安全 → 生成备份码 → 恢复 | 恢复后统计/错题/小节/计划与备份前一致 |
| 17 | 无痕模式告警 | 在无痕窗口打开 | 页面可用；若存储不可用会显示“本地存储不可用”提示 |
| 18 | 更新检查 | 修改 `CACHE_NAME` 并重新部署，保持页面打开 | 底部出现“发现新版本”；点“刷新”后自动 reload；4 秒无接管出现关闭 App 回退文案；安装失败不误弹 |
| 19 | 25 分钟专注 | 首页 → 25 分钟专注 | 计时结束自动结算 +1 星；中途刷新可恢复剩余时间 |
| 20 | 知识地图 | 练习 → 知识地图 → 选择小节 | 微课→例题→基础→变式四步可走完，完成状态刷新后保留 |
| 21 | 保底模式 | 模拟连续 2 天未完成 → 打开首页 | 首页只显示 1 张知识卡和 1 个开始按钮；完成或正常学习后恢复 |

---

## 十一、常见问题

**Q：iPhone 分享面板没有“添加到主屏幕”？**  
A：确认用 Safari 打开、地址是 HTTPS、不是无痕模式；先正常滚动页面几秒再点分享。iOS 15 以下旧版本可尝试加入书签后再从分享菜单查找。

**Q：安装后图标是旧图标？**  
A：删除主屏幕图标后重新添加；iOS 会缓存 touch icon。

**Q：断网后打不开？**  
A：必须先用 HTTPS 正常打开一次，等 Service Worker 完成缓存（约 1 秒）；检查“我的”页或浏览器工具里 SW 是否激活。单文件版不依赖网络。

**Q：更新后仍是旧页面？**  
A：确认已更新 `sw.js` 的 `CACHE_NAME` 并重新部署；页面保持旧版本时底部应出现“发现新版本”提示，点“刷新”即可接管。若 4 秒内没有自动重载，页面会提示“更新已下载，请完全关闭 App 后重新打开”。若提示不出现，先完全关闭 App 再重开；仍不行再清除该站点数据。新版本安装失败时旧版本继续可用，不会卡在错误页。

**Q：为什么首页只有 3 个小步？**  
A：这是刻意做的“小步优先”：先看 1 张知识卡、学 1 个小节、消灭 3 道旧错题，完成一项就算今天有进步。三科顺序/随机练习仍保留在“练习”Tab，不挤占首页。

**Q：为什么连续两天没学后首页只剩一张卡？**  
A：这是保底模式，不是数据丢失；完成这张卡或正常学习后，第二天会恢复 3 个小步。

**Q：数据会同步到其他设备吗？**  
A：不会。本项目没有后端和账号，请用“备份/恢复”手动迁移。

**Q：可以商用或用于真实考试命题吗？**  
A：题库为原创演示内容，可自由修改；正式考试请以官方考试说明为准，并自行确保新增题目的版权合规。
