/* ============================================================
   广东高职高考 3+证书学习 · 主应用逻辑
   原生 JS · 无依赖 · 数据仅保存在本机 localStorage
   ============================================================ */

(function () {
  'use strict';

  var STORE_KEY = 'gd3z_v1';
  var VIDEO_LINKS_KEY = 'gd3z_video_links_v1';
  var APP_VERSION = '1.0.0';
  var DEFAULT_EXAM_DATE = '2027-01-09';
  var DAILY_TARGET = 30;
  var DAY_MS = 86400000;

  var SUBJECTS = {
    chinese: { name: '语文', short: '语' },
    math: { name: '数学', short: '数' },
    english: { name: '英语', short: '英' }
  };
  var SUBJECT_KEYS = ['chinese', 'math', 'english'];
  var MODE_LABELS = {
    seq: '顺序练习',
    random: '随机练习',
    wrong: '错题复习',
    review: '单题重做',
    micro: '微任务'
  };
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var MICRO_FULL_TARGET = 4;
  var MICRO_REDUCED_TARGET = 2;
  var MICRO_STAR_STEP = 3;
  var MICRO_PHASES = ['card', 'base', 'variant'];
  var MICRO_STEP_TYPES = ['read_card', 'single_choice', 'variant'];

  var MICRO_PRAISE = [
    '公式记牢了，这一步很稳！',
    '审题很仔细，关键词抓得准。',
    '思路很清楚，继续保持这个手感。',
    '这道题没有白练，知识点已经接上了。',
    '稳稳拿下，下一小步也不会太难。'
  ];
  var MICRO_COMFORT = [
    '别灰心，这个知识点确实容易混淆。',
    '卡一下很正常，说明这里正好值得补。',
    '先别急着否定自己，很多同学都会在这里绕一下。',
    '这一步没走顺，不代表前面都白学了。',
    '错在这里不丢人，正好把漏洞找出来了。'
  ];
  var ERROR_TAGS = [
    { key: 'concept', label: '概念混淆', tip: '回看知识卡，把定义和适用条件分清。' },
    { key: 'careless', label: '审题/粗心', tip: '下次先圈出题干里的“不、最、正确”等关键词。' },
    { key: 'method', label: '方法不熟', tip: '把解析里的第一步抄下来，照着重做一遍。' },
    { key: 'time', label: '时间紧张', tip: '先做会做的，别在一道题上停太久。' }
  ];

  /* 每个 topic 一张精简知识卡；用分号拆成 2 个要点，不直接泄露答案。 */
  var MICRO_CARD_HINTS = {
    '修辞': '先看句子用了什么手法，再想表达效果；比喻看本体喻体，排比看三项以上同结构。',
    '古诗文理解': '先读标题、作者和注释，再抓意象与情感词；翻译坚持字字落实、调整语序。',
    '字形': '形近字看偏旁和词义，音近字放回词语里读一遍；先排除明显错字。',
    '字音': '多音字看词性和语境，形声字不都读半边；声调也要看清。',
    '应用文常识': '先看对象和目的；标题、称谓、正文、落款、日期，格式要素缺一不可。',
    '文学常识': '把作家、朝代、作品、体裁连成一条线；《诗经》风雅颂、《论语》语录体常考。',
    '文言句式或翻译': '判断句、被动句、倒装句先找标志词；翻译补出省略成分，调回正常语序。',
    '文言实词': '一词多义看语境；古今异义、通假字、词类活用先标记，再代入原句检验。',
    '标点': '并列词语用顿号，并列分句用逗号；问号看是否真疑问，引号内外关系要理清。',
    '病句辨析': '先压缩主干找搭配和残缺，再看语序、重复、两面对一面、否定不当。',
    '词语/成语': '望文生义、褒贬误用、对象误用、重复赘余是四大坑；先看语境再选。',
    '语言表达连贯': '看话题一致、句式一致、前后照应，注意代词和关联词。',
    '集合': '先看元素范围；交集取公共、并集取全部、补集看全集，别忘了空集。',
    '不等式': '一元二次不等式先求根、画抛物线、看开口；分式不等式注意分母不为0。',
    '函数概念与性质': '定义域优先；奇偶性看 f(-x)，单调性看区间，图像题抓关键点。',
    '指数与对数': 'a^0=1，log_a1=0，log_a a=1；同底才能合并，换底公式备用。',
    '三角函数': '先化到同名同角；记牢 sin²+cos²=1 和诱导公式符号，求值先定象限。',
    '数列': '等差看公差 d，等比看公比 q；通项与求和公式先写出来，再代已知。',
    '平面向量': '坐标运算优先；数量积 a·b=|a||b|cosθ，垂直点积为0，平行交叉积为0。',
    '直线与圆': '直线先看斜率是否存在；圆抓圆心和半径；弦长用垂径定理。',
    '圆锥曲线基础': '椭圆 a²=b²+c²，双曲线 c²=a²+b²；先定位焦点在哪个轴。',
    '概率与统计': '古典概型数清总事件和有利事件；平均数、方差按定义算，注意频率与概率区别。',
    '立体几何基础': '线面关系先找平行/垂直判定；体积公式记牢，辅助线优先连中点、作高。',
    '冠词': '泛指 a/an，特指 the；元音音素前用 an；固定搭配和零冠词要记。',
    '名词': '可数/不可数先判断；复数变化和所有格；固定搭配里的名词形式。',
    '代词': '主格作主语、宾格作宾语；反身代词指主语本身；物主代词分形容词/名词性。',
    '形容词与副词': '修饰名词用形容词，修饰动词/形容词/全句用副词；比较级看范围。',
    '介词': '时间 in/on/at，地点 in/on/at；固定搭配靠积累，先看空格前后。',
    '时态': '找时间标志词；动作发生在过去/现在/将来；完成时看对现在的影响。',
    '语态': '先找主语和动作的关系；被动语态 be+过去分词，注意时态一致。',
    '非谓语动词': '作主语/宾语用 doing 或 to do；作定语/状语看主动被动；固定搭配要记。',
    '定语从句': '先行词是人/物，关系词在从句作什么成分；介词+which/whom，非限制性看逗号。',
    '名词性从句': '看从句缺什么成分：缺主语/宾语用 what/who，不缺用 that；语序用陈述句。',
    '状语从句': '时间/条件/原因/让步/结果；主将从现；连词意思要匹配逻辑。',
    '情态动词': 'can/could 能力许可，must 必须/肯定推测，may 可能，should 应该；注意否定推测。',
    '主谓一致': '先找真正主语；就近/就远原则；集合名词看整体还是成员。',
    '虚拟语气': 'if 虚拟看与现在/过去/将来相反；should 型虚拟；wish/as if 后退时态。',
    '情景交际': '先看说话人和场景；礼貌、得体优先；固定应答要背。',
    '词汇辨析': '先看词性和搭配，再辨词义；近义词放进语境比较。'
  };

  var ICONS = {
    home: '<path d="M3.5 10.8 12 3.6l8.5 7.2"/><path d="M5.4 9.4V20.4h13.2V9.4"/><path d="M9.6 20.4v-5.8h4.8v5.8"/>',
    book: '<path d="M12 6.5C10.5 5 8.3 4.4 5 4.5v13c3.3-.1 5.5.5 7 2 1.5-1.5 3.7-2.1 7-2v-13c-3.3-.1-5.5.5-7 2Z"/><path d="M12 6.5v13"/>',
    flag: '<path d="M5.5 21V3.5"/><path d="M5.5 4.5h11.7l-2.4 4.3 2.4 4.3H5.5"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.9-3.7 3.7-5.6 7.5-5.6s6.6 1.9 7.5 5.6"/>',
    flame: '<path d="M12 3.2c.5 3.1-2.9 4.3-2.9 7a2.9 2.9 0 0 0 5.8 0c0-.9-.4-1.7-.4-1.7 1.9 1.1 3.2 3 3.2 5.3A5.7 5.7 0 0 1 6.3 14c0-4.4 4.3-6.3 5.7-10.8Z"/>',
    chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
    check: '<path d="m5 12.6 4.3 4.3L19 6.7"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M8 3v4M16 3v4M3.5 9.5h17"/>',
    share: '<path d="M12 15V3"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12.8v6.9A1.3 1.3 0 0 0 6.3 21h11.4a1.3 1.3 0 0 0 1.3-1.3v-6.9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.2"/><path d="M12 7.8h.01"/>',
    trash: '<path d="M4 7h16"/><path d="M9.5 7V4.3h5V7"/><path d="m6.5 7 .8 13.2h9.4L17.5 7"/><path d="M10 11v5M14 11v5"/>',
    back: '<path d="M14.5 5 7.5 12l7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    play: '<path d="M8.5 5.5v13l10.5-6.5z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="12" cy="12" r="1"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16.5 9"/>',
    closeCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    shuffle: '<path d="M3.5 7h3.2c4.2 0 5.4 10 9.6 10h4.2"/><path d="m17.5 14 3 3-3 3"/><path d="M3.5 17h3.2c1.6 0 2.7-1.5 3.6-3.2"/><path d="M20.5 7h-4.2c-1.6 0-2.7 1.5-3.6 3.2"/><path d="m17.5 4 3 3-3 3"/>',
    refresh: '<path d="M20 11.5a8 8 0 1 0-2.4 5.7"/><path d="M20 4.5v7h-7"/>',
    download: '<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
    upload: '<path d="M12 16V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4.5 19.5h15"/>',
    copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H6.2A2.2 2.2 0 0 0 4 6.2v7.1a2.2 2.2 0 0 0 2.2 2.2h2.3"/>',
    chart: '<path d="M4.5 20h15"/><path d="M7.5 16.5v-5M12 16.5V6.5M16.5 16.5v-8"/>',
    cloud: '<path d="M7 18.5h9.7a4.3 4.3 0 0 0 .7-8.5 6.1 6.1 0 0 0-11.7 1.2A3.8 3.8 0 0 0 7 18.5Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>'
  };

  /* ---------- 基础工具 ---------- */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function icon(name, cls) {
    var body = ICONS[name] || ICONS.info;
    return '<svg class="' + (cls || 'icon') + '" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function nl2br(value) {
    return String(value == null ? '' : value).replace(/\r\n|\r|\n/g, '<br>');
  }

  function escLines(value) {
    return nl2br(esc(value));
  }

  function letter(index) {
    return LETTERS[index] || String(index + 1);
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function toNum(value, fallback) {
    var n = Number(value);
    if (!isFinite(n) || n < 0) return fallback;
    return Math.floor(n);
  }

  function isDateKey(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var p = value.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
    return d.getFullYear() === Number(p[0]) && d.getMonth() === Number(p[1]) - 1 && d.getDate() === Number(p[2]);
  }

  function dateKey(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function dateKeyOffset(offset) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return dateKey(d);
  }

  function parseKey(key) {
    if (!isDateKey(key)) return null;
    var p = key.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
  }

  function formatDateCN(key) {
    var d = parseKey(key);
    if (!d) return '未设置';
    return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  function weekdayCN(key) {
    var d = parseKey(key);
    if (!d) return '';
    return '星期' + ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  }

  function formatWhen(ts) {
    var d = new Date(Number(ts));
    if (!ts || isNaN(d.getTime())) return '—';
    var key = dateKey(d);
    if (key === todayKey()) return '今天';
    if (key === dateKeyOffset(-1)) return '昨天';
    if (d.getFullYear() !== new Date().getFullYear()) {
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    }
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function idNumber(id) {
    var m = String(id).match(/(\d+)$/);
    return m ? parseInt(m[1], 10) : 0;
  }

  function greeting() {
    var h = new Date().getHours();
    if (h < 5) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function isAppMode() {
    if (window.__STANDALONE__ === true) return true;
    if (window.navigator.standalone === true) return true;
    if (window.location.protocol === 'file:') return true;
    try {
      return window.matchMedia('(display-mode: standalone)').matches;
    } catch (e) {
      return false;
    }
  }

  /* ---------- 教学视频（本机映射，不上传） ---------- */

  function loadVideoLinks() {
    try {
      var raw = window.localStorage.getItem(VIDEO_LINKS_KEY);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (e) {
      return {};
    }
  }

  function saveVideoLinks(map) {
    try {
      window.localStorage.setItem(VIDEO_LINKS_KEY, JSON.stringify(map || {}));
      return true;
    } catch (e) {
      toast('视频链接保存失败，请检查浏览器存储');
      return false;
    }
  }

  function safeVideoUrl(value) {
    var text = String(value || '').trim();
    if (/^video\/[A-Za-z0-9._-]+\.(mp4|m4v|webm|m3u8|ogg)$/i.test(text)) return text;
    if (!/^https?:\/\//i.test(text)) return '';
    return text.length > 1500 ? '' : text;
  }

  function iframeSource(value) {
    var text = String(value || '').trim();
    if (!text) return '';
    var match = text.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
    if (match) return match[1].trim();
    return /^https?:\/\//i.test(text) ? text : '';
  }

  function chapterVideoUrl(ch) {
    if (!ch) return '';
    var map = loadVideoLinks();
    var url = safeVideoUrl(map[ch.id]);
    if (!url) {
      var q = BANK_MAP[ch.exampleId] || BANK_MAP[ch.baseId];
      url = q ? safeVideoUrl(q.videoUrl) : '';
    }
    if (window.__STANDALONE__ && /^video\//i.test(url)) return '';
    return url;
  }

  function videoPlayerHTML(url) {
    var safe = safeVideoUrl(url);
    if (!safe) return '';
    if (/\.(mp4|m4v|m3u8|webm|ogg)(\?|#|$)/i.test(safe)) {
      var mediaHtml = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'
        + '<style>html,body{margin:0;height:100%;background:#000}video{display:block;width:100%;height:100%;object-fit:contain}</style>'
        + '</head><body><video controls playsinline preload="metadata" src="' + esc(safe) + '"></video></body></html>';
      return '<div class="video-frame"><iframe title="视频讲解" '
        + 'srcdoc="' + esc(mediaHtml) + '" allow="autoplay; fullscreen; picture-in-picture" '
        + 'allowfullscreen="true" sandbox="allow-scripts allow-same-origin" '
        + 'referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
    }
    var youtube = safe.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (youtube) {
      return '<div class="video-frame"><iframe src="https://www.youtube.com/embed/' + youtube[1] + '?playsinline=1&amp;rel=0" title="视频讲解" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="true" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
    }
    var bilibili = safe.match(/bilibili\.com\/video\/(BV[0-9A-Za-z]+)/) || safe.match(/b23\.tv\/(BV[0-9A-Za-z]+)/);
    if (bilibili) {
      return '<div class="video-frame"><iframe src="https://player.bilibili.com/player.html?bvid=' + bilibili[1] + '&amp;page=1&amp;high_quality=1&amp;danmaku=0" title="视频讲解" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="true" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
    }
    if (/(?:player\.bilibili\.com|youtube\.com\/embed|player\.vimeo\.com)/i.test(safe)) {
      return '<div class="video-frame"><iframe src="' + esc(safe) + '" title="视频讲解" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen="true" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
    }
    return '<div class="video-external"><span>' + icon('play') + '</span><b>这个链接不支持内嵌播放</b><p>网盘分享页通常需要先保存或登录。可以点下面按钮在浏览器里打开。</p></div>';
  }

  function openLessonVideoSheet(chapterId) {
    var ch = chapterById(chapterId);
    if (!ch) return;
    var url = chapterVideoUrl(ch);
    if (!url) {
      toast('这一节还没有视频，先填一个链接');
      openVideoConfigSheet(chapterId);
      return;
    }
    var body = sheetHead('视频讲解 · ' + ch.title)
      + '<div class="sheet-body video-sheet-body">'
      + '<p class="sheet-note">' + esc(ch.module + ' · ' + ch.topic) + '</p>'
      + videoPlayerHTML(url)
      + '<div class="video-link-row"><span>' + esc(url) + '</span></div>'
      + '<div class="sheet-actions">'
      + '<a class="btn btn-primary" href="' + esc(url) + '" target="_blank" rel="noopener">' + icon('play') + '在浏览器打开</a>'
      + '<button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button>'
      + '</div>'
      + '</div>';
    openSheet(body, '视频讲解');
  }

  function openVideoConfigSheet(focusId) {
    var chapters = [];
    var course = getCourse();
    SUBJECT_KEYS.forEach(function (subject) {
      (course[subject] || []).forEach(function (module) {
        module.chapters.forEach(function (ch) {
          chapters.push(ch);
        });
      });
    });
    var map = loadVideoLinks();
    var lines = chapters.map(function (ch) {
      return ch.id + '=' + (safeVideoUrl(map[ch.id]) || '');
    });
    if (focusId) {
      lines = lines.filter(function (line) { return line.indexOf(focusId + '=') === 0; })
        .concat(lines.filter(function (line) { return line.indexOf(focusId + '=') !== 0; }));
    }
    var body = sheetHead('教学视频配置')
      + '<div class="sheet-body">'
      + '<p class="sheet-note">仅保存在本机，不会上传。每行一个章节；支持 mp4 / m3u8 直链、B站 BV 号链接、YouTube 链接。留空表示删除。</p>'
      + '<div class="video-config-help">格式：<code>章节ID=链接</code>。章节ID 不要改；链接必须是 https:// 或 http:// 开头。</div>'
      + '<textarea class="field field-code video-config-lines" id="video-config-text" rows="12" spellcheck="false">' + esc(lines.join('\n')) + '</textarea>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="save-video-config">' + icon('check') + '保存视频配置</button><button type="button" class="btn btn-secondary" data-action="close-sheet">取消</button></div>'
      + '<button type="button" class="link-btn" data-action="clear-video-links">清空全部视频链接</button>'
      + '</div>';
    openSheet(body, '教学视频配置');
  }

  function saveVideoConfig() {
    var input = document.getElementById('video-config-text');
    if (!input) return;
    var map = {};
    var errors = 0;
    input.value.split(/\r?\n/).forEach(function (line) {
      var text = String(line || '').trim();
      if (!text || text.charAt(0) === '#') return;
      var pos = text.indexOf('=');
      if (pos <= 0) return;
      var id = text.slice(0, pos).trim();
      var url = safeVideoUrl(text.slice(pos + 1).trim());
      if (!chapterById(id)) {
        errors += 1;
        return;
      }
      if (url) map[id] = url;
    });
    if (!saveVideoLinks(map)) return;
    closeSheet();
    render();
    toast(errors ? '已保存；有 ' + errors + ' 行章节ID无效' : '视频配置已保存');
  }

  function clearVideoLinks() {
    if (!window.confirm('清空全部视频链接？学习进度不会受影响。')) return;
    saveVideoLinks({});
    closeSheet();
    render();
    toast('视频链接已清空');
  }

  /* ---------- 题库整理 ---------- */

  function normalizeBank(raw) {
    var out = [];
    var seen = {};
    if (!Array.isArray(raw)) return out;
    raw.forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      var id = typeof item.id === 'string' ? item.id.trim() : '';
      if (!id || seen[id]) return;
      var subject = String(item.subject || '').trim();
      if (SUBJECT_KEYS.indexOf(subject) === -1) {
        if (id.indexOf('zh-') === 0) subject = 'chinese';
        else if (id.indexOf('ma-') === 0) subject = 'math';
        else if (id.indexOf('en-') === 0) subject = 'english';
        else return;
      }
      var stem = typeof item.stem === 'string' ? item.stem.trim() : '';
      if (!stem) return;
      var options = Array.isArray(item.options) ? item.options.map(function (v) {
        return String(v == null ? '' : v).trim();
      }) : [];
      if (options.length < 2 || options.some(function (v) { return !v; })) return;
      var answer = Number(item.answer);
      if (!(answer === Math.floor(answer) && answer >= 0 && answer < options.length)) return;
      var topic = typeof item.topic === 'string' && item.topic.trim() ? item.topic.trim() : '综合';
      var explanation = item.explanation || item.explain || '';
      var videoRaw = typeof item.videoUrl === 'string' ? item.videoUrl.trim() : '';
      if (!videoRaw && typeof item.video_url === 'string') videoRaw = item.video_url.trim();
      if (!videoRaw && item.video && typeof item.video === 'object') {
        videoRaw = typeof item.video.url === 'string' ? item.video.url.trim() : '';
        if (!videoRaw && typeof item.video.src === 'string') videoRaw = item.video.src.trim();
        if (!videoRaw && typeof item.video.bvid === 'string' && item.video.bvid.trim()) {
          videoRaw = 'https://www.bilibili.com/video/' + item.video.bvid.trim();
        }
        if (!videoRaw && item.video.iframe) videoRaw = iframeSource(item.video.iframe);
      }
      if (!videoRaw && typeof item.bvid === 'string' && item.bvid.trim()) {
        videoRaw = 'https://www.bilibili.com/video/' + item.bvid.trim();
      }
      if (!videoRaw && item.iframe) videoRaw = iframeSource(item.iframe);
      var microStep = null;
      if (item.micro_step && typeof item.micro_step === 'object') {
        var stepType = item.micro_step.step_type;
        var seconds = toNum(item.micro_step.estimated_seconds, 60);
        if (MICRO_STEP_TYPES.indexOf(stepType) >= 0) {
          microStep = {
            step_type: stepType,
            estimated_seconds: Math.max(15, Math.min(300, seconds))
          };
        }
      }
      seen[id] = true;
      out.push({
        id: id,
        subject: subject,
        topic: topic,
        stem: stem,
        options: options,
        answer: answer,
        explanation: String(explanation),
        micro_step: microStep,
        videoUrl: safeVideoUrl(videoRaw),
        cardTitle: typeof item.card_title === 'string' ? item.card_title.trim() : '',
        cardPoints: Array.isArray(item.card_points) ? item.card_points.map(function (v) {
          return String(v == null ? '' : v).trim();
        }).filter(function (v) { return v; }).slice(0, 3) : []
      });
    });
    out.sort(function (a, b) {
      var sa = SUBJECT_KEYS.indexOf(a.subject);
      var sb = SUBJECT_KEYS.indexOf(b.subject);
      if (sa !== sb) return sa - sb;
      var na = idNumber(a.id);
      var nb = idNumber(b.id);
      if (na !== nb) return na - nb;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    return out;
  }

  var RAW_BANK = window.__QUESTION_BANK__;
  if (RAW_BANK && !Array.isArray(RAW_BANK)) {
    RAW_BANK = Array.isArray(RAW_BANK.questions) ? RAW_BANK.questions
      : (Array.isArray(RAW_BANK.items) ? RAW_BANK.items : []);
  }
  var BANK = normalizeBank(RAW_BANK);
  var BANK_MAP = {};
  var BANK_BY_SUBJECT = { chinese: [], math: [], english: [] };
  BANK.forEach(function (q) {
    BANK_MAP[q.id] = q;
    if (BANK_BY_SUBJECT[q.subject]) BANK_BY_SUBJECT[q.subject].push(q);
  });

  /* 同一 topic 下配对：基础题（single_choice）+ 变式题（variant）。 */
  var MICRO_PAIRS = (function () {
    var groups = {};
    BANK.forEach(function (q) {
      var step = q.micro_step;
      if (!step || MICRO_STEP_TYPES.indexOf(step.step_type) === -1) return;
      var key = q.subject + '|' + q.topic;
      if (!groups[key]) groups[key] = { subject: q.subject, topic: q.topic, bases: [], variants: [] };
      if (step.step_type === 'single_choice') groups[key].bases.push(q);
      if (step.step_type === 'variant') groups[key].variants.push(q);
    });
    var pairs = [];
    Object.keys(groups).forEach(function (key) {
      var g = groups[key];
      var base = g.bases[0];
      var variant = g.variants[0];
      if (!base || !variant) {
        var all = g.bases.concat(g.variants);
        base = all[0];
        variant = all[1];
      }
      if (base && variant && base.id !== variant.id) {
        pairs.push({ subject: g.subject, topic: g.topic, base: base, variant: variant });
      }
    });
    return pairs;
  })();

  /* ---------- 状态 ---------- */

  function defaultState() {
    return {
      v: 1,
      createdAt: Date.now(),
      examDate: DEFAULT_EXAM_DATE,
      totals: { answered: 0, correct: 0 },
      days: {},
      perQuestion: {},
      wrong: {},
      cursor: { chinese: 0, math: 0, english: 0 },
      session: null,
      tipDismissed: false,
      daily_micro_goal: null,
      micro_streak: {
        current: 0,
        best: 0,
        missed_days: 0,
        last_eval_date: '',
        last_completed_date: ''
      },
      stars_count: 0,
      error_stats: {},
      study: { chapters: {} },
      focus: { date: '', sessions: 0, minutes: 0, active: null },
      wrong_daily: null,
      lesson: null
    };
  }

  function sanitizeMicroGoal(raw) {
    if (!raw || typeof raw !== 'object' || !isDateKey(raw.date)) return null;
    var target = Number(raw.target);
    if (target !== 2 && target !== 4) return null;
    if (!Array.isArray(raw.groups) || raw.groups.length * 2 !== target) return null;
    var groups = [];
    raw.groups.forEach(function (group) {
      if (!group || typeof group !== 'object') return;
      var base = BANK_MAP[group.baseId];
      var variant = BANK_MAP[group.variantId];
      if (!base || !variant || base.id === variant.id) return;
      groups.push({
        baseId: base.id,
        variantId: variant.id,
        topic: base.topic,
        subject: base.subject
      });
    });
    if (groups.length * 2 !== target) return null;
    return {
      date: raw.date,
      target: target,
      groups: groups,
      answered: Math.min(target, toNum(raw.answered, 0)),
      correct: Math.min(target, toNum(raw.correct, 0)),
      cardSeenAt: toNum(raw.cardSeenAt, 0),
      completed: !!raw.completed,
      completedAt: toNum(raw.completedAt, 0)
    };
  }

  function sanitizeMicroStreak(raw) {
    var out = {
      current: 0,
      best: 0,
      missed_days: 0,
      last_eval_date: '',
      last_completed_date: ''
    };
    if (!raw || typeof raw !== 'object') return out;
    out.current = toNum(raw.current, 0);
    out.best = Math.max(out.current, toNum(raw.best, 0));
    out.missed_days = Math.min(30, toNum(raw.missed_days, 0));
    if (isDateKey(raw.last_eval_date)) out.last_eval_date = raw.last_eval_date;
    if (isDateKey(raw.last_completed_date)) out.last_completed_date = raw.last_completed_date;
    return out;
  }

  function sanitizeSession(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var mode = raw.mode;
    if (!MODE_LABELS[mode]) return null;
    var subject = raw.subject;
    if (subject !== 'all' && SUBJECT_KEYS.indexOf(subject) === -1) return null;
    if (subject === 'all' && mode !== 'wrong' && mode !== 'review' && mode !== 'micro') return null;
    if (mode === 'micro' && subject !== 'all') return null;
    if (!Array.isArray(raw.ids)) return null;
    var ids = [];
    raw.ids.forEach(function (id) {
      if (typeof id === 'string' && BANK_MAP[id] && ids.indexOf(id) === -1) ids.push(id);
    });
    if (!ids.length) return null;
    var idx = toNum(raw.idx, 0);
    if (idx >= ids.length) idx = ids.length - 1;
    var picks = {};
    if (raw.picks && typeof raw.picks === 'object') {
      ids.forEach(function (id) {
        var value = raw.picks[id];
        if (value === null || typeof value === 'undefined') return;
        var n = Number(value);
        var q = BANK_MAP[id];
        if (n === Math.floor(n) && n >= 0 && n < q.options.length) picks[id] = n;
      });
    }
    var nextCursor = null;
    if (typeof raw.nextCursor === 'number' && isFinite(raw.nextCursor)) {
      nextCursor = Math.max(0, Math.floor(raw.nextCursor));
    }
    var session = {
      subject: subject,
      mode: mode,
      ids: ids,
      idx: idx,
      picks: picks,
      startedAt: toNum(raw.startedAt, Date.now()) || Date.now(),
      nextCursor: nextCursor
    };
    if (mode === 'micro') {
      var m = raw.micro && typeof raw.micro === 'object' ? raw.micro : {};
      var phase = MICRO_PHASES.indexOf(m.phase) >= 0 ? m.phase : 'card';
      var groupIndex = toNum(m.groupIndex, 0);
      if (groupIndex >= Math.ceil(ids.length / 2)) groupIndex = Math.max(0, Math.ceil(ids.length / 2) - 1);
      var tries = {};
      if (m.tries && typeof m.tries === 'object') {
        ids.forEach(function (id) {
          if (toNum(m.tries[id], 0) === 1) tries[id] = 1;
        });
      }
      session.micro = {
        goalDate: isDateKey(m.goalDate) ? m.goalDate : todayKey(),
        phase: phase,
        groupIndex: groupIndex,
        answered: Math.min(ids.length, toNum(m.answered, 0)),
        correct: Math.min(ids.length, toNum(m.correct, 0)),
        tries: tries
      };
    }
    if (mode === 'wrong' && raw.originMap && typeof raw.originMap === 'object') {
      var originMap = {};
      ids.forEach(function (id) {
        var origin = raw.originMap[id];
        if (typeof origin === 'string' && BANK_MAP[origin] && BANK_MAP[origin].id !== id) {
          originMap[id] = origin;
        }
      });
      session.originMap = originMap;
    }
    return session;
  }

  function sanitizeStudy(raw) {
    var out = { chapters: {} };
    if (!raw || typeof raw !== 'object' || !raw.chapters) return out;
    Object.keys(raw.chapters).forEach(function (id) {
      if (typeof id !== 'string' || id.length > 80) return;
      var rec = raw.chapters[id];
      if (!rec || typeof rec !== 'object') return;
      out.chapters[id] = { doneAt: toNum(rec.doneAt, 0) };
    });
    return out;
  }

  function sanitizeFocus(raw) {
    var out = { date: '', sessions: 0, minutes: 0, active: null };
    if (!raw || typeof raw !== 'object') return out;
    out.date = isDateKey(raw.date) ? raw.date : '';
    out.sessions = Math.max(0, toNum(raw.sessions, 0));
    out.minutes = Math.max(0, toNum(raw.minutes, 0));
    var a = raw.active;
    if (a && typeof a === 'object') {
      var startedAt = toNum(a.startedAt, 0);
      var minutes = toNum(a.minutes, 0);
      if (startedAt > 0 && (minutes === 25 || minutes === 45)) {
        out.active = { startedAt: startedAt, minutes: minutes };
      }
    }
    return out;
  }

  function sanitizeWrongDaily(raw) {
    if (!raw || typeof raw !== 'object' || !isDateKey(raw.date)) return null;
    var pairs = [];
    (Array.isArray(raw.pairs) ? raw.pairs : []).forEach(function (pair) {
      if (!pair || typeof pair !== 'object') return;
      var original = BANK_MAP[pair.originalId];
      var variant = BANK_MAP[pair.variantId];
      if (!original || !variant || original.id === variant.id) return;
      if (pairs.some(function (item) { return item.variantId === variant.id; })) return;
      pairs.push({ originalId: original.id, variantId: variant.id });
    });
    if (!pairs.length) return null;
    var cleared = [];
    (Array.isArray(raw.cleared) ? raw.cleared : []).forEach(function (id) {
      if (typeof id === 'string' && BANK_MAP[id] && cleared.indexOf(id) === -1) cleared.push(id);
    });
    return { date: raw.date, pairs: pairs, cleared: cleared };
  }

  function sanitizeLesson(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (['card', 'example', 'base', 'variant'].indexOf(raw.step) === -1) return null;
    if (typeof raw.chapterId !== 'string' || raw.chapterId.length > 80) return null;
    var base = BANK_MAP[raw.baseId];
    var variant = BANK_MAP[raw.variantId];
    if (!base || !variant || base.id === variant.id) return null;
    var picks = {};
    if (raw.picks && typeof raw.picks === 'object') {
      [base.id, variant.id].forEach(function (id) {
        var n = Number(raw.picks[id]);
        var q = BANK_MAP[id];
        if (n === Math.floor(n) && n >= 0 && n < q.options.length) picks[id] = n;
      });
    }
    return {
      chapterId: raw.chapterId,
      step: raw.step,
      baseId: base.id,
      variantId: variant.id,
      exampleId: BANK_MAP[raw.exampleId] ? raw.exampleId : null,
      picks: picks
    };
  }

  function sanitizeState(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return s;
    s.createdAt = toNum(raw.createdAt, s.createdAt) || Date.now();
    if (isDateKey(raw.examDate)) s.examDate = raw.examDate;
    s.tipDismissed = !!raw.tipDismissed;

    if (raw.totals && typeof raw.totals === 'object') {
      s.totals.answered = toNum(raw.totals.answered, 0);
      s.totals.correct = Math.min(s.totals.answered, toNum(raw.totals.correct, 0));
    }

    SUBJECT_KEYS.forEach(function (key) {
      if (raw.cursor && typeof raw.cursor === 'object') {
        s.cursor[key] = toNum(raw.cursor[key], 0);
      }
    });

    if (raw.days && typeof raw.days === 'object') {
      Object.keys(raw.days).forEach(function (key) {
        if (!isDateKey(key)) return;
        var d = raw.days[key];
        if (!d || typeof d !== 'object') return;
        var rec = {
          answered: toNum(d.answered, 0),
          correct: 0,
          review: toNum(d.review, 0),
          subjects: {}
        };
        rec.correct = Math.min(rec.answered, toNum(d.correct, 0));
        SUBJECT_KEYS.forEach(function (sub) {
          var sd = d.subjects && d.subjects[sub];
          if (sd && typeof sd === 'object') {
            var answered = toNum(sd.answered, 0);
            rec.subjects[sub] = {
              answered: answered,
              correct: Math.min(answered, toNum(sd.correct, 0))
            };
          }
        });
        s.days[key] = rec;
      });
    }

    if (raw.perQuestion && typeof raw.perQuestion === 'object') {
      Object.keys(raw.perQuestion).forEach(function (id) {
        if (!BANK_MAP[id]) return;
        var p = raw.perQuestion[id];
        if (!p || typeof p !== 'object') return;
        var attempts = toNum(p.a, 0);
        var rec = {
          a: attempts,
          c: Math.min(attempts, toNum(p.c, 0)),
          w: Math.min(attempts, toNum(p.w, 0)),
          streak: Math.min(attempts, toNum(p.streak, 0)),
          lastAt: toNum(p.lastAt, 0)
        };
        s.perQuestion[id] = rec;
      });
    }

    if (raw.wrong && typeof raw.wrong === 'object') {
      Object.keys(raw.wrong).forEach(function (id) {
        var q = BANK_MAP[id];
        var p = s.perQuestion[id];
        if (!q || (p && p.streak >= 2)) return;
        var w = raw.wrong[id];
        if (!w || typeof w !== 'object') return;
        var lastChoice = -1;
        var n = Number(w.lastChoice);
        if (n === Math.floor(n) && n >= 0 && n < q.options.length) lastChoice = n;
        s.wrong[id] = {
          times: Math.max(1, toNum(w.times, 1)),
          lastAt: toNum(w.lastAt, Date.now()) || Date.now(),
          lastChoice: lastChoice,
          consecutiveCorrect: Math.max(0, Math.min(2, toNum(w.consecutiveCorrect, 0)))
        };
      });
    }

    s.session = sanitizeSession(raw.session);
    s.daily_micro_goal = sanitizeMicroGoal(raw.daily_micro_goal);
    s.micro_streak = sanitizeMicroStreak(raw.micro_streak);
    s.stars_count = toNum(raw.stars_count, 0);
    if (raw.error_stats && typeof raw.error_stats === 'object') {
      ERROR_TAGS.forEach(function (tag) {
        var count = toNum(raw.error_stats[tag.key], 0);
        if (count > 0) s.error_stats[tag.key] = count;
      });
    }
    s.study = sanitizeStudy(raw.study);
    s.focus = sanitizeFocus(raw.focus);
    s.wrong_daily = sanitizeWrongDaily(raw.wrong_daily);
    s.lesson = sanitizeLesson(raw.lesson);
    return s;
  }

  var storageOK = true;
  var storageMessage = '';
  var state;
  var ui = {
    tab: 'home',
    route: 'tab',
    subject: 'chinese',
    result: null,
    scrollTop: false,
    scrollFeedback: false
  };

  function testStorage() {
    try {
      var probe = '__gd3z_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
    } catch (e) {
      storageOK = false;
      storageMessage = '浏览器当前不允许写入本地存储，学习进度只能在本次打开期间保留。请关闭无痕模式或允许网站存储。';
    }
  }

  function loadState() {
    if (!storageOK) return defaultState();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        storageMessage = '本地学习数据格式异常，已使用空白数据。请尝试恢复备份或检查浏览器存储。';
        return defaultState();
      }
      return sanitizeState(parsed);
    } catch (e) {
      storageMessage = '读取本地学习数据失败，已使用空白数据。若原数据仍在，请尝试刷新或检查浏览器存储设置。';
      return defaultState();
    }
  }

  function saveState() {
    if (!storageOK) return;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      storageOK = false;
      storageMessage = '保存学习数据失败（可能是存储空间不足或隐私模式），本次进度可能无法保留。';
      toast('保存失败，请检查浏览器存储设置');
    }
  }

  /* ---------- 统计 ---------- */

  function dayStats(key) {
    var d = state.days[key];
    if (!d) return { answered: 0, correct: 0, review: 0, subjects: {} };
    if (!d.subjects) d.subjects = {};
    return d;
  }

  function subjectDay(key, subject) {
    var d = dayStats(key);
    var s = d.subjects[subject];
    return s || { answered: 0, correct: 0 };
  }

  function ensureToday() {
    var key = todayKey();
    var d = state.days[key];
    if (!d) {
      d = { answered: 0, correct: 0, review: 0, subjects: {} };
      state.days[key] = d;
    }
    if (!d.subjects) d.subjects = {};
    SUBJECT_KEYS.forEach(function (sub) {
      if (!d.subjects[sub]) d.subjects[sub] = { answered: 0, correct: 0 };
    });
    return d;
  }

  function planTasks() {
    var key = todayKey();
    var day = dayStats(key);
    var tasks = [];
    SUBJECT_KEYS.forEach(function (sub) {
      var answered = subjectDay(key, sub).answered;
      tasks.push({
        key: sub,
        label: SUBJECTS[sub].name + '基础 10 题',
        done: Math.min(answered, 10),
        target: 10,
        raw: answered,
        complete: answered >= 10
      });
    });
    var review = day.review || 0;
    tasks.push({
      key: 'wrong',
      label: '错题复习 5 题',
      done: Math.min(review, 5),
      target: 5,
      raw: review,
      complete: review >= 5
    });
    return tasks;
  }

  function currentStreak() {
    var n = 0;
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    if (!(dayStats(dateKey(d)).answered > 0)) d.setDate(d.getDate() - 1);
    while (dayStats(dateKey(d)).answered > 0) {
      n += 1;
      d.setDate(d.getDate() - 1);
      if (n > 3650) break;
    }
    return n;
  }

  function subjectStats(subject) {
    var list = BANK_BY_SUBJECT[subject] || [];
    var attempts = 0;
    var correct = 0;
    var answeredIds = 0;
    var mastered = 0;
    list.forEach(function (q) {
      var p = state.perQuestion[q.id];
      if (p && p.a > 0) {
        answeredIds += 1;
        attempts += p.a;
        correct += Math.min(p.a, p.c);
        if (p.streak >= 2) mastered += 1;
      }
    });
    return {
      total: list.length,
      attempts: attempts,
      correct: correct,
      answeredIds: answeredIds,
      mastered: mastered,
      accuracy: attempts ? Math.round(correct / attempts * 100) : 0
    };
  }

  function totalMastered() {
    var n = 0;
    Object.keys(state.perQuestion).forEach(function (id) {
      if (BANK_MAP[id] && state.perQuestion[id].streak >= 2) n += 1;
    });
    return n;
  }

  function overallAccuracy() {
    if (!state.totals.answered) return null;
    return Math.round(state.totals.correct / state.totals.answered * 100);
  }

  function wrongIds(subject) {
    return Object.keys(state.wrong).filter(function (id) {
      var q = BANK_MAP[id];
      if (!q) return false;
      return !subject || q.subject === subject;
    }).sort(function (a, b) {
      return (state.wrong[b].lastAt || 0) - (state.wrong[a].lastAt || 0);
    });
  }

  function sessionStats(session) {
    var correct = 0;
    var answered = 0;
    session.ids.forEach(function (id) {
      if (Object.prototype.hasOwnProperty.call(session.picks, id)) {
        answered += 1;
        var q = BANK_MAP[id];
        if (q && session.picks[id] === q.answer) correct += 1;
      }
    });
    return { correct: correct, answered: answered, total: session.ids.length };
  }

  function durationText(start, end) {
    var seconds = Math.max(1, Math.round(((end || Date.now()) - start) / 1000));
    if (seconds < 60) return { value: String(seconds), label: '秒' };
    return { value: String(Math.round(seconds / 60)), label: '分钟' };
  }

  function daysToExam() {
    var target = parseKey(state.examDate) || parseKey(DEFAULT_EXAM_DATE);
    if (!target) return null;
    var now = new Date();
    now.setHours(12, 0, 0, 0);
    return Math.round((target.getTime() - now.getTime()) / DAY_MS);
  }

  function examInfo() {
    var diff = daysToExam();
    var d = parseKey(state.examDate) || parseKey(DEFAULT_EXAM_DATE);
    return {
      diff: diff,
      dateText: d ? d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日' : '',
      week: d ? '星期' + ['日', '一', '二', '三', '四', '五', '六'][d.getDay()] : ''
    };
  }

  function sessionTitle(session) {
    if (session.mode === 'review') return '单题重做';
    if (session.mode === 'micro') return '今日微目标';
    if (session.subject === 'all') return '错题复习';
    return SUBJECTS[session.subject].name;
  }

  /* ---------- 微学习：目标、知识卡、星星 ---------- */

  function daysBetweenKeys(fromKey, toKey) {
    var from = parseKey(fromKey);
    var to = parseKey(toKey);
    if (!from || !to) return 0;
    return Math.max(0, Math.round((to.getTime() - from.getTime()) / DAY_MS));
  }

  function refreshMicroStreak() {
    var st = state.micro_streak;
    var today = todayKey();
    if (!st || st.last_eval_date === today) return;
    var gap = st.last_completed_date ? daysBetweenKeys(st.last_completed_date, today) : 0;
    if (gap >= 2) {
      st.current = 0;
      st.missed_days = Math.min(30, st.missed_days + gap - 1);
    }
    st.last_eval_date = today;
    saveState();
  }

  function markDailyTouched() {
    var st = state.micro_streak;
    if (!st) return;
    var today = todayKey();
    if (st.last_completed_date === today) {
      st.missed_days = 0;
      return;
    }
    if (st.last_completed_date === dateKeyOffset(-1)) st.current += 1;
    else st.current = 1;
    st.last_completed_date = today;
    st.last_eval_date = today;
    st.missed_days = 0;
    st.best = Math.max(st.best || 0, st.current);
    saveState();
  }

  function microTargetToday() {
    return fallbackMode() ? MICRO_REDUCED_TARGET : MICRO_FULL_TARGET;
  }

  function microPairScore(pair) {
    var base = pair.base;
    var wrong = state.wrong[base.id];
    var p = state.perQuestion[base.id];
    var score = wrong ? 100 + Math.min(20, wrong.times) * 5 : 0;
    if (!p || !p.a) score += 40;
    else score += Math.max(0, 40 - Math.round(p.c / p.a * 40));
    if (p && p.streak >= 2) score -= 10;
    return score;
  }

  function buildMicroGoal(target) {
    if (!MICRO_PAIRS.length) return null;
    var slots = target === MICRO_REDUCED_TARGET ? 1 : 2;
    var sorted = MICRO_PAIRS.slice().sort(function (a, b) {
      return microPairScore(b) - microPairScore(a);
    });
    var groups = [];
    var usedIds = {};
    var usedSubjects = {};
    for (var pass = 0; pass < 2 && groups.length < slots; pass++) {
      for (var i = 0; i < sorted.length && groups.length < slots; i++) {
        var pair = sorted[i];
        if (usedIds[pair.base.id] || usedIds[pair.variant.id]) continue;
        if (pass === 0 && usedSubjects[pair.subject]) continue;
        groups.push({
          baseId: pair.base.id,
          variantId: pair.variant.id,
          topic: pair.topic,
          subject: pair.subject
        });
        usedIds[pair.base.id] = true;
        usedIds[pair.variant.id] = true;
        usedSubjects[pair.subject] = true;
      }
    }
    if (!groups.length) return null;
    return {
      date: todayKey(),
      target: groups.length * 2,
      groups: groups,
      answered: 0,
      correct: 0,
      cardSeenAt: 0,
      completed: false,
      completedAt: 0
    };
  }

  function ensureMicroGoal() {
    refreshMicroStreak();
    var today = todayKey();
    if (!state.daily_micro_goal || state.daily_micro_goal.date !== today) {
      var goal = buildMicroGoal(microTargetToday());
      if (goal) {
        state.daily_micro_goal = goal;
        saveState();
      }
    }
    return state.daily_micro_goal;
  }

  function microGoalPercent(goal) {
    if (!goal || !goal.target) return 0;
    return Math.min(100, Math.round((goal.answered || 0) / goal.target * 100));
  }

  function microCardPoints(q) {
    if (q && q.cardPoints && q.cardPoints.length) return q.cardPoints.slice(0, 3);
    var text = MICRO_CARD_HINTS[q.topic];
    if (!text && q.subject) {
      text = '先看清题干问什么，再回看相关概念；把关键词圈出来，能明显降低粗心。';
    }
    if (!text) text = '先别急着算，把已知条件写出来；一步一步来，比一次想完更稳。';
    return String(text).split('；').filter(function (point) { return point.trim(); }).slice(0, 2);
  }

  function microRetryHint(q) {
    var hints = [
      '先回看知识卡的第 1 点，再用它排除一个明显不对的选项。',
      '别急着算，把题干里的关键词圈出来，再看选项。',
      '想想知识卡里的两点，哪一点能直接排除刚才那个选项？',
      '把每个选项和知识卡对一遍，只排除一个也好。'
    ];
    return hints[(idNumber(q.id) + q.topic.length) % hints.length];
  }

  function microBadgeInfo() {
    var stars = state.stars_count || 0;
    var badge = Math.floor(stars / MICRO_STAR_STEP);
    return {
      stars: stars,
      badge: badge,
      next: stars % MICRO_STAR_STEP,
      remain: MICRO_STAR_STEP - (stars % MICRO_STAR_STEP)
    };
  }

  function completeMicroGoal() {
    var goal = state.daily_micro_goal;
    if (!goal || goal.completed) return 0;
    var st = state.micro_streak;
    var today = todayKey();
    goal.completed = true;
    goal.completedAt = Date.now();
    state.stars_count = (state.stars_count || 0) + 1;
    if (st.last_completed_date === dateKeyOffset(-1)) st.current += 1;
    else if (st.last_completed_date !== today) st.current = 1;
    st.last_completed_date = today;
    st.last_eval_date = today;
    st.missed_days = 0;
    st.best = Math.max(st.best, st.current);
    saveState();
    return 1;
  }

  /* ---------- Toast / 弹层 ---------- */

  var toastTimer = null;

  function toast(message) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('show');
    }, 2300);
  }

  var lastFocus = null;

  function openSheet(innerHTML, label) {
    var root = $('#sheet-root');
    if (!root) return;
    root.innerHTML = '<div class="sheet-backdrop" data-action="close-sheet"></div><div class="sheet-panel" role="dialog" aria-modal="true" aria-label="' + esc(label) + '"><div class="sheet-grab" aria-hidden="true"></div>' + innerHTML + '</div>';
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
    lastFocus = document.activeElement;
    var close = root.querySelector('.sheet-close');
    if (close) {
      window.setTimeout(function () {
        try { close.focus({ preventScroll: true }); } catch (e) { close.focus(); }
      }, 60);
    }
  }

  function closeSheet() {
    var root = $('#sheet-root');
    if (!root) return;
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sheet-open');
    root.innerHTML = '';
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); }
    }
    lastFocus = null;
  }

  function sheetHead(title) {
    return '<div class="sheet-head"><h2>' + esc(title) + '</h2><button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭">' + icon('close') + '</button></div>';
  }

  /* ---------- 视图：首页 ---------- */

  function tabbar(active) {
    var count = wrongIds(null).length;
    var items = [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'practice', label: '练习', icon: 'book' },
      { key: 'wrong', label: '错题本', icon: 'flag' },
      { key: 'me', label: '我的', icon: 'user' }
    ];
    return '<nav class="tabbar" aria-label="主导航">' + items.map(function (item) {
      var badge = item.key === 'wrong' && count
        ? '<span class="tab-badge">' + (count > 99 ? '99+' : count) + '</span>'
        : '';
      return '<button type="button" class="tab' + (item.key === active ? ' active' : '') + '" data-tab="' + item.key + '"' + (item.key === active ? ' aria-current="page"' : '') + '>' + icon(item.icon) + '<span>' + item.label + '</span>' + badge + '</button>';
    }).join('') + '</nav>';
  }

  function planItem(task) {
    var pct = Math.min(100, Math.round(task.done / task.target * 100));
    return '<li><button type="button" class="plan-item' + (task.complete ? ' done' : '') + '" data-action="plan-task" data-task="' + task.key + '">'
      + '<span class="plan-check">' + icon('check') + '</span>'
      + '<span class="plan-body">'
      + '<span class="plan-line"><span class="plan-name">' + esc(task.label) + '</span><span class="plan-count">' + task.done + '/' + task.target + '</span></span>'
      + '<span class="mini-bar"><i style="width:' + pct + '%"></i></span>'
      + '</span>'
      + icon('chevron')
      + '</button></li>';
  }

  function microGroupDone(goal, index) {
    if (!goal) return 0;
    return Math.max(0, Math.min(2, (goal.answered || 0) - index * 2));
  }

  function microHomeCard(goal) {
    if (!goal) {
      return '<section class="card micro-card"><div class="micro-empty">今日微目标暂时不可用，请先做一组普通练习。</div></section>';
    }
    var pct = microGoalPercent(goal);
    var badge = microBadgeInfo();
    var targetCount = Math.round(goal.target / 2);
    var hasSession = state.session && state.session.mode === 'micro';
    var cta = goal.completed ? '今日已完成' : (hasSession ? '继续微任务' : '开始微任务');
    var reduced = goal.target === MICRO_REDUCED_TARGET;
    var sub = reduced
      ? '连续两天没完成，今天先做 1 个小任务，找回节奏就好。'
      : '每个小任务：知识卡 → 1 道基础题 → 1 道变式，约 3 分钟。';
    return '<section class="card micro-card">'
      + '<div class="micro-card-top"><span class="eyebrow">TODAY\'S MICRO GOAL</span><span class="micro-star-chip">★ ' + badge.stars + ' 颗星</span></div>'
      + '<div class="micro-card-body">'
      + '<div class="ring micro-ring" style="--p:' + pct + '" role="img" aria-label="今日微目标完成 ' + pct + '%"><div class="ring-in"><b>' + (goal.answered || 0) + '</b><span>/ ' + goal.target + ' 题</span></div></div>'
      + '<div class="micro-copy">'
      + '<h2>' + (goal.completed ? '今天的小目标完成了' : '先拿下 ' + targetCount + ' 个小任务') + '</h2>'
      + '<p>' + esc(sub) + '</p>'
      + '<span class="micro-badge-line">' + icon('target') + (badge.badge ? '已点亮第 ' + badge.badge + ' 枚小徽章 · 再完成 ' + badge.remain + ' 天点亮第 ' + (badge.badge + 1) + ' 枚' : '再完成 ' + badge.remain + ' 天点亮第 1 枚徽章') + '</span>'
      + '</div></div>'
      + '<div class="micro-card-foot">'
      + '<button type="button" class="btn btn-primary btn-sm" data-action="start-micro"' + (goal.completed ? ' disabled aria-disabled="true"' : '') + '>' + icon('play') + cta + '</button>'
      + '<button type="button" class="link-btn" data-action="scroll-micro">查看微任务' + icon('chevron') + '</button>'
      + '</div>'
      + '<div class="micro-streak-line"><span>' + icon('flame') + '连续完成 ' + state.micro_streak.current + ' 天</span><span>共 ' + badge.stars + ' 颗星</span></div>'
      + '</section>';
  }

  function microTaskList(goal) {
    if (!goal) return '';
    var items = goal.groups.map(function (group, index) {
      var done = microGroupDone(goal, index);
      var complete = done >= 2;
      return '<li><div class="micro-task-item' + (complete ? ' done' : '') + '">'
        + '<span class="micro-task-check">' + icon(complete ? 'check' : 'target') + '</span>'
        + '<span class="micro-task-body"><b>' + esc(group.topic) + '</b><small>' + SUBJECTS[group.subject].name + ' · 知识卡 → 基础题 → 变式</small></span>'
        + '<span class="micro-task-count">' + done + '/2</span>'
        + '</div></li>';
    }).join('');
    return '<section class="section" id="micro-section">'
      + '<div class="section-head"><h2>今日微任务</h2><span class="section-hint">' + (goal.completed ? '全部完成' : '小步前进，不赶进度') + '</span></div>'
      + '<div class="card micro-task-card"><ul class="micro-task-list">' + items + '</ul></div>'
      + '<p class="hint center">' + (goal.completed ? '今天已经收工，星星已到账。' : '完成全部小任务，点亮今天的 1 颗星。') + '</p>'
      + '</section>';
  }

  /* ---------- 课表 / 保底 / 专注 ---------- */

  var COURSE_MODULES = {
    math: {
      '集合': '代数基础',
      '不等式': '代数基础',
      '函数概念与性质': '函数基础',
      '指数与对数': '函数基础',
      '三角函数': '三角函数',
      '数列': '数列',
      '平面向量': '平面向量',
      '直线与圆': '解析几何',
      '圆锥曲线基础': '解析几何',
      '概率与统计': '概率统计',
      '立体几何基础': '立体几何'
    },
    chinese: {
      '字音': '语言基础',
      '字形': '语言基础',
      '词语/成语': '语言基础',
      '病句辨析': '语言运用',
      '标点': '语言运用',
      '修辞': '语言运用',
      '文学常识': '阅读与鉴赏',
      '古诗文理解': '阅读与鉴赏',
      '文言实词': '文言文',
      '文言句式或翻译': '文言文',
      '语言表达连贯': '语言运用',
      '应用文常识': '写作与表达'
    },
    english: {
      '阅读理解': '阅读专项',
      '冠词': '语法基础',
      '名词': '语法基础',
      '代词': '语法基础',
      '形容词与副词': '语法基础',
      '介词': '语法基础',
      '时态': '动词',
      '语态': '动词',
      '非谓语动词': '动词',
      '定语从句': '从句',
      '名词性从句': '从句',
      '状语从句': '从句',
      '情态动词': '动词',
      '主谓一致': '语法基础',
      '虚拟语气': '动词',
      '情景交际': '情景交际',
      '词汇辨析': '词汇'
    }
  };

  var COURSE_MODULE_ORDER = {
    english: ['阅读专项', '语法基础', '动词', '从句', '情景交际', '词汇']
  };

  var COURSE = null;

  function getCourse() {
    if (COURSE) return COURSE;
    COURSE = {};

    SUBJECT_KEYS.forEach(function (subject) {
      var list = BANK_BY_SUBJECT[subject] || [];
      var topics = [];
      list.forEach(function (q) {
        if (topics.indexOf(q.topic) === -1) topics.push(q.topic);
      });

      var groups = {};
      topics.forEach(function (topic, index) {
        var moduleName = (COURSE_MODULES[subject] && COURSE_MODULES[subject][topic]) || '基础';
        if (!groups[moduleName]) groups[moduleName] = [];
        var pool = list.filter(function (q) { return q.topic === topic; });
        var pair = (MICRO_PAIRS || []).filter(function (p) {
          return p.subject === subject && p.topic === topic;
        })[0];
        var example = pair ? pair.base : pool[0];
        var base = pair ? pair.base : (pool[1] || example);
        var variant = pair ? pair.variant : (pool[2] || base);

        if (base.id === example.id) {
          base = pool.filter(function (q) { return q.id !== example.id; })[0] || example;
        }
        if (variant.id === base.id || variant.id === example.id) {
          variant = pool.filter(function (q) {
            return q.id !== base.id && q.id !== example.id;
          })[0] || variant;
        }

        var displayTopic = topic === '阅读理解' ? '阅读七类题型识别' : topic;
        groups[moduleName].push({
          id: subject + ':' + topic,
          subject: subject,
          module: moduleName,
          title: topic === '阅读理解' ? displayTopic : '第 ' + (index + 1) + ' 节：' + topic,
          topic: topic,
          exampleId: example.id,
          baseId: base.id,
          variantId: variant.id
        });
      });

      var moduleNames = Object.keys(groups);
      var preferred = COURSE_MODULE_ORDER[subject];
      if (preferred) {
        moduleNames.sort(function (a, b) {
          var ia = preferred.indexOf(a);
          var ib = preferred.indexOf(b);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
      }
      COURSE[subject] = moduleNames.map(function (name) {
        return { name: name, chapters: groups[name] };
      });
    });

    return COURSE;
  }

  function chapterById(id) {
    var course = getCourse();
    for (var s = 0; s < SUBJECT_KEYS.length; s++) {
      var groups = course[SUBJECT_KEYS[s]] || [];
      for (var g = 0; g < groups.length; g++) {
        for (var c = 0; c < groups[g].chapters.length; c++) {
          if (groups[g].chapters[c].id === id) return groups[g].chapters[c];
        }
      }
    }
    return null;
  }

  function chapterDone(id) {
    return !!(state.study.chapters[id] && state.study.chapters[id].doneAt);
  }

  function courseTotalCount() {
    var n = 0;
    var course = getCourse();
    SUBJECT_KEYS.forEach(function (s) {
      (course[s] || []).forEach(function (m) { n += m.chapters.length; });
    });
    return n;
  }

  function courseDoneCount() {
    return Object.keys(state.study.chapters || {}).filter(function (id) {
      return !!chapterById(id) && chapterDone(id);
    }).length;
  }

  function nextUnfinishedChapter() {
    var course = getCourse();
    for (var s = 0; s < SUBJECT_KEYS.length; s++) {
      var groups = course[SUBJECT_KEYS[s]] || [];
      for (var g = 0; g < groups.length; g++) {
        for (var c = 0; c < groups[g].chapters.length; c++) {
          var ch = groups[g].chapters[c];
          if (!chapterDone(ch.id)) return ch;
        }
      }
    }
    return null;
  }

  function recentMissedDays() {
    if (!state.totals.answered) return 0;
    var n = 0;
    for (var i = 1; i <= 2; i++) {
      var day = dayStats(dateKeyOffset(-i));
      if ((day.answered || 0) > 0) break;
      n += 1;
    }
    return n;
  }

  function fallbackMode() {
    if (state.micro_streak && state.micro_streak.last_completed_date === todayKey()) return false;
    var missed = state.micro_streak ? state.micro_streak.missed_days : 0;
    return missed >= 2 || recentMissedDays() >= 2;
  }

  function timetableTasks(goal) {
    var today = todayKey();
    if (fallbackMode()) {
      return [{
        key: 'card',
        label: '今天只看 1 张卡片',
        sub: '休息好了吗？今天慢慢来',
        iconName: 'target',
        done: !!(goal && goal.cardSeenAt),
        action: 'open-daily-card'
      }];
    }

    var next = nextUnfinishedChapter();
    var wrongDaily = state.wrong_daily;
    var cleared = wrongDaily && wrongDaily.date === today ? wrongDaily.cleared.length : 0;
    return [
      {
        key: 'card',
        label: '看 1 张知识卡',
        sub: '先把一个点弄懂，不急着刷题',
        iconName: 'target',
        done: !!(goal && (goal.cardSeenAt || goal.answered > 0)),
        action: 'open-daily-card'
      },
      {
        key: 'chapter',
        label: next ? '学 1 个小节' : '小节已全部点亮',
        sub: next ? next.title + ' · 微课 → 例题 → 基础 → 变式' : '今天可以只复习错题',
        iconName: 'book',
        done: !next,
        action: next ? 'start-chapter' : 'goto-practice',
        chapterId: next ? next.id : ''
      },
      {
        key: 'wrong',
        label: cleared ? '已消灭 ' + cleared + ' 道旧错题' : '消灭 3 道旧错题',
        sub: '连续答对 2 次，原错题就会移出错题本',
        iconName: 'flag',
        done: cleared > 0,
        action: 'start-wrong-daily'
      }
    ];
  }

  function todayPlanHTML(goal) {
    var tasks = timetableTasks(goal);
    var fallback = fallbackMode();
    var rows = tasks.map(function (task, index) {
      return '<li><div class="plan-row' + (task.done ? ' is-done' : '') + '">'
        + '<span class="plan-index">' + (task.done ? icon('check') : (index + 1)) + '</span>'
        + '<span class="plan-copy"><b>' + esc(task.label) + '</b><small>' + esc(task.sub) + '</small></span>'
        + '<span class="plan-cta">' + (task.done ? '已完成' : '待完成') + '</span>'
        + '</div></li>';
    }).join('');

    return '<section class="card today-plan" id="today-plan">'
      + '<div class="today-plan-head"><div><span class="eyebrow">TODAY\'S PLAN</span><h2>今日极简课表</h2></div><span class="home-done">' + (fallback ? '保底' : '小步') + '</span></div>'
      + '<ul class="plan-list">' + rows + '</ul>'
      + '<button type="button" class="btn btn-primary btn-block plan-start" data-action="start-timetable"><span class="btn-ic">' + icon('play') + '</span>' + (fallback ? '开始这张卡' : '开始今天') + '</button>'
      + '<p class="plan-foot">' + (fallback ? '休息好了吗？今天做完这一件小事也算完成。' : '每完成一项会自动打勾；没完成也没关系，明天继续。') + '</p>'
      + '</section>';
  }

  function focusRemainingMs() {
    var active = state.focus && state.focus.active;
    if (!active) return 0;
    return Math.max(0, active.startedAt + active.minutes * 60000 - Date.now());
  }

  function focusEntryHTML() {
    var active = state.focus.active;
    var minutes = active ? Math.max(1, Math.ceil(focusRemainingMs() / 60000)) : 25;
    return '<section class="section"><button type="button" class="card focus-entry" data-action="start-focus">'
      + '<span class="focus-ring">' + minutes + '′</span>'
      + '<span class="focus-copy"><b>' + (active ? '继续专注' : '25 分钟专注') + '</b><small>' + (active ? '正在进行 · 完成后奖励 1 颗星' : '只做一件事，时间到了就休息') + '</small></span>'
      + '<span class="focus-arrow">' + icon('chevron') + '</span>'
      + '</button></section>';
  }

  function startFocus() {
    if (!state.focus) state.focus = { date: '', sessions: 0, minutes: 0, active: null };
    if (!state.focus.active) {
      state.focus.date = todayKey();
      state.focus.active = { startedAt: Date.now(), minutes: 25 };
      saveState();
    }
    ui.route = 'focus';
    ui.scrollTop = true;
    render();
  }

  function finishFocus() {
    var active = state.focus && state.focus.active;
    if (!active) return;
    state.focus.active = null;
    state.focus.date = todayKey();
    state.focus.sessions += 1;
    state.focus.minutes += active.minutes;
    state.stars_count = (state.stars_count || 0) + 1;
    markDailyTouched();
    saveState();
    ui.route = 'tab';
    ui.tab = 'home';
    ui.scrollTop = true;
    render();
    openSheet(sheetHead('完成 ' + active.minutes + ' 分钟专注')
      + '<div class="sheet-body"><div class="focus-reward">' + icon('target')
      + '<b>+1 颗星</b><p>这 ' + active.minutes + ' 分钟只做了一件事，已经很好。休息一下，再决定下一步。</p></div>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="close-sheet">收下星星</button></div></div>',
      '专注完成');
  }

  function exitFocus() {
    if (state.focus && state.focus.active && !window.confirm('退出后计时不会丢失，下次可以继续。确定先离开吗？')) return;
    ui.route = 'tab';
    ui.tab = 'home';
    ui.scrollTop = true;
    render();
  }

  var focusTimer = null;

  function mountFocusClock() {
    if (focusTimer) {
      window.clearInterval(focusTimer);
      focusTimer = null;
    }
    if (ui.route !== 'focus' || !state.focus.active) return;

    function tick() {
      var left = focusRemainingMs();
      var clock = document.getElementById('focus-clock');
      if (clock) {
        var total = Math.floor(left / 1000);
        var mm = Math.floor(total / 60) < 10 ? '0' + Math.floor(total / 60) : String(Math.floor(total / 60));
        var ss = total % 60 < 10 ? '0' + (total % 60) : String(total % 60);
        clock.textContent = mm + ':' + ss;
      }
      if (left <= 0) {
        if (focusTimer) window.clearInterval(focusTimer);
        focusTimer = null;
        finishFocus();
      }
    }
    tick();
    focusTimer = window.setInterval(tick, 1000);
  }

  function viewFocus() {
    if (!state.focus.active) {
      ui.route = 'tab';
      return viewHome();
    }
    return '<div class="focus-screen">'
      + '<header class="focus-top"><button type="button" class="icon-btn" data-action="exit-focus" aria-label="退出专注">' + icon('close') + '</button><span>专注中</span><span></span></header>'
      + '<main class="focus-stage"><span class="focus-label">FOCUS · 25 MIN</span>'
      + '<div class="focus-time" id="focus-clock">25:00</div>'
      + '<p class="focus-sub">这 25 分钟，只做一件事。</p>'
      + '<div class="focus-ring-lg"><span><b>+1</b><small>完成后星星</small></span></div>'
      + '<p class="focus-tip">手机可以锁屏，计时会按真实时间继续。回来时如果已经到点，会自动结算。</p>'
      + '<button type="button" class="btn btn-secondary focus-finish" data-action="exit-focus">先离开</button>'
      + '<p class="focus-note">计时开始后无法暂停，这是它唯一“严格”的地方。</p></main></div>';
  }

  function settleFocusIfNeeded() {
    if (state.focus.active && focusRemainingMs() <= 0) {
      var active = state.focus.active;
      state.focus.active = null;
      state.focus.date = todayKey();
      state.focus.sessions += 1;
      state.focus.minutes += active.minutes;
      state.stars_count = (state.stars_count || 0) + 1;
      saveState();
    }
  }

  function openDailyCard() {
    var goal = ensureMicroGoal();
    var group = goal && goal.groups && goal.groups[0];
    var q = group ? BANK_MAP[group.baseId] : BANK[0];
    if (!q) {
      toast('题库还没准备好');
      return;
    }
    var points = microCardPoints(q);
    openSheet(sheetHead('今天只看一张卡片')
      + '<div class="sheet-body">'
      + '<div class="daily-card-topic">' + esc(SUBJECTS[q.subject].name) + ' · ' + esc(q.topic) + '</div>'
      + '<ol class="daily-card-points">' + points.map(function (point) { return '<li>' + esc(point) + '</li>'; }).join('') + '</ol>'
      + '<p class="sheet-note">不用做题，也不用背整段。看懂这两点，今天就算完成。</p>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="daily-card-done">我记住了</button><button type="button" class="btn btn-secondary" data-action="close-sheet">先休息</button></div>'
      + '</div>', '今天只看一张卡片');
  }

  function dailyCardDone() {
    var goal = ensureMicroGoal();
    if (goal) {
      goal.cardSeenAt = Date.now();
      saveState();
      markDailyTouched();
    }
    closeSheet();
    render();
    toast('今天的小步已经完成');
  }

  function startTimetable() {
    var goal = ensureMicroGoal();
    if (fallbackMode() || !goal || !goal.cardSeenAt) {
      openDailyCard();
      return;
    }
    var next = nextUnfinishedChapter();
    if (next) {
      startChapter(next.id);
      return;
    }
    startWrongDaily();
  }

  function viewHomeLegacy() {
    var key = todayKey();
    var today = dayStats(key);
    var todayAnswered = today.answered || 0;
    var todayCorrect = today.correct || 0;
    var todayAccuracy = todayAnswered ? Math.round(todayCorrect / todayAnswered * 100) : 0;
    var tasks = planTasks();
    var allDone = tasks.every(function (t) { return t.complete; });
    var ringPct = Math.min(100, Math.round(todayAnswered / DAILY_TARGET * 100));
    var info = examInfo();
    var streak = currentStreak();
    var overall = overallAccuracy();
    var count = wrongIds(null).length;

    var greetingText = greeting();
    var heroSub = '按自己的节奏，每天三科各 10 题。';
    if (info.diff !== null) {
      if (info.diff > 0) {
        var target = parseKey(state.examDate) || parseKey(DEFAULT_EXAM_DATE);
        heroSub = '距离 ' + (target.getMonth() + 1) + ' 月 ' + target.getDate() + ' 日高职高考还有 ' + info.diff + ' 天';
      } else if (info.diff === 0) {
        heroSub = '今天就是高职高考日，沉着应考，把会做的题稳稳拿下。';
      } else {
        heroSub = '考试已结束，保持手感，继续巩固基础。';
      }
    }

    var heroPill = todayAnswered
      ? icon('target') + '今日已练 ' + todayAnswered + ' 题 <span class="pill-dot">·</span> 正确率 ' + todayAccuracy + '%'
      : icon('info') + '建议从语文开始 <span class="pill-dot">·</span> 10 题约 5 分钟';

    var title;
    var note;
    if (todayAnswered >= DAILY_TARGET) {
      title = '今日目标已完成';
      note = '已经超过每日 30 题目标，错题复习也别忘了。';
    } else if (todayAnswered > 0) {
      title = '今天已答 ' + todayAnswered + ' 题';
      note = '还差 ' + (DAILY_TARGET - todayAnswered) + ' 题达成今日目标。';
    } else {
      title = '从三科各 10 题开始';
      note = '三科各 10 题，预计 15 分钟，先把基础题变成得分题。';
    }

    var primaryLabel = state.session ? '继续练习' : (allDone ? '再练一组' : '开始今日练习');
    var notice = '';
    if (!storageOK || storageMessage) {
      notice = '<div class="notice notice-danger">' + esc(storageMessage || '本地存储不可用，学习进度可能无法保存。') + '</div>';
    }
    if (!BANK.length) {
      notice += '<div class="notice notice-danger">题库未能加载，请确认 index.html 已内联题库数据。</div>';
    }

    return '<header class="hero">'
      + '<div class="hero-top">'
      + '<div class="brand"><span class="brand-mark">3+</span><div><div class="brand-kicker">GUANGDONG · VOCATIONAL</div><div class="brand-name">3+证书学习</div></div></div>'
      + '<span class="streak-chip">' + icon('flame') + (streak > 0 ? '连续 ' + streak + ' 天' : '从今天开始') + '</span>'
      + '</div>'
      + '<h1 class="hello">' + greetingText + '，今天也稳稳向前</h1>'
      + '<p class="hero-sub">' + esc(heroSub) + '</p>'
      + '<div class="hero-pill">' + heroPill + '</div>'
      + '</header>'
      + '<main class="main home-main">'
      + '<section class="card today-card">'
      + '<div class="today-copy">'
      + '<span class="eyebrow">TODAY\'S FOCUS</span>'
      + '<h2>' + esc(title) + '</h2>'
      + '<p class="today-note">' + esc(note) + '</p>'
      + '<div class="today-actions">'
      + '<button type="button" class="btn btn-primary btn-sm" data-action="start-today">' + icon('play') + primaryLabel + '</button>'
      + '<button type="button" class="link-btn" data-action="scroll-plan">查看任务' + icon('chevron') + '</button>'
      + '</div></div>'
      + '<div class="ring" style="--p:' + ringPct + '" role="img" aria-label="今日完成 ' + ringPct + '%"><div class="ring-in"><b>' + todayAnswered + '</b><span>/ ' + DAILY_TARGET + ' 题</span></div></div>'
      + '</section>'
      + notice
      + '<section class="section" id="plan-section">'
      + '<div class="section-head"><h2>今日任务</h2><span class="section-hint">完成后自动打勾</span></div>'
      + '<div class="card plan-card"><ul class="plan-list">' + tasks.map(planItem).join('') + '</ul></div>'
      + '</section>'
      + '<section class="section">'
      + '<div class="section-head"><h2>科目练习</h2><span class="section-hint">共 ' + BANK.length + ' 道原创题</span></div>'
      + '<div class="subject-grid">' + SUBJECT_KEYS.map(function (sub) {
        var st = subjectStats(sub);
        return '<button type="button" class="subject-tile tone-' + sub + '" data-action="pick-subject" data-subject="' + sub + '" aria-label="进入' + SUBJECTS[sub].name + '练习">'
          + '<span class="subject-icon">' + SUBJECTS[sub].short + '</span>'
          + '<span class="subject-name">' + SUBJECTS[sub].name + '</span>'
          + '<span class="subject-meta">' + (st.attempts ? '正确率 ' + st.accuracy + '%' : '尚未开始') + '</span>'
          + '<span class="mini-bar"><i style="width:' + st.accuracy + '%"></i></span>'
          + '</button>';
      }).join('') + '</div>'
      + '</section>'
      + '<div class="stats-strip">'
      + '<div class="stat"><b>' + streak + '</b><span>连续学习天数</span></div>'
      + '<div class="stat"><b>' + state.totals.answered + '</b><span>累计作答</span></div>'
      + '<div class="stat"><b>' + (overall === null ? '—' : overall + '%') + '</b><span>总正确率</span></div>'
      + '</div>'
      + (count ? '<button type="button" class="reminder" data-action="goto-wrong"><span class="reminder-icon">' + icon('flag') + '</span><span class="reminder-text"><b>错题本还有 ' + count + ' 题待复习</b><span>连续答对 2 次自动移出</span></span>' + icon('chevron') + '</button>' : '')
      + (!isAppMode() && !state.tipDismissed ? '<div class="tip">' + icon('info', 'tip-icon') + '<p><b>装进口袋：</b>用 Safari 打开后，点底部「分享」→「添加到主屏幕」，下次可全屏使用。</p><button type="button" class="tip-close" data-action="dismiss-tip" aria-label="关闭安装提示">' + icon('close') + '</button></div>' : '')
      + '<p class="footnote">数据仅保存在本机浏览器 · 无需账号 · 可断网使用</p>'
      + '</main>'
      + tabbar('home');
  }

  function viewHome() {
    var goal = ensureMicroGoal();
    var badge = microBadgeInfo();
    var info = examInfo();
    var overall = overallAccuracy();
    var count = wrongIds(null).length;
    var greetingText = greeting();
    var heroSub = '今天不追 30 题，先把 2 个小任务弄懂。';

    if (info.diff !== null) {
      if (info.diff > 0) {
        var target = parseKey(state.examDate) || parseKey(DEFAULT_EXAM_DATE);
        heroSub = '距离 ' + (target.getMonth() + 1) + ' 月 ' + target.getDate() + ' 日高职高考还有 ' + info.diff + ' 天';
      } else if (info.diff === 0) {
        heroSub = '今天就是高职高考日，沉着应考，把会做的题稳稳拿下。';
      } else {
        heroSub = '考试已结束，保持手感，继续巩固基础。';
      }
    }

    var heroPill = icon('info') + (fallbackMode()
      ? '今天只做一件小事 <span class="pill-dot">·</span> 慢慢找回节奏'
      : '今日 3 个小步 <span class="pill-dot">·</span> 看卡、学小节、消灭错题');

    var notice = '';
    if (!storageOK || storageMessage) {
      notice = '<div class="notice notice-danger">' + esc(storageMessage || '本地存储不可用，学习进度可能无法保存。') + '</div>';
    }
    if (!BANK.length) {
      notice += '<div class="notice notice-danger">题库未能加载，请确认 index.html 已内联题库数据。</div>';
    }

    return '<header class="hero">'
      + '<div class="hero-top">'
      + '<div class="brand"><span class="brand-mark">3+</span><div><div class="brand-kicker">GUANGDONG · VOCATIONAL</div><div class="brand-name">3+证书学习</div></div></div>'
      + '<span class="streak-chip">' + icon('flame') + (state.micro_streak.current > 0 ? '连续完成 ' + state.micro_streak.current + ' 天' : '从今天开始') + '</span>'
      + '</div>'
      + '<h1 class="hello">' + greetingText + '，今天也稳稳向前</h1>'
      + '<p class="hero-sub">' + esc(heroSub) + '</p>'
      + '<div class="hero-pill">' + heroPill + '</div>'
      + '</header>'
      + '<main class="main home-main">'
      + notice
      + todayPlanHTML(goal)
      + focusEntryHTML()
      + '<section class="section">'
      + '<div class="section-head"><h2>科目练习</h2><span class="section-hint">共 ' + BANK.length + ' 道原创题</span></div>'
      + '<div class="subject-grid">' + SUBJECT_KEYS.map(function (sub) {
        var st = subjectStats(sub);
        return '<button type="button" class="subject-tile tone-' + sub + '" data-action="pick-subject" data-subject="' + sub + '" aria-label="进入' + SUBJECTS[sub].name + '练习">'
          + '<span class="subject-icon">' + SUBJECTS[sub].short + '</span>'
          + '<span class="subject-name">' + SUBJECTS[sub].name + '</span>'
          + '<span class="subject-meta">' + (st.attempts ? '正确率 ' + st.accuracy + '%' : '尚未开始') + '</span>'
          + '<span class="mini-bar"><i style="width:' + st.accuracy + '%"></i></span>'
          + '</button>';
      }).join('') + '</div>'
      + '</section>'
      + '<div class="stats-strip">'
      + '<div class="stat"><b>★ ' + badge.stars + '</b><span>累计星星</span></div>'
      + '<div class="stat"><b>' + state.totals.answered + '</b><span>累计作答</span></div>'
      + '<div class="stat"><b>' + (overall === null ? '—' : overall + '%') + '</b><span>总正确率</span></div>'
      + '</div>'
      + (count ? '<button type="button" class="reminder" data-action="goto-wrong"><span class="reminder-icon">' + icon('flag') + '</span><span class="reminder-text"><b>错题本还有 ' + count + ' 题待复习</b><span>微目标会优先抽到这些薄弱点</span></span>' + icon('chevron') + '</button>' : '')
      + (!isAppMode() && !state.tipDismissed ? '<div class="tip">' + icon('info', 'tip-icon') + '<p><b>装进口袋：</b>用 Safari 打开后，点底部「分享」→「添加到主屏幕」，下次可全屏使用。</p><button type="button" class="tip-close" data-action="dismiss-tip" aria-label="关闭安装提示">' + icon('close') + '</button></div>' : '')
      + '<p class="footnote">数据仅保存在本机浏览器 · 无需账号 · 可断网使用</p>'
      + '</main>'
      + tabbar('home');
  }

  /* ---------- 视图：练习 ---------- */

  function subjectButtons(active) {
    return SUBJECT_KEYS.map(function (sub) {
      return '<button type="button" class="' + (sub === active ? 'active' : '') + '" data-action="select-subject" data-subject="' + sub + '"><i class="dot tone-' + sub + '"></i>' + SUBJECTS[sub].name + '</button>';
    }).join('');
  }

  function modeCard(subject, mode, iconName, title, sub, disabled, danger) {
    return '<button type="button" class="mode-card" data-action="start-quiz" data-subject="' + subject + '" data-mode="' + mode + '"' + (disabled ? ' disabled aria-disabled="true"' : '') + '>'
      + '<span class="mode-icon' + (danger ? ' is-danger' : '') + '">' + icon(iconName) + '</span>'
      + '<span class="mode-text"><span class="mode-title">' + esc(title) + '</span><span class="mode-sub">' + esc(sub) + '</span></span>'
      + icon('chevron')
      + '</button>';
  }

  function resumeCard() {
    var s = state.session;
    if (!s) return '';
    var stats = sessionStats(s);
    var title = sessionTitle(s);
    return '<div class="card resume-card">'
      + '<div class="resume-head"><span class="resume-icon">' + icon('play') + '</span><div><span class="eyebrow">CONTINUE</span><h2>' + esc(title) + ' · 第 ' + (s.idx + 1) + '/' + s.ids.length + ' 题</h2><p class="resume-sub">' + stats.answered + ' 题已答 · 进度已自动保存</p></div></div>'
      + '<div class="resume-actions"><button type="button" class="btn btn-primary" data-action="resume-session">' + icon('play') + '继续练习</button><button type="button" class="btn btn-secondary" data-action="discard-session">放弃</button></div>'
      + '</div>';
  }

  function viewPractice() {
    var key = SUBJECT_KEYS.indexOf(ui.subject) >= 0 ? ui.subject : 'chinese';
    var st = subjectStats(key);
    var list = BANK_BY_SUBJECT[key] || [];
    var topics = [];
    list.forEach(function (q) {
      if (topics.indexOf(q.topic) === -1) topics.push(q.topic);
    });
    var shownTopics = topics.slice(0, 6);
    var moreTopics = topics.length - shownTopics.length;
    var cursor = list.length ? (state.cursor[key] || 0) % list.length : 0;
    var subjectWrong = wrongIds(key).length;
    var resume = resumeCard();
    var notice = (!storageOK) ? '<div class="notice notice-danger">本地存储不可用，进度可能无法保存。</div>' : '';

    return '<header class="page-head">'
      + '<div class="page-head-row"><div><div class="kicker">PRACTICE</div><h1>练习</h1></div><span class="header-badge">' + icon('book') + '题库 ' + BANK.length + ' 题</span></div>'
      + '<p class="page-sub">按科目稳步推进，错题自动收集</p>'
      + '</header>'
      + '<main class="main page-main">'
      + resume
      + notice
      + courseEntryHTML()
      + '<section class="card practice-panel">'
      + '<div class="segmented subject-tabs">' + subjectButtons(key) + '</div>'
      + '<div class="detail-head">'
      + '<span class="subject-icon lg tone-' + key + '">' + SUBJECTS[key].short + '</span>'
      + '<div><h2>' + SUBJECTS[key].name + '</h2><p>题库 ' + list.length + ' 题 · 已掌握 ' + st.mastered + ' 题</p></div>'
      + '<div class="detail-acc"><b>' + (st.attempts ? st.accuracy + '%' : '—') + '</b><span>正确率</span></div>'
      + '</div>'
      + '<div class="progress-row"><span>已答 ' + st.answeredIds + ' / ' + list.length + ' 题</span><span>' + Math.round(st.answeredIds / Math.max(1, list.length) * 100) + '%</span></div>'
      + '<div class="big-bar"><i style="width:' + Math.round(st.answeredIds / Math.max(1, list.length) * 100) + '%"></i></div>'
      + '<div class="topic-row">' + shownTopics.map(function (t) {
        return '<span class="topic-chip">' + esc(t) + '</span>';
      }).join('') + (moreTopics > 0 ? '<span class="topic-chip">+' + moreTopics + '</span>' : '') + '</div>'
      + '</section>'
      + '<div class="mode-list">'
      + modeCard(key, 'seq', 'play', '顺序练习', '从第 ' + (cursor + 1) + ' 题开始 · 每轮 10 题', false, false)
      + modeCard(key, 'random', 'shuffle', '随机练习', '打乱顺序 · 每轮 10 题', false, false)
      + modeCard(key, 'wrong', 'flag', '错题练习', subjectWrong ? '本科错题 ' + subjectWrong + ' 题 · 每轮最多 10 题' : '暂无错题，先做几组练习', subjectWrong === 0, subjectWrong > 0)
      + '</div>'
      + '<p class="hint center">顺序练习会从上次位置继续；错题连续答对 2 次自动移出。</p>'
      + '</main>'
      + tabbar('practice');
  }

  function courseEntryHTML() {
    return '<button type="button" class="card course-entry" data-action="open-course">'
      + '<span class="course-entry-icon">' + icon('book') + '</span>'
      + '<span class="course-entry-body"><span class="eyebrow">KNOWLEDGE MAP</span><b>知识地图 · 按目录学</b><small>科目 → 模块 → 章节，点亮已学小节</small></span>'
      + '<span class="course-entry-count">' + courseDoneCount() + '/' + courseTotalCount() + '</span>'
      + icon('chevron')
      + '</button>';
  }

  function openCourseSheet(subject) {
    var course = getCourse();
    var groups = course[subject] || [];
    var html = sheetHead('知识地图 · ' + SUBJECTS[subject].name)
      + '<div class="sheet-body course-sheet">';

    groups.forEach(function (group) {
      html += '<div class="course-module"><h3>' + esc(group.name) + '</h3><div class="chapter-list">'
        + group.chapters.map(function (ch, index) {
          var done = chapterDone(ch.id);
          return '<button type="button" class="chapter-row' + (done ? ' done' : '') + '" data-action="start-chapter" data-chapter="' + esc(ch.id) + '">'
            + '<span class="chapter-dot">' + (done ? icon('checkCircle') : icon('book')) + '</span>'
            + '<span class="chapter-text"><b>' + esc(ch.title) + '</b><small>' + (done ? '已点亮' : '微课 → 例题 → 基础 → 变式') + '</small></span>'
            + icon('chevron')
            + '</button>';
        }).join('')
        + '</div></div>';
    });
    html += '</div>';
    openSheet(html, '知识地图');
  }

  function startChapter(id) {
    var ch = chapterById(id);
    if (!ch) {
      toast('这一节还没有题目');
      return;
    }
    if (state.session) {
      toast('先完成或放弃当前练习，再开始小节');
      return;
    }
    state.lesson = {
      chapterId: ch.id,
      step: 'card',
      exampleId: ch.exampleId,
      baseId: ch.baseId,
      variantId: ch.variantId,
      picks: {}
    };
    saveState();
    closeSheet();
    ui.route = 'lesson';
    ui.scrollTop = true;
    render();
  }

  function renderLessonQuestion(q, title, lead) {
    var picked = state.lesson && typeof state.lesson.picks[q.id] === 'number' ? state.lesson.picks[q.id] : -1;
    var answered = picked >= 0;
    var correct = picked === q.answer;
    var html = '<div class="lesson-card"><h2>' + title + '</h2><p class="lesson-lead">' + lead + '</p>'
      + '<p class="sheet-stem">' + escLines(q.stem) + '</p>'
      + renderOptions(q, picked);
    if (answered) {
      html += '<div class="feedback ' + (correct ? 'ok' : 'bad') + '">'
        + '<div class="feedback-title">' + icon(correct ? 'checkCircle' : 'closeCircle')
        + (correct ? '答对了' : '还差一点，正确答案是 ' + letter(q.answer)) + '</div>'
        + '<p><b>你的选择：</b>' + letter(picked) + '. ' + esc(q.options[picked] || '') + '</p>'
        + '<p class="explain"><b>解析：</b>' + escLines(q.explanation) + '</p></div>'
        + '<button type="button" class="btn btn-primary btn-block" data-action="lesson-next">'
        + (state.lesson.step === 'base' ? '进入变式' : '完成本节') + '</button>';
    } else {
      html += '<p class="hint center">选一个答案，马上看解析。</p>';
    }
    return html + '</div>';
  }

  function viewLesson() {
    var lesson = state.lesson;
    if (!lesson) {
      ui.route = 'tab';
      return viewPractice();
    }
    var ch = chapterById(lesson.chapterId);
    if (!ch) {
      state.lesson = null;
      ui.route = 'tab';
      return viewPractice();
    }

    var stepIndex = { card: 0, example: 1, base: 2, variant: 3 }[lesson.step] || 0;
    var steps = ['微课', '例题', '基础', '变式'];
    var top = '<header class="lesson-head">'
      + '<button type="button" class="icon-btn" data-action="exit-lesson" aria-label="返回">' + icon('back') + '</button>'
      + '<div><b>' + esc(ch.module) + '</b><small>' + esc(ch.title) + '</small></div>'
      + '<span class="lesson-step-num">' + (stepIndex + 1) + '/4</span>'
      + '</header>'
      + '<div class="lesson-progress"><i style="width:' + ((stepIndex + 1) / 4 * 100) + '%"></i></div>'
      + '<div class="lesson-steps">' + steps.map(function (name, index) {
        return '<span class="' + (index <= stepIndex ? 'on' : '') + '">' + name + '</span>';
      }).join('') + '</div>';

    var body = '';
    var q;
    if (lesson.step === 'card') {
      q = BANK_MAP[lesson.exampleId] || BANK_MAP[lesson.baseId];
      var points = microCardPoints(q);
      body = '<div class="lesson-card"><div class="q-meta"><span class="pill tone-' + q.subject + '">' + SUBJECTS[q.subject].name + '</span><span class="pill">' + esc(q.topic) + '</span></div>'
        + '<h2>' + esc(q.cardTitle || '一分钟微课') + '</h2><p class="lesson-lead">先记住这两点，马上就能用上。</p>'
        + '<ol class="micro-card-points">' + points.map(function (point) { return '<li>' + esc(point) + '</li>'; }).join('') + '</ol>'
        + '<button type="button" class="btn btn-secondary btn-block lesson-video" data-action="lesson-video" data-chapter="' + esc(lesson.chapterId) + '">' + icon('play') + (chapterVideoUrl(ch) ? '播放视频讲解' : '配置视频讲解') + '</button>'
        + '<button type="button" class="btn btn-primary btn-block" data-action="lesson-next">' + icon('play') + '看一道例题</button></div>';
    } else if (lesson.step === 'example') {
      q = BANK_MAP[lesson.exampleId] || BANK_MAP[lesson.baseId];
      body = '<div class="lesson-card"><h2>例题精讲</h2><p class="sheet-stem">' + escLines(q.stem) + '</p>'
        + renderOptions(q, q.answer)
        + '<div class="feedback ok"><div class="feedback-title">' + icon('checkCircle') + '答案：' + letter(q.answer) + '</div>'
        + '<p class="explain">' + escLines(q.explanation) + '</p></div>'
        + '<button type="button" class="btn btn-primary btn-block" data-action="lesson-next">' + icon('play') + '开始基础演练</button></div>';
    } else if (lesson.step === 'base') {
      q = BANK_MAP[lesson.baseId];
      body = renderLessonQuestion(q, '基础演练', '送分题，先稳稳拿下');
    } else if (lesson.step === 'variant') {
      q = BANK_MAP[lesson.variantId];
      body = renderLessonQuestion(q, '变式巩固', '换一个问法，确认真的会了');
    }
    return '<div class="lesson-screen">' + top + '<main class="lesson-main">' + body + '</main></div>';
  }

  function answerLesson(index) {
    var lesson = state.lesson;
    if (!lesson || (lesson.step !== 'base' && lesson.step !== 'variant')) return;
    var q = BANK_MAP[lesson.step === 'base' ? lesson.baseId : lesson.variantId];
    if (!q || typeof lesson.picks[q.id] === 'number') return;
    var selected = Number(index);
    if (!(selected === Math.floor(selected) && selected >= 0 && selected < q.options.length)) return;
    lesson.picks[q.id] = selected;
    saveState();
    render();
  }

  function lessonNext() {
    var lesson = state.lesson;
    if (!lesson) return;
    if (lesson.step === 'card') lesson.step = 'example';
    else if (lesson.step === 'example') lesson.step = 'base';
    else if (lesson.step === 'base') lesson.step = 'variant';
    else if (lesson.step === 'variant') {
      var base = BANK_MAP[lesson.baseId];
      var variant = BANK_MAP[lesson.variantId];
      var baseOk = lesson.picks[base.id] === base.answer;
      var variantOk = lesson.picks[variant.id] === variant.answer;
      if (baseOk && variantOk) {
        state.study.chapters[lesson.chapterId] = { doneAt: Date.now() };
        state.lesson = null;
        markDailyTouched();
        saveState();
        ui.route = 'tab';
        ui.tab = 'practice';
        ui.scrollTop = true;
        render();
        toast('这一节已点亮');
        return;
      }
      lesson.step = 'base';
      lesson.picks = {};
      saveState();
      render();
      toast('再看一遍解析，把这一节补上');
      return;
    }
    saveState();
    ui.scrollTop = true;
    render();
  }

  function exitLesson() {
    if (state.lesson && !window.confirm('退出后本节进度会保留，但还没点亮。确定离开吗？')) return;
    ui.route = 'tab';
    ui.tab = 'practice';
    ui.scrollTop = true;
    render();
  }

  /* ---------- 视图：错题本 ---------- */

  function variantFor(originalId) {
    var q = BANK_MAP[originalId];
    if (!q) return null;
    var pairs = MICRO_PAIRS || [];
    for (var i = 0; i < pairs.length; i++) {
      if (pairs[i].base.id === originalId) return pairs[i].variant;
    }
    var pool = (BANK_BY_SUBJECT[q.subject] || []).filter(function (item) {
      return item.topic === q.topic && item.id !== originalId;
    });
    if (pool.length) return pool[0];
    return null;
  }

  function ensureWrongDaily() {
    var today = todayKey();
    if (state.wrong_daily && state.wrong_daily.date === today) {
      var valid = state.wrong_daily.pairs.filter(function (pair) {
        return !!state.wrong[pair.originalId];
      });
      if (valid.length) {
        state.wrong_daily.pairs = valid;
        return state.wrong_daily;
      }
    }

    var ids = wrongIds(null);
    if (!ids.length) {
      state.wrong_daily = null;
      return null;
    }
    var pairs = [];
    ids.slice(0, 5).forEach(function (originalId) {
      var variant = variantFor(originalId);
      if (!variant) return;
      if (pairs.some(function (pair) { return pair.variantId === variant.id; })) return;
      pairs.push({ originalId: originalId, variantId: variant.id });
    });
    if (!pairs.length) {
      state.wrong_daily = null;
      return null;
    }
    state.wrong_daily = { date: today, pairs: pairs, cleared: [] };
    saveState();
    return state.wrong_daily;
  }

  function startWrongDaily() {
    var daily = ensureWrongDaily();
    if (!daily) {
      toast('错题本已经清空了');
      return;
    }
    var originMap = {};
    daily.pairs.forEach(function (pair) {
      originMap[pair.variantId] = pair.originalId;
    });
    startSession({
      subject: 'all',
      mode: 'wrong',
      ids: daily.pairs.map(function (pair) { return pair.variantId; }),
      idx: 0,
      picks: {},
      startedAt: Date.now(),
      nextCursor: null,
      originMap: originMap
    });
  }

  function viewWrong() {
    var ids = wrongIds(null);
    var count = ids.length;
    var daily = count ? ensureWrongDaily() : null;
    var todayReview = dayStats(todayKey()).review || 0;
    var listHTML = '';
    var startButton = '';

    if (count) {
      listHTML = '<section class="card wrong-daily-card">'
        + '<span class="wrong-daily-icon">' + icon('flag') + '</span>'
        + '<div><b>今天只处理 ' + Math.min(5, count) + ' 道</b><p>连续答对 2 次才移出；答错会重新计数。</p></div>'
        + '</section>'
        + '<section class="section"><div class="section-head"><h2>待复习错题</h2><span class="section-hint">按最近出错排序</span></div><div class="wrong-list">' + ids.map(function (id) {
        var q = BANK_MAP[id];
        var rec = state.wrong[id];
        return '<button type="button" class="wrong-item" data-action="view-wrong" data-id="' + esc(id) + '">'
          + '<span class="wrong-top"><span class="pill tone-' + q.subject + '">' + SUBJECTS[q.subject].name + '</span><span class="pill">' + esc(q.topic) + '</span><span class="wrong-times">错 ' + rec.times + ' 次</span></span>'
          + '<span class="wrong-stem">' + esc(q.stem) + '</span>'
          + '<span class="wrong-foot"><span>最近 ' + formatWhen(rec.lastAt) + '</span><span>查看解析' + icon('chevron') + '</span></span>'
          + '</button>';
      }).join('') + '</div>'
        + '<button type="button" class="btn btn-primary btn-block review-start" data-action="start-wrong-daily">' + icon('play') + '开始今日消灭 · ' + (daily ? daily.pairs.length : 0) + ' 题</button>'
        + '<p class="hint center">连续答对 2 次才移出；答错会重新计数。</p>'
        + '</section>';
    } else {
      listHTML = '<section class="card empty">'
        + '<div class="empty-icon">' + icon('checkCircle') + '</div>'
        + '<h3>错题本已经清空</h3>'
        + '<p>做错变式题才会留下。今天没有旧账，去学一个小节吧。</p>'
        + '<button type="button" class="btn btn-primary" data-action="goto-practice">' + icon('book') + '去练习</button>'
        + '</section>';
    }

    return '<header class="page-head">'
      + '<div class="page-head-row"><div><div class="kicker">MISTAKES</div><h1>错题本</h1></div><span class="header-badge">' + icon('flag') + count + ' 题待复习</span></div>'
      + '<p class="page-sub">每天 3–5 道变式题，做对就移出，不堆积无用负担</p>'
      + '</header>'
      + '<main class="main page-main">'
      + '<div class="stats-strip flush">'
      + '<div class="stat"><b>' + count + '</b><span>待复习</span></div>'
      + '<div class="stat"><b>' + totalMastered() + '</b><span>已掌握</span></div>'
      + '<div class="stat"><b>' + todayReview + '</b><span>今日复习</span></div>'
      + '</div>'
      + listHTML
      + '</main>'
      + tabbar('wrong');
  }

  /* ---------- 视图：我的 ---------- */

  function meMenuRow(action, iconName, title, sub, danger) {
    return '<button type="button" class="menu-row' + (danger ? ' is-danger' : '') + '" data-action="' + action + '">'
      + '<span class="menu-icon">' + icon(iconName) + '</span>'
      + '<span class="menu-text"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>'
      + icon('chevron')
      + '</button>';
  }

  function viewMe() {
    var info = examInfo();
    var streak = currentStreak();
    var mastered = totalMastered();
    var answered = state.totals.answered || 0;
    var cleared = state.wrong_daily && state.wrong_daily.date === todayKey()
      ? state.wrong_daily.cleared.length
      : 0;
    var pendingWrong = Object.keys(state.wrong || {}).length;
    var progressTotal = cleared + pendingWrong;
    var progressPct = progressTotal ? Math.round(cleared / progressTotal * 100) : 0;

    var examTitle;
    if (info.diff === null) examTitle = '设置考试日期';
    else if (info.diff > 0) examTitle = '距离考试还有 ' + info.diff + ' 天';
    else if (info.diff === 0) examTitle = '今天就是考试日';
    else examTitle = '考试已结束 · 继续巩固';

    var positiveStats = [];
    if (streak > 0) positiveStats.push({ label: '连续学习', value: streak, unit: '天' });
    if (mastered > 0) positiveStats.push({ label: '已掌握', value: mastered, unit: '题' });
    if (positiveStats.length < 2) positiveStats.push({ label: '累计练习', value: answered, unit: '题' });
    var statsHTML = answered === 0
      ? '<section class="card me-empty-card">'
        + '<span class="me-empty-mark">' + icon('flame') + '</span>'
        + '<div><b>从第一道题开始</b><p>记录你每一次的微小进步，从今天的第一道题开始。</p></div>'
        + '</section>'
      : '<div class="me-positive-stats' + (positiveStats.length === 1 ? ' is-single' : '') + '">'
        + positiveStats.map(function (item) {
          return '<div class="card me-stat">'
            + '<span class="me-stat-label">' + item.label + '</span>'
            + '<div class="me-stat-value"><b>' + item.value + '</b><small>' + item.unit + '</small></div>'
            + '</div>';
        }).join('')
        + '</div>';

    var progressHTML = progressTotal
      ? '<section class="card me-progress-card">'
        + '<div class="me-progress-head"><h2>错题消灭</h2><span>已消灭 ' + cleared + ' 题</span></div>'
        + '<div class="me-progress-track" role="progressbar" aria-valuenow="' + progressPct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + progressPct + '%"></i></div>'
        + '<p>' + (pendingWrong ? '还剩 ' + pendingWrong + ' 道旧错题，做对变式就会移出。' : '今天没有待消灭的旧错题，保持这个节奏。') + '</p>'
        + '</section>'
      : '';

    return '<header class="page-head me-head">'
      + '<div class="page-head-row"><div><div class="kicker">MY SPACE</div><h1>我的</h1></div>'
      + '<button type="button" class="me-settings-btn" data-action="me-settings" aria-label="设置">' + icon('settings') + '</button>'
      + '</div>'
      + '<p class="page-sub">只保留重要的事：看进度、备份、开始下一小步。</p>'
      + '</header>'
      + '<main class="main page-main me-page">'
      + '<button type="button" class="card exam-card" data-action="exam-date">'
      + '<span class="exam-icon">' + icon('calendar') + '</span>'
      + '<span class="exam-text"><span class="eyebrow">EXAM COUNTDOWN</span><span class="exam-title">' + esc(examTitle) + '</span><span class="exam-sub">' + esc(info.dateText + ' · ' + info.week + ' · 点击修改') + '</span></span>'
      + icon('chevron')
      + '</button>'
      + '<section class="card backup-card me-backup-card">'
      + '<div class="me-backup-head"><span class="me-backup-icon">' + icon('cloud') + '</span>'
      + '<div><h2>数据安全</h2><p>换手机或清理浏览器前，先在这里备份一次。</p></div></div>'
      + '<button type="button" class="btn btn-primary btn-block me-backup-main" data-action="backup">' + icon('cloud') + ' 一键备份数据</button>'
      + '<button type="button" class="me-subtle-link" data-action="data-manage">数据管理' + icon('chevron') + '</button>'
      + '</section>'
      + statsHTML
      + progressHTML
      + '</main>'
      + tabbar('me');
  }

  function renderOptions(q, picked) {
    var answered = typeof picked === 'number' && picked >= 0;
    return '<div class="options" role="group" aria-label="答案选项">' + q.options.map(function (text, index) {
      var cls = 'option';
      var flag = '';
      if (answered) {
        if (index === q.answer) {
          cls += ' is-correct';
          flag = '<span class="opt-flag">正确答案</span>';
        } else if (index === picked) {
          cls += ' is-wrong';
          flag = '<span class="opt-flag is-bad">你的选择</span>';
        } else {
          cls += ' is-dim';
        }
      }
      return '<button type="button" class="' + cls + '" data-option="' + index + '"' + (answered ? ' disabled' : '') + ' aria-label="选项 ' + letter(index) + '">'
        + '<span class="opt-key">' + letter(index) + '</span>'
        + '<span class="opt-text">' + escLines(text) + '</span>'
        + flag
        + '</button>';
    }).join('') + '</div>';
  }

  function renderFeedback(q, picked) {
    var ok = picked === q.answer;
    var html = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '" aria-live="polite">';
    html += '<div class="feedback-title">' + icon(ok ? 'checkCircle' : 'closeCircle') + (ok ? '答对了' : '答错了，正确答案是 ' + letter(q.answer)) + '</div>';
    if (!ok) {
      html += '<p><b>你的选择：</b>' + letter(picked) + '. ' + esc(q.options[picked] || '') + '</p>';
    }
    html += '<p class="explain"><b>解析：</b>' + escLines(q.explanation || '回顾相关知识点。') + (ok ? '' : '<br>本题已收进错题本，连续答对 2 次后移出。') + '</p>';
    return html + '</div>';
  }

  function microGoalForSession(session) {
    var goal = state.daily_micro_goal;
    if (!goal || !session.micro || goal.date !== session.micro.goalDate) return null;
    return goal;
  }

  function microHead(session, subtitle) {
    var goal = microGoalForSession(session);
    var m = session.micro;
    var pct = goal ? Math.min(100, Math.round((m.answered || 0) / goal.target * 100)) : 0;
    return '<header class="quiz-head micro-head">'
      + '<div class="quiz-top">'
      + '<button type="button" class="round-btn" data-action="exit-quiz" aria-label="退出微任务">' + icon('back') + '</button>'
      + '<div class="quiz-title"><b>今日微目标</b><span>' + esc(subtitle) + '</span></div>'
      + '<span class="quiz-score" aria-label="已答对 ' + (m.correct || 0) + ' 题">★ ' + (state.stars_count || 0) + '</span>'
      + '</div>'
      + '<div class="quiz-progress"><i style="width:' + Math.max(2, pct) + '%"></i></div>'
      + '</header>';
  }

  function microFlowStrip(groupIndex, total, phase) {
    var steps = [
      { key: 'card', label: '知识卡' },
      { key: 'base', label: '基础题' },
      { key: 'variant', label: '变式题' }
    ];
    var order = MICRO_PHASES;
    var current = phase === 'base' || phase === 'variant' ? phase : 'card';
    return '<div class="micro-flow" aria-label="微任务步骤">'
      + '<span class="micro-flow-count">第 ' + (groupIndex + 1) + '/' + total + ' 个小任务</span>'
      + '<span class="micro-flow-steps">' + steps.map(function (step) {
        var idx = order.indexOf(step.key);
        var cur = order.indexOf(current);
        return '<span class="micro-flow-step' + (idx === cur ? ' active' : '') + (idx < cur ? ' done' : '') + '">' + step.label + '</span>';
      }).join('<i class="micro-flow-arrow">→</i>') + '</span>'
      + '</div>';
  }

  function viewMicroCard(session) {
    var goal = microGoalForSession(session);
    var m = session.micro;
    if (!goal || !goal.groups[m.groupIndex]) return viewPractice();
    var group = goal.groups[m.groupIndex];
    var q = BANK_MAP[group.baseId];
    if (!q) return viewPractice();
    var points = microCardPoints(q);
    return microHead(session, '第 ' + (m.groupIndex + 1) + '/' + goal.groups.length + ' 个小任务 · 第 1 步')
      + '<main class="quiz-main micro-main">'
      + microFlowStrip(m.groupIndex, goal.groups.length, 'card')
      + '<section class="card micro-card-stage">'
      + '<span class="micro-card-kicker">' + SUBJECTS[group.subject].name + ' · ' + esc(group.topic) + '</span>'
      + '<h2>先看一张知识卡</h2>'
      + '<p class="micro-card-lead">这一小步只记两点，马上就会用到。</p>'
      + '<ul class="micro-points">' + points.map(function (point, index) {
        return '<li><span>' + (index + 1) + '</span><p>' + esc(point) + '</p></li>';
      }).join('') + '</ul>'
      + '<p class="micro-card-tip">' + icon('info') + '不用背整段，理解这两点就够了。</p>'
      + '</section>'
      + '<button type="button" class="btn btn-primary btn-block" data-action="micro-start">' + icon('play') + '开始做题</button>'
      + '<p class="quiz-tip">先看懂，再动笔；慢一点也没关系。</p>'
      + '</main>';
  }

  function renderMicroFeedback(q, picked, isVariant) {
    var ok = picked === q.answer;
    var praise = MICRO_PRAISE[(idNumber(q.id) + q.topic.length) % MICRO_PRAISE.length];
    var comfort = MICRO_COMFORT[(idNumber(q.id) + (isVariant ? 2 : 0)) % MICRO_COMFORT.length];
    var html = '<div class="micro-feedback-wrap">';
    if (!ok) {
      html += '<div class="micro-soft">' + icon('info') + '<p><b>先别急。</b>' + esc(comfort) + '</p></div>';
    }
    html += '<div class="feedback ' + (ok ? 'ok' : 'bad') + ' micro-feedback" aria-live="polite">';
    html += '<div class="feedback-title">' + icon(ok ? 'checkCircle' : 'closeCircle')
      + (ok ? (isVariant ? '变式也拿下了' : '这一步拿下了') : '差一点，正确答案是 ' + letter(q.answer)) + '</div>';
    if (!ok) {
      html += '<p><b>你的选择：</b>' + letter(picked) + '. ' + esc(q.options[picked] || '') + '</p>';
    }
    html += '<p class="explain"><b>解析：</b>' + escLines(q.explanation || '回顾知识卡里的两点。') + (ok ? '' : '<br>本题已收进错题本，之后还会再见到它。') + '</p>';
    html += '</div>';
    if (ok) {
      html += '<div class="micro-praise">' + icon('checkCircle') + '<span>★ ' + esc(praise) + '</span></div>';
    } else {
      html += '<div class="error-tags" data-error-id="' + esc(q.id) + '">'
        + '<span class="error-tags-title">这次更像哪种原因？</span>'
        + ERROR_TAGS.map(function (tag) {
          return '<button type="button" class="error-chip" data-action="micro-error" data-tag="' + tag.key + '">' + esc(tag.label) + '</button>';
        }).join('')
        + '</div>';
    }
    return html + '</div>';
  }

  function viewMicroQuiz(session) {
    var goal = microGoalForSession(session);
    var m = session.micro;
    if (!goal || !goal.groups[m.groupIndex]) return viewPractice();
    if (m.phase === 'card') return viewMicroCard(session);

    var group = goal.groups[m.groupIndex];
    var q = BANK_MAP[session.ids[session.idx]];
    if (!q) return viewPractice();
    var isVariant = m.phase === 'variant';
    var hasPicked = Object.prototype.hasOwnProperty.call(session.picks, q.id);
    var picked = hasPicked ? session.picks[q.id] : -1;
    var tried = !!(m.tries && m.tries[q.id]);
    var baseWrong = false;
    if (isVariant && typeof session.picks[group.baseId] === 'number') {
      baseWrong = session.picks[group.baseId] !== BANK_MAP[group.baseId].answer;
    }
    var isLast = m.groupIndex >= goal.groups.length - 1;
    var nextLabel = isVariant ? (isLast ? '完成今日微目标' : '进入下一个小任务') : '做一道变式题';
    var subtitle = '第 ' + (m.groupIndex + 1) + '/' + goal.groups.length + ' 个小任务 · ' + (isVariant ? '变式题' : '基础题');

    return microHead(session, subtitle)
      + '<main class="quiz-main micro-main">'
      + microFlowStrip(m.groupIndex, goal.groups.length, m.phase)
      + (isVariant && baseWrong ? '<div class="micro-repair">' + icon('info') + '<span><b>补一句：</b>' + esc(microCardPoints(BANK_MAP[group.baseId])[0] || '先看清题干，再套知识卡。') + '</span></div>' : '')
      + '<div class="q-meta"><span class="pill tone-' + q.subject + '">' + SUBJECTS[q.subject].name + '</span><span class="pill">' + esc(q.topic) + '</span><span class="pill">' + (isVariant ? '变式' : '基础') + '</span></div>'
      + '<p class="q-stem">' + escLines(q.stem) + '</p>'
      + renderOptions(q, picked)
      + (tried && !hasPicked ? '<div class="micro-retry" aria-live="polite">' + icon('info') + '<div><b>再试一次。</b><span>' + esc(microRetryHint(q)) + '</span></div></div>' : '')
      + (hasPicked ? renderMicroFeedback(q, picked, isVariant) : '')
      + '<div class="quiz-actions">' + (hasPicked ? '<button type="button" class="btn btn-primary btn-block" data-action="micro-next">' + nextLabel + icon('chevron') + '</button>' : '') + '</div>'
      + (hasPicked || tried ? '' : '<p class="quiz-tip">先想知识卡里的两点，再点选项。</p>')
      + '</main>';
  }

  function viewQuiz() {
    var s = state.session;
    if (!s || !s.ids.length) return viewPractice();
    if (s.mode === 'micro') return viewMicroQuiz(s);
    var q = BANK_MAP[s.ids[s.idx]];
    if (!q) {
      return '<header class="quiz-head"><div class="quiz-top"><button type="button" class="round-btn" data-action="exit-quiz" aria-label="退出练习">' + icon('back') + '</button><div class="quiz-title"><b>题目不可用</b><span>返回练习页重新开始</span></div></div><div class="quiz-progress"><i style="width:0%"></i></div></header>'
        + '<main class="quiz-main"><div class="empty card"><h3>这道题暂时无法显示</h3><p>题库可能已更新，请退出并重新开始练习。</p><button type="button" class="btn btn-primary" data-action="exit-quiz">' + icon('back') + '返回练习</button></div></main>';
    }
    var hasPicked = Object.prototype.hasOwnProperty.call(s.picks, q.id);
    var picked = hasPicked ? s.picks[q.id] : -1;
    var stats = sessionStats(s);
    var progress = Math.max(2, Math.min(100, Math.round((s.idx + (hasPicked ? 1 : 0.25)) / s.ids.length * 100)));
    var isLast = s.idx === s.ids.length - 1;

    return '<header class="quiz-head">'
      + '<div class="quiz-top">'
      + '<button type="button" class="round-btn" data-action="exit-quiz" aria-label="退出练习">' + icon('back') + '</button>'
      + '<div class="quiz-title"><b>' + esc(sessionTitle(s)) + '</b><span>' + MODE_LABELS[s.mode] + ' · 第 ' + (s.idx + 1) + ' / ' + s.ids.length + ' 题</span></div>'
      + '<span class="quiz-score" aria-label="已答对 ' + stats.correct + ' 题">✓ ' + stats.correct + '</span>'
      + '</div>'
      + '<div class="quiz-progress"><i style="width:' + progress + '%"></i></div>'
      + '</header>'
      + '<main class="quiz-main">'
      + '<div class="q-meta"><span class="pill tone-' + q.subject + '">' + SUBJECTS[q.subject].name + '</span><span class="pill">' + esc(q.topic) + '</span><span class="pill">第 ' + (s.idx + 1) + ' 题</span></div>'
      + '<p class="q-stem">' + escLines(q.stem) + '</p>'
      + renderOptions(q, picked)
      + (hasPicked ? renderFeedback(q, picked) : '')
      + '<div class="quiz-actions">' + (hasPicked ? '<button type="button" class="btn btn-primary btn-block" data-action="quiz-next">' + (isLast ? '查看结果' : '下一题') + icon('chevron') + '</button>' : '') + '</div>'
      + (hasPicked ? '' : '<p class="quiz-tip">点击选项提交答案 · 答错自动收进错题本</p>')
      + '</main>';
  }

  /* ---------- 视图：结果 ---------- */

  function viewResult() {
    var r = ui.result;
    if (!r) return viewPractice();
    var isMicro = r.mode === 'micro';
    var pct = r.total ? Math.round(r.correct / r.total * 100) : 0;
    var subjectName = isMicro ? '今日微目标' : (r.mode === 'review' ? '单题重做' : (r.subject === 'all' ? '错题复习' : SUBJECTS[r.subject].name));
    var message;
    if (isMicro) {
      if (pct === 100) message = r.total + ' 步全对，今天很稳';
      else if (pct >= 60) message = '小目标完成，明天继续';
      else message = '完成了，比停在原地多走一步';
    }
    else if (pct === 100) message = '全部答对，状态在线';
    else if (pct >= 80) message = '不错，基础题已经稳住';
    else if (pct >= 60) message = '基础还稳，再补几个漏洞';
    else message = '先稳住基础题，再来一组';

    var elapsed = durationText(r.startedAt, r.finishedAt);
    var reviewItems = r.wrongIds.map(function (id) {
      var q = BANK_MAP[id];
      if (!q) return '';
      return '<button type="button" class="review-item" data-action="view-result-question" data-id="' + esc(id) + '">'
        + '<span class="review-index">' + letter(q.answer) + '</span>'
        + '<span class="review-body"><span class="review-stem">' + esc(q.stem) + '</span><span class="review-answer">正确答案：' + letter(q.answer) + '. ' + esc(q.options[q.answer]) + '</span></span>'
        + icon('chevron')
        + '</button>';
    }).join('');

    var reviewCard = r.wrongIds.length
      ? '<div class="card review-card"><div class="review-head"><h3>本组错题</h3><span>点击查看解析</span></div>' + reviewItems + '</div>'
      : '<div class="card perfect-card">' + icon('checkCircle') + '<h3>本组没有错题</h3><p>这组题全部答对。可以再练一组，或去错题本复习以前的内容。</p></div>';

    var primary = isMicro
      ? '<button type="button" class="btn btn-primary btn-block" data-action="go-home">' + icon('checkCircle') + '收下星星，回到首页</button>'
      : r.mode === 'review'
      ? '<button type="button" class="btn btn-primary btn-block" data-action="exit-wrong">' + icon('flag') + '回到错题本</button>'
      : '<button type="button" class="btn btn-primary btn-block" data-action="result-again">' + icon('refresh') + '再练一组</button>';

    var backLabel = isMicro ? '回到首页' : ((r.subject === 'all' || r.mode === 'review') ? '返回错题本' : '返回练习');

    return '<header class="result-head">'
      + '<div class="result-top"><button type="button" class="round-btn" data-action="exit-result" aria-label="关闭结果">' + icon('close') + '</button><span>' + (isMicro ? '今日微目标' : '练习结果') + '</span><span class="result-head-spacer"></span></div>'
      + '</header>'
      + '<main class="main result-main">'
      + '<section class="card result-hero">'
      + '<div class="score-ring" style="--p:' + pct + '"><div class="score-ring-in"><b>' + pct + '</b><span>%</span></div></div>'
      + '<h1>' + esc(message) + '</h1>'
      + '<p>' + esc(subjectName) + ' · ' + MODE_LABELS[r.mode] + ' · 共 ' + r.total + ' 题</p>'
      + '</section>'
      + (isMicro ? '<div class="micro-reward"><span class="micro-reward-star">★</span><div><b>今日 +' + (r.starsEarned || 1) + ' 颗星</b><small>连续完成 ' + (state.micro_streak.current || 1) + ' 天 · 共 ' + (state.stars_count || 0) + ' 颗星</small></div></div>' : '')
      + '<div class="stats-strip result-strip">'
      + '<div class="stat"><b>' + r.correct + '/' + r.total + '</b><span>答对题数</span></div>'
      + '<div class="stat"><b>' + pct + '%</b><span>本组正确率</span></div>'
      + '<div class="stat"><b>' + elapsed.value + '</b><span>' + elapsed.label + '</span></div>'
      + '</div>'
      + reviewCard
      + '<div class="result-actions">'
      + primary
      + (isMicro ? '' : '<div class="result-row">'
        + '<button type="button" class="btn btn-secondary" data-action="exit-result">' + icon('book') + backLabel + '</button>'
        + '<button type="button" class="btn btn-secondary" data-action="go-home">' + icon('home') + '回到首页</button>'
        + '</div>')
      + '</div>'
      + '<p class="hint center">' + (isMicro ? '明天再来一张知识卡，连续完成会点亮小徽章。' : '错题会自动收进错题本，连续答对 2 次移出。') + '</p>'
      + '</main>';
  }

  /* ---------- 渲染 ---------- */

  function render() {
    var app = $('#app');
    if (!app) return;
    var output;
    if (ui.route === 'quiz' && state.session) output = viewQuiz();
    else if (ui.route === 'result' && ui.result) output = viewResult();
    else if (ui.route === 'lesson' && state.lesson) output = viewLesson();
    else if (ui.route === 'focus') output = viewFocus();
    else {
      ui.route = 'tab';
      if (ui.tab === 'practice') output = viewPractice();
      else if (ui.tab === 'wrong') output = viewWrong();
      else if (ui.tab === 'me') output = viewMe();
      else output = viewHome();
    }
    app.innerHTML = output;
    if (ui.route === 'focus') mountFocusClock();
    if (ui.scrollTop) {
      window.scrollTo(0, 0);
      ui.scrollTop = false;
    }
    if (ui.scrollFeedback) {
      ui.scrollFeedback = false;
      window.requestAnimationFrame(function () {
        var fb = $('.feedback');
        if (!fb || !fb.scrollIntoView) return;
        try { fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { fb.scrollIntoView(); }
      });
    }
  }

  /* ---------- 业务动作 ---------- */

  function switchTab(tab) {
    if (['home', 'practice', 'wrong', 'me'].indexOf(tab) === -1) return;
    ui.tab = tab;
    ui.route = 'tab';
    ui.result = null;
    ui.scrollTop = true;
    render();
  }

  function scrollToPlan() {
    var section = document.getElementById('today-plan');
    if (!section || !section.scrollIntoView) return;
    try { section.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { section.scrollIntoView(); }
  }

  function microStart() {
    var s = state.session;
    if (!s || s.mode !== 'micro' || !s.micro) return;
    s.micro.phase = 'base';
    ui.scrollTop = true;
    saveState();
    render();
  }

  function markMicroError(element) {
    if (!element) return;
    var tag = element.getAttribute('data-tag');
    var found = null;
    ERROR_TAGS.forEach(function (item) {
      if (item.key === tag) found = item;
    });
    if (!found) return;
    state.error_stats[tag] = (state.error_stats[tag] || 0) + 1;
    saveState();
    var wrap = element.closest ? element.closest('.error-tags') : null;
    if (wrap) {
      wrap.classList.add('selected');
      var buttons = wrap.querySelectorAll('.error-chip');
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].disabled = true;
        buttons[i].classList.toggle('selected', buttons[i] === element);
      }
    }
    toast('已记录：' + found.label);
  }

  function startToday() {
    startTimetable();
  }

  function startMicroSession() {
    if (!BANK.length) {
      toast('题库未能加载，暂时无法开始微目标');
      return;
    }
    if (state.session) {
      if (state.session.mode === 'micro') {
        ui.route = 'quiz';
        ui.scrollTop = true;
        render();
      } else {
        toast('先完成或放弃当前练习，再开始今日微目标');
      }
      return;
    }
    var goal = ensureMicroGoal();
    if (!goal || !goal.groups.length) {
      toast('今天的微目标还在准备，先做一组普通练习吧');
      return;
    }
    if (goal.completed) {
      toast('今天的微目标已经完成，明天再来');
      return;
    }
    goal.answered = 0;
    goal.correct = 0;
    var ids = [];
    goal.groups.forEach(function (group) {
      ids.push(group.baseId);
      ids.push(group.variantId);
    });
    startSession({
      subject: 'all',
      mode: 'micro',
      ids: ids,
      idx: 0,
      picks: {},
      startedAt: Date.now(),
      nextCursor: null,
      micro: { goalDate: goal.date, phase: 'card', groupIndex: 0, answered: 0, correct: 0, tries: {} }
    });
  }

  function openSubject(subject) {
    if (SUBJECT_KEYS.indexOf(subject) === -1) return;
    ui.subject = subject;
    ui.tab = 'practice';
    ui.route = 'tab';
    ui.result = null;
    ui.scrollTop = true;
    render();
  }

  function startSession(session) {
    state.session = session;
    ui.result = null;
    ui.route = 'quiz';
    ui.scrollTop = true;
    saveState();
    render();
  }

  function startQuiz(subject, mode) {
    if (!BANK.length) {
      toast('题库未能加载，暂时无法练习');
      return;
    }
    if (!MODE_LABELS[mode] || mode === 'review') mode = 'seq';
    if (subject !== 'all' && SUBJECT_KEYS.indexOf(subject) === -1) subject = 'chinese';
    if (state.session && !window.confirm('还有未完成的练习，开始新的练习会放弃当前进度。继续吗？')) return;

    var ids = [];
    var nextCursor = null;
    var list = subject === 'all' ? [] : (BANK_BY_SUBJECT[subject] || []);

    if (mode === 'wrong') {
      startWrongDaily();
      return;
    } else if (mode === 'seq') {
      if (!list.length) { toast('该科目暂无题目'); return; }
      var start = (state.cursor[subject] || 0) % list.length;
      var count = Math.min(10, list.length);
      for (var i = 0; i < count; i++) ids.push(list[(start + i) % list.length].id);
      nextCursor = (start + count) % list.length;
    } else if (mode === 'random') {
      if (!list.length) { toast('该科目暂无题目'); return; }
      ids = shuffle(list.map(function (q) { return q.id; })).slice(0, Math.min(10, list.length));
    }

    if (!ids.length) {
      toast(mode === 'wrong' ? '错题本是空的，先做几组练习吧' : '暂时没有可用题目');
      return;
    }

    startSession({
      subject: subject,
      mode: mode,
      ids: ids,
      idx: 0,
      picks: {},
      startedAt: Date.now(),
      nextCursor: nextCursor
    });
  }

  function resumeSession() {
    if (!state.session) return;
    ui.route = 'quiz';
    ui.scrollTop = true;
    render();
  }

  function discardSession() {
    if (!state.session) return;
    var wasMicro = state.session.mode === 'micro';
    if (!window.confirm(wasMicro ? '放弃今日微目标？已答题目仍计入统计，但微目标进度会重新开始。' : '放弃当前练习？已答过的题会保留在统计里。')) return;
    if (wasMicro) {
      var goal = microGoalForSession(state.session);
      if (goal && !goal.completed) {
        goal.answered = 0;
        goal.correct = 0;
      }
    }
    state.session = null;
    saveState();
    ui.route = 'tab';
    render();
    toast(wasMicro ? '已放弃今日微目标' : '已放弃当前练习');
  }

  function answerQuestion(index) {
    var s = state.session;
    if (!s) return;
    var q = BANK_MAP[s.ids[s.idx]];
    if (!q) return;
    if (Object.prototype.hasOwnProperty.call(s.picks, q.id)) return;
    var selected = Number(index);
    if (!(selected === Math.floor(selected) && selected >= 0 && selected < q.options.length)) return;

    if (s.mode === 'micro' && s.micro) {
      if (!s.micro.tries) s.micro.tries = {};
      if (!s.micro.tries[q.id] && selected !== q.answer) {
        s.micro.tries[q.id] = 1;
        saveState();
        ui.scrollFeedback = false;
        render();
        return;
      }
    }

    var correct = selected === q.answer;
    var day = ensureToday();
    var wasWrong = !!state.wrong[q.id];
    var originId = s.mode === 'wrong' && s.originMap ? s.originMap[q.id] : null;

    day.answered += 1;
    if (correct) day.correct += 1;
    if (!day.subjects[q.subject]) day.subjects[q.subject] = { answered: 0, correct: 0 };
    day.subjects[q.subject].answered += 1;
    if (correct) day.subjects[q.subject].correct += 1;
    if (wasWrong || originId) day.review += 1;

    var p = state.perQuestion[q.id] || { a: 0, c: 0, w: 0, streak: 0, lastAt: 0 };
    p.a += 1;
    p.lastAt = Date.now();
    if (correct) {
      p.c += 1;
      p.streak += 1;
    } else {
      p.w += 1;
      p.streak = 0;
    }
    state.perQuestion[q.id] = p;

    state.totals.answered += 1;
    if (correct) state.totals.correct += 1;

    var removed = false;
    if (!correct) {
      var wrongId = originId || q.id;
      var old = state.wrong[wrongId];
      state.wrong[wrongId] = {
        times: (old ? old.times : 0) + 1,
        lastAt: Date.now(),
        lastChoice: selected,
        lastVariant: originId ? q.id : '',
        consecutiveCorrect: 0
      };
    } else if (wasWrong || originId) {
      var reviewId = originId || q.id;
      var record = state.wrong[reviewId];
      if (record) {
        record.consecutiveCorrect = (record.consecutiveCorrect || 0) + 1;
        record.lastAt = Date.now();
        if (record.consecutiveCorrect >= 2) {
          delete state.wrong[reviewId];
          if (state.wrong_daily && state.wrong_daily.date === todayKey() && state.wrong_daily.cleared.indexOf(reviewId) === -1) {
            state.wrong_daily.cleared.push(reviewId);
          }
          removed = true;
        }
      }
    }

    s.picks[q.id] = selected;
    if (s.mode === 'micro' && s.micro) {
      s.micro.answered = Math.min(s.ids.length, (s.micro.answered || 0) + 1);
      if (correct) s.micro.correct = Math.min(s.ids.length, (s.micro.correct || 0) + 1);
      var microGoal = microGoalForSession(s);
      if (microGoal) {
        microGoal.answered = Math.max(microGoal.answered || 0, s.micro.answered);
        microGoal.correct = Math.max(microGoal.correct || 0, s.micro.correct);
      }
    }
    saveState();
    ui.scrollFeedback = true;
    render();
    if (removed) toast('连续答对 2 次，已移出错题本');
    if (removed) markDailyTouched();
  }

  function nextQuestion() {
    var s = state.session;
    if (!s) return;
    if (s.mode === 'micro') {
      nextMicroQuestion();
      return;
    }
    if (s.idx < s.ids.length - 1) {
      s.idx += 1;
      ui.scrollTop = true;
      ui.scrollFeedback = false;
      saveState();
      render();
    } else {
      finishSession();
    }
  }

  function nextMicroQuestion() {
    var s = state.session;
    if (!s || s.mode !== 'micro' || !s.micro) return;
    var m = s.micro;
    var goal = microGoalForSession(s);
    if (m.phase === 'base') {
      m.phase = 'variant';
      s.idx = Math.min(s.ids.length - 1, s.idx + 1);
      ui.scrollTop = true;
      ui.scrollFeedback = false;
      saveState();
      render();
      return;
    }
    if (m.phase === 'variant') {
      m.groupIndex += 1;
      if (!goal || m.groupIndex >= goal.groups.length) {
        finishMicroSession();
        return;
      }
      m.phase = 'card';
      s.idx = Math.min(s.ids.length - 1, s.idx + 1);
      ui.scrollTop = true;
      ui.scrollFeedback = false;
      saveState();
      render();
    }
  }

  function finishSession() {
    var s = state.session;
    if (!s) return;
    var stats = sessionStats(s);
    var wrongList = s.ids.filter(function (id) {
      var q = BANK_MAP[id];
      return q && typeof s.picks[id] === 'number' && s.picks[id] !== q.answer;
    });
    var picks = {};
    Object.keys(s.picks).forEach(function (id) { picks[id] = s.picks[id]; });
    var result = {
      subject: s.subject,
      mode: s.mode,
      ids: s.ids.slice(),
      picks: picks,
      startedAt: s.startedAt,
      finishedAt: Date.now(),
      correct: stats.correct,
      total: s.ids.length,
      wrongIds: wrongList
    };
    if (s.mode === 'seq' && typeof s.nextCursor === 'number' && SUBJECT_KEYS.indexOf(s.subject) >= 0) {
      state.cursor[s.subject] = s.nextCursor;
    }
    state.session = null;
    ui.result = result;
    ui.route = 'result';
    ui.scrollTop = true;
    ui.scrollFeedback = false;
    saveState();
    render();
  }

  function finishMicroSession() {
    var s = state.session;
    if (!s || s.mode !== 'micro') return;
    var stats = sessionStats(s);
    var wrongList = s.ids.filter(function (id) {
      var q = BANK_MAP[id];
      return q && typeof s.picks[id] === 'number' && s.picks[id] !== q.answer;
    });
    var picks = {};
    Object.keys(s.picks).forEach(function (id) { picks[id] = s.picks[id]; });
    var goal = microGoalForSession(s);
    if (goal) {
      goal.answered = stats.answered;
      goal.correct = stats.correct;
    }
    var starsEarned = completeMicroGoal();
    var result = {
      subject: 'all',
      mode: 'micro',
      ids: s.ids.slice(),
      picks: picks,
      startedAt: s.startedAt,
      finishedAt: Date.now(),
      correct: stats.correct,
      total: s.ids.length,
      wrongIds: wrongList,
      starsEarned: starsEarned
    };
    state.session = null;
    ui.result = result;
    ui.route = 'result';
    ui.scrollTop = true;
    ui.scrollFeedback = false;
    saveState();
    render();
  }

  function exitQuiz() {
    var s = state.session;
    ui.route = 'tab';
    ui.result = null;
    if (s && s.mode === 'micro') {
      ui.tab = 'home';
    } else if (s && (s.subject === 'all' || s.mode === 'review')) ui.tab = 'wrong';
    else {
      ui.tab = 'practice';
      if (s && SUBJECT_KEYS.indexOf(s.subject) >= 0) ui.subject = s.subject;
    }
    ui.scrollTop = true;
    saveState();
    render();
    if (s) toast(s.mode === 'micro' ? '微目标进度已保存，可在首页继续' : '练习进度已保存，可在练习页继续');
  }

  function exitResult() {
    var r = ui.result;
    ui.result = null;
    ui.route = 'tab';
    if (r && r.mode === 'micro') ui.tab = 'home';
    else if (r && (r.subject === 'all' || r.mode === 'review')) ui.tab = 'wrong';
    else {
      ui.tab = 'practice';
      if (r && SUBJECT_KEYS.indexOf(r.subject) >= 0) ui.subject = r.subject;
    }
    ui.scrollTop = true;
    render();
  }

  function exitWrong() {
    ui.result = null;
    ui.tab = 'wrong';
    ui.route = 'tab';
    ui.scrollTop = true;
    render();
  }

  function resultAgain() {
    var r = ui.result;
    if (!r) return;
    if (r.mode === 'micro') {
      ui.result = null;
      switchTab('home');
      return;
    }
    if (r.mode === 'review') {
      exitWrong();
      return;
    }
    if (r.mode === 'wrong' && !wrongIds(r.subject === 'all' ? null : r.subject).length) {
      toast('错题已经复习完了');
      exitWrong();
      return;
    }
    startQuiz(r.subject, r.mode);
  }

  function startCustomQuiz(id) {
    var q = BANK_MAP[id];
    if (!q) return;
    if (state.session && !window.confirm('还有未完成的练习，开始重做本题会放弃当前进度。继续吗？')) return;
    startSession({
      subject: q.subject,
      mode: 'review',
      ids: [id],
      idx: 0,
      picks: {},
      startedAt: Date.now(),
      nextCursor: null
    });
  }

  function handlePlanTask(task) {
    if (task === 'wrong') startQuiz('all', 'wrong');
    else if (SUBJECT_KEYS.indexOf(task) >= 0) startQuiz(task, 'seq');
  }

  /* ---------- 弹层内容 ---------- */

  function openExamSheet() {
    var body = sheetHead('考试日期')
      + '<div class="sheet-body">'
      + '<p class="sheet-note">设置后用于首页倒计时，只保存在本机。默认日期为 1 月上旬，可按当年考试公告调整。</p>'
      + '<label class="field-label" for="exam-date-input">高职高考日期</label>'
      + '<input class="field" id="exam-date-input" type="date" value="' + esc(state.examDate) + '">'
      + '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="save-exam-date">保存日期</button><button type="button" class="btn btn-secondary" data-action="close-sheet">取消</button></div>'
      + '</div>';
    openSheet(body, '考试日期');
  }

  function openInstallSheet() {
    var intro = isAppMode()
      ? '<p class="sheet-note">当前已在主屏幕 App 模式（或单文件离线版）中运行。若想在另一台 iPhone 上安装，请按下面步骤操作。</p>'
      : '<p class="sheet-note">在 iPhone 的 Safari 中打开本页，然后按下面步骤添加到主屏幕。添加后会以独立窗口全屏运行。</p>';
    var body = sheetHead('安装到主屏幕')
      + '<div class="sheet-badge">' + icon('share') + 'iPhone · Safari</div>'
      + '<ol class="steps">'
      + '<li><b>用 Safari 打开本页</b><span>必须是 Safari；微信、QQ 等内置浏览器不支持添加到主屏幕。</span></li>'
      + '<li><b>点击底部「分享」按钮</b><span>图标是方框加向上箭头，通常位于屏幕底部中间。</span></li>'
      + '<li><b>选择「添加到主屏幕」</b><span>在分享列表中向下滑，找到这个选项。</span></li>'
      + '<li><b>点右上角「添加」</b><span>主屏幕会出现「3+证书学习」图标，点开即可全屏使用。</span></li>'
      + '</ol>'
      + '<p class="sheet-note">如果找不到「添加到主屏幕」，请确认页面通过 HTTPS 打开；直接双击 HTML 文件（file://）时该选项可能受限，可改用本地静态服务器或部署到 HTTPS。</p>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-action="close-sheet">知道了</button></div>';
    openSheet(body, '安装到主屏幕');
  }

  function encodeBackupCode() {
    var json = JSON.stringify(state);
    var utf8 = encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, function (match, hex) {
      return String.fromCharCode(parseInt(hex, 16));
    });
    return 'GD3Z1.' + btoa(utf8);
  }

  function decodeBackupCode(raw) {
    var text = String(raw || '').trim();
    if (text.indexOf('GD3Z1.') === 0) text = text.slice(6);
    if (text.charAt(0) === '{') return JSON.parse(text);
    var binary = atob(text);
    var encoded = '';
    for (var i = 0; i < binary.length; i++) {
      encoded += '%' + ('00' + binary.charCodeAt(i).toString(16)).slice(-2);
    }
    return JSON.parse(decodeURIComponent(encoded));
  }

  function openBackupSheet() {
    var code = encodeBackupCode();
    var body = sheetHead('数据备份码')
      + '<div class="sheet-body">'
      + '<p class="sheet-note">这是一段包含全部学习数据的 Base64 备份码。清理浏览器、换手机前，先复制保存到备忘录或文件 App。</p>'
      + '<div class="backup-warning">' + icon('info') + '恢复时会覆盖当前数据，请先确认。</div>'
      + '<label class="field-label" for="backup-text">备份码</label>'
      + '<textarea class="field field-code" id="backup-text" rows="8" readonly>' + esc(code) + '</textarea>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="copy-backup">' + icon('copy') + '一键复制</button><button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button></div>'
      + '</div>';
    openSheet(body, '数据备份码');
  }

  function openRestoreSheet() {
    var body = sheetHead('从备份码恢复')
      + '<div class="sheet-body">'
      + '<p class="sheet-note">粘贴备份码（GD3Z1 开头），或旧版 JSON。恢复会覆盖当前所有学习数据。</p>'
      + '<label class="field-label" for="restore-text">粘贴备份码</label>'
      + '<textarea class="field field-code" id="restore-text" rows="6" placeholder="GD3Z1..."></textarea>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="do-restore">' + icon('upload') + '恢复数据</button><button type="button" class="btn btn-secondary" data-action="close-sheet">取消</button></div>'
      + '</div>';
    openSheet(body, '从备份码恢复');
  }

  function openMeSettingsSheet() {
    var body = sheetHead('设置')
      + '<div class="sheet-body">'
      + '<div class="menu me-settings-menu">'
      + meMenuRow('video-config', 'play', '教学视频配置', '每节视频链接只保存在本机')
      + meMenuRow('install-help', 'share', '安装到主屏幕', isAppMode() ? '当前已是主屏 App 模式' : 'Safari 分享 → 添加到主屏幕')
      + meMenuRow('data-manage', 'download', '数据管理', '备份、恢复与清空')
      + meMenuRow('about', 'info', '关于本应用', '版本 ' + APP_VERSION + ' · 离线优先')
      + '</div>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button></div>'
      + '</div>';
    openSheet(body, '设置');
  }

  function openDataManageSheet() {
    var body = sheetHead('数据管理')
      + '<div class="sheet-body">'
      + '<p class="sheet-note">本应用没有账号，学习数据只保存在本机。备份码可复制到备忘录或文件 App；恢复会覆盖当前数据。</p>'
      + '<div class="me-data-actions">'
      + '<button type="button" class="btn btn-primary btn-block" data-action="backup">' + icon('download') + ' 一键备份数据</button>'
      + '<button type="button" class="btn btn-secondary btn-block" data-action="restore">' + icon('upload') + ' 从备份码恢复</button>'
      + '<button type="button" class="me-danger-link" data-action="clear-data">' + icon('trash') + ' 清空学习数据</button>'
      + '</div>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button></div>'
      + '</div>';
    openSheet(body, '数据管理');
  }

  function openAboutSheet() {
    var body = sheetHead('关于本应用')
      + '<div class="sheet-badge">' + icon('info') + '版本 ' + APP_VERSION + '</div>'
      + '<div class="sheet-body">'
      + '<p class="sheet-note">面向广东高职高考（3+证书）的轻量学习系统，语文、数学、英语各 32 道原创示例题，含顺序练习、随机练习、错题本、今日计划和考试倒计时。</p>'
      + '<p class="sheet-note">纯静态页面，无账号、无后端、无广告，也不会把你的数据发到任何服务器。全部进度保存在本机浏览器 localStorage 中。</p>'
      + '<p class="sheet-note">清除浏览器网站数据或更换设备前，请先使用「备份学习数据」复制 JSON。考试日期仅为个人提醒，具体安排以教育考试院公告为准。</p>'
      + '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button></div>'
      + '</div>';
    openSheet(body, '关于本应用');
  }

  function renderReviewOptions(q, selected, selectedLabel) {
    return '<div class="compare-options">' + q.options.map(function (text, index) {
      var cls = 'option review';
      var flag = '';
      if (index === q.answer) {
        cls += ' is-correct';
        flag = '<span class="opt-flag">正确答案</span>';
      } else if (index === selected) {
        cls += ' is-wrong';
        flag = '<span class="opt-flag is-bad">' + selectedLabel + '</span>';
      } else {
        cls += ' is-dim';
      }
      return '<div class="' + cls + '"><span class="opt-key">' + letter(index) + '</span><span class="opt-text">' + escLines(text) + '</span>' + flag + '</div>';
    }).join('') + '</div>';
  }

  function wrongSheetBody(q, selected, selectedLabel, actionHTML) {
    var feedback = '<div class="feedback bad">'
      + '<div class="feedback-title">' + icon('closeCircle') + '正确答案：' + letter(q.answer) + '</div>'
      + (selected >= 0 ? '<p><b>' + selectedLabel + '：</b>' + letter(selected) + '. ' + esc(q.options[selected] || '') + '</p>' : '')
      + '<p class="explain"><b>解析：</b>' + escLines(q.explanation || '回顾相关知识点。') + '</p>'
      + '</div>';
    return '<div class="q-meta"><span class="pill tone-' + q.subject + '">' + SUBJECTS[q.subject].name + '</span><span class="pill">' + esc(q.topic) + '</span></div>'
      + '<p class="sheet-stem">' + escLines(q.stem) + '</p>'
      + renderReviewOptions(q, selected, selectedLabel)
      + feedback
      + actionHTML;
  }

  function openWrongSheet(id) {
    var q = BANK_MAP[id];
    var rec = state.wrong[id];
    if (!q || !rec) return;
    var selected = typeof rec.lastChoice === 'number' ? rec.lastChoice : -1;
    var actions = '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="redo-question" data-id="' + esc(id) + '">' + icon('refresh') + '重做本题</button><button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button></div>';
    var body = sheetHead('错题解析')
      + '<div class="sheet-body">'
      + wrongSheetBody(q, selected, '上次选择', actions)
      + '</div>';
    openSheet(body, '错题解析');
  }

  function openResultQuestionSheet(id) {
    var q = BANK_MAP[id];
    var r = ui.result;
    if (!q || !r) return;
    var selected = typeof r.picks[id] === 'number' ? r.picks[id] : -1;
    var actions = '<div class="sheet-actions"><button type="button" class="btn btn-primary" data-action="redo-question" data-id="' + esc(id) + '">' + icon('refresh') + '重做本题</button><button type="button" class="btn btn-secondary" data-action="close-sheet">关闭</button></div>';
    var body = sheetHead('题目解析')
      + '<div class="sheet-body">'
      + wrongSheetBody(q, selected, '你的选择', actions)
      + '</div>';
    openSheet(body, '题目解析');
  }

  /* ---------- 我的：数据操作 ---------- */

  function saveExamDate() {
    var input = document.getElementById('exam-date-input');
    var value = input ? input.value : '';
    if (!isDateKey(value)) {
      toast('请选择有效的考试日期');
      return;
    }
    state.examDate = value;
    saveState();
    closeSheet();
    render();
    toast('考试日期已更新');
  }

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    var ok = false;
    try {
      area.focus();
      area.select();
      area.setSelectionRange(0, area.value.length);
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (window.navigator.clipboard && window.navigator.clipboard.writeText) {
        window.navigator.clipboard.writeText(text).then(resolve, function () {
          if (legacyCopy(text)) resolve();
          else reject(new Error('copy failed'));
        });
      } else if (legacyCopy(text)) {
        resolve();
      } else {
        reject(new Error('copy failed'));
      }
    });
  }

  function copyBackup() {
    var area = document.getElementById('backup-text');
    if (!area) return;
    copyText(area.value).then(function () {
      toast('备份内容已复制');
    }, function () {
      try {
        area.focus();
        area.select();
      } catch (e) { /* ignore */ }
      toast('自动复制失败，请长按选中文本复制');
    });
  }

  function doRestore() {
    var area = document.getElementById('restore-text');
    if (!area) return;
    var raw = area.value.trim();
    if (!raw) {
      toast('请先粘贴备份 JSON');
      return;
    }
    var parsed;
    try {
      parsed = decodeBackupCode(raw);
    } catch (e) {
      toast('备份码格式不正确');
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      toast('备份格式不正确');
      return;
    }
    if (!('v' in parsed) && !('days' in parsed) && !('totals' in parsed) && !('wrong' in parsed)) {
      toast('这不像是本应用的备份');
      return;
    }
    if (!window.confirm('恢复会覆盖当前所有学习数据，确定继续吗？')) return;
    state = sanitizeState(parsed);
    ui.tab = 'home';
    ui.subject = 'chinese';
    ui.route = 'tab';
    ui.result = null;
    ui.scrollTop = true;
    saveState();
    closeSheet();
    render();
    toast('学习数据已恢复');
  }

  function clearData() {
    if (!window.confirm('确定清空全部学习数据？包括练习记录、错题本、练习进度和考试日期设置。此操作不可撤销。')) return;
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    state = defaultState();
    ui.tab = 'home';
    ui.subject = 'chinese';
    ui.route = 'tab';
    ui.result = null;
    ui.scrollTop = true;
    saveState();
    render();
    toast('学习数据已清空');
  }

  /* ---------- 事件 ---------- */

  function handleAction(action, element) {
    switch (action) {
      case 'start-today':
        startToday();
        break;
      case 'start-micro':
        startMicroSession();
        break;
      case 'micro-start':
        microStart();
        break;
      case 'micro-next':
        nextMicroQuestion();
        break;
      case 'micro-error':
        markMicroError(element);
        break;
      case 'scroll-micro':
        scrollToPlan();
        break;
      case 'scroll-plan':
        scrollToPlan();
        break;
      case 'pick-subject':
        openSubject(element.getAttribute('data-subject'));
        break;
      case 'select-subject':
        if (SUBJECT_KEYS.indexOf(element.getAttribute('data-subject')) >= 0) {
          ui.subject = element.getAttribute('data-subject');
          ui.scrollTop = false;
          render();
        }
        break;
      case 'start-quiz':
        startQuiz(element.getAttribute('data-subject'), element.getAttribute('data-mode'));
        break;
      case 'plan-task':
        handlePlanTask(element.getAttribute('data-task'));
        break;
      case 'goto-wrong':
        switchTab('wrong');
        break;
      case 'goto-practice':
        switchTab('practice');
        break;
      case 'open-course':
        openCourseSheet(ui.subject);
        break;
      case 'start-chapter':
        startChapter(element.getAttribute('data-chapter'));
        break;
      case 'lesson-next':
        lessonNext();
        break;
      case 'lesson-video':
        openLessonVideoSheet(element.getAttribute('data-chapter'));
        break;
      case 'exit-lesson':
        exitLesson();
        break;
      case 'start-wrong-daily':
        startWrongDaily();
        break;
      case 'start-timetable':
        startTimetable();
        break;
      case 'open-daily-card':
        openDailyCard();
        break;
      case 'daily-card-done':
        dailyCardDone();
        break;
      case 'start-focus':
        startFocus();
        break;
      case 'exit-focus':
        exitFocus();
        break;
      case 'dismiss-tip':
        state.tipDismissed = true;
        saveState();
        render();
        break;
      case 'resume-session':
        resumeSession();
        break;
      case 'discard-session':
        discardSession();
        break;
      case 'exit-quiz':
        exitQuiz();
        break;
      case 'quiz-next':
        nextQuestion();
        break;
      case 'exit-result':
        exitResult();
        break;
      case 'exit-wrong':
        exitWrong();
        break;
      case 'go-home':
        ui.result = null;
        switchTab('home');
        break;
      case 'result-again':
        resultAgain();
        break;
      case 'review-all-wrong':
        startQuiz('all', 'wrong');
        break;
      case 'view-wrong':
        openWrongSheet(element.getAttribute('data-id'));
        break;
      case 'view-result-question':
        openResultQuestionSheet(element.getAttribute('data-id'));
        break;
      case 'redo-question':
        closeSheet();
        startCustomQuiz(element.getAttribute('data-id'));
        break;
      case 'exam-date':
        openExamSheet();
        break;
      case 'save-exam-date':
        saveExamDate();
        break;
      case 'install-help':
        openInstallSheet();
        break;
      case 'me-settings':
        openMeSettingsSheet();
        break;
      case 'data-manage':
        openDataManageSheet();
        break;
      case 'backup':
        openBackupSheet();
        break;
      case 'restore':
        openRestoreSheet();
        break;
      case 'video-config':
        openVideoConfigSheet();
        break;
      case 'save-video-config':
        saveVideoConfig();
        break;
      case 'clear-video-links':
        clearVideoLinks();
        break;
      case 'clear-data':
        closeSheet();
        clearData();
        break;
      case 'about':
        openAboutSheet();
        break;
      case 'copy-backup':
        copyBackup();
        break;
      case 'do-restore':
        doRestore();
        break;
      case 'close-sheet':
        closeSheet();
        break;
      default:
        break;
    }
  }

  function onClick(event) {
    var tabEl = event.target.closest ? event.target.closest('[data-tab]') : null;
    if (tabEl) {
      switchTab(tabEl.getAttribute('data-tab'));
      return;
    }
    var optionEl = event.target.closest ? event.target.closest('[data-option]') : null;
    if (optionEl) {
      if (optionEl.disabled) return;
      if (ui.route === 'lesson') answerLesson(optionEl.getAttribute('data-option'));
      else answerQuestion(optionEl.getAttribute('data-option'));
      return;
    }
    var actionEl = event.target.closest ? event.target.closest('[data-action]') : null;
    if (!actionEl) return;
    event.preventDefault();
    handleAction(actionEl.getAttribute('data-action'), actionEl);
  }

  function onKeyDown(event) {
    if (event.key !== 'Escape') return;
    var root = $('#sheet-root');
    if (root && root.classList.contains('open')) closeSheet();
  }

  /* ---------- Service Worker 更新提示 ---------- */

  function initServiceWorkerUpdatePrompt() {
    if (window.__STANDALONE__ === true || window._STANDALONE__ === true) return;
    if (!('serviceWorker' in window.navigator)) return;
    if (!/^https?:$/.test(window.location.protocol)) return;

    var sw = window.navigator.serviceWorker;
    var isRefreshing = false;
    var isReloading = false;
    var hadController = !!sw.controller;

    sw.addEventListener('controllerchange', function () {
      if (!hadController) {
        hadController = true;
        return;
      }
      if (!isRefreshing || isReloading) return;
      isReloading = true;
      isRefreshing = false;
      window.location.reload();
    });

    function showUpdateToast(worker) {
      if (document.getElementById('sw-update-toast')) return;

      var toast = document.createElement('div');
      toast.id = 'sw-update-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.style.cssText =
        'position:fixed;bottom:calc(60px + env(safe-area-inset-bottom, 0px));' +
        'left:50%;transform:translateX(-50%);background:#123f33;color:#ffffff;' +
        'padding:12px 16px;border-radius:12px;display:flex;align-items:center;' +
        'gap:12px;z-index:9999;font-size:14px;line-height:1.4;' +
        'box-shadow:0 6px 20px rgba(0,0,0,0.24);width:calc(100% - 32px);' +
        'max-width:420px;box-sizing:border-box;';
      toast.innerHTML =
        '<span style="flex:1;min-width:0;">发现新版本，请刷新以获取最新内容</span>' +
        '<button type="button" id="sw-refresh-btn" style="flex:0 0 auto;' +
        'background:#d7b97a;color:#123f33;border:none;padding:7px 14px;' +
        'border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;' +
        'white-space:nowrap;touch-action:manipulation;' +
        '-webkit-tap-highlight-color:transparent;">刷新</button>';
      document.body.appendChild(toast);

      var btn = document.getElementById('sw-refresh-btn');
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (isRefreshing) return;
        isRefreshing = true;
        var label = toast.querySelector('span');
        var fallback = null;
        btn.disabled = true;
        btn.textContent = '等待接管';
        try {
          if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
        } catch (e) {
          label.textContent = '更新已下载，请完全关闭 App 后重新打开';
        }
        fallback = window.setTimeout(function () {
          if (isRefreshing && !isReloading) {
            label.textContent = '更新已下载，请完全关闭 App 后重新打开';
            btn.textContent = '关闭';
            btn.disabled = false;
            btn.onclick = function () {
              if (toast.parentNode) toast.parentNode.removeChild(toast);
            };
          }
        }, 4000);
        toast.__updateFallback = fallback;
      });
    }

    function watchRegistration(registration) {
      if (!registration) return;
      if (registration.waiting && sw.controller) showUpdateToast(registration.waiting);

      registration.addEventListener('updatefound', function () {
        var newWorker = registration.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', function () {
          if (newWorker.state === 'installed' && sw.controller) {
            showUpdateToast(newWorker);
          }
        });
      });
    }

    function register() {
      try {
        sw.register('./sw.js', { scope: './' }).then(watchRegistration).catch(function () {
          /* 注册失败不影响主功能 */
        });
      } catch (e) {
        /* 忽略，离线缓存为增强能力 */
      }
    }

    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  /* ---------- 启动 ---------- */

  function init() {
    testStorage();
    state = loadState();
    settleFocusIfNeeded();
    ui.tab = 'home';
    ui.route = 'tab';
    ui.subject = 'chinese';
    render();
    initServiceWorkerUpdatePrompt();
  }

  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeyDown);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
