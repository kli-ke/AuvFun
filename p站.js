var __UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var __BASE = "https://www.pixiv.net";
var __CDN = "https://i.pixiv.re";
var __TIMEOUT = 20000;
var __PAGES = {}; /* detail 阶段预取的页图，play 直接用，避免播放页再发请求 */
var __COVER = {};

/* 清晰度：small=540px（体积约 1/5，加载快）  regular=1200px（清晰，慢 3-5 倍） */
var __SIZE = "small";

var __COOKIE = "PHPSESSID=131210874_p3EOOaYvKSYSGCHOPReQcvJTxn8Yv2oF";

/* ---------------- 网络 ---------------- */

function __hdr() {
  var h = {
    "Referer": __BASE + "/",
    "User-Agent": __UA,
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9"
  };
  if (__COOKIE) h["Cookie"] = __COOKIE;
  return h;
}

function __text(r) {
  if (r == null) return "";
  if (typeof r === "string") return r;
  if (typeof r.body === "string") return r.body;
  if (typeof r.data === "string") return r.data;
  if (typeof r.content === "string") return r.content;
  return "";
}

function __get(url) {
  try {
    var r = request(url, { method: "GET", headers: __hdr(), timeout: __TIMEOUT });
    return __text(r);
  } catch (e) {
    return "";
  }
}

function __json(url, ref) {
  var t = "";
  try {
    var h = __hdr();
    if (ref) h["Referer"] = ref;
    var r = request(url, { method: "GET", headers: h, timeout: __TIMEOUT });
    t = __text(r);
  } catch (e) {
    return null;
  }
  if (!t) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}

/* 由第一张图推导整套页图：_p0 → _p1/_p2 …，路径前缀原样保留 */
function __series(one, pages) {
  if (!one) return [];
  var u = __img(one);
  var m = u.match(/_p(\d+)(_[a-z0-9]*)?\.(jpg|png|gif|jpeg)/i);
  if (!m || !pages || pages < 1) return [u];
  var pre = u.slice(0, m.index);
  var tail = (m[2] || "") + "." + m[3];
  var out = [];
  for (var i = 0; i < pages; i++) out.push(pre + "_p" + i + tail);
  return out;
}

function __pick(u) {
  if (!u) return "";
  if (__SIZE === "regular") return u.regular || u.small || u.thumb || u.original || "";
  return u.small || u.thumb || u.regular || u.original || "";
}

/* 图床域名换到免 Referer 的镜像 */
function __img(u) {
  if (!u) return "";
  return String(u).replace("i.pximg.net", "i.pixiv.re").replace(/^http:\/\//, "https://");
}

/* 封面兜底：接口不给图时，从作品页 HTML 里抠 og:image */
function __og(pid) {
  var h = __hdr();
  h["Accept"] = "text/html,application/xhtml+xml";
  var t = "";
  try {
    var r = request(__BASE + "/artworks/" + pid, { method: "GET", headers: h, timeout: __TIMEOUT });
    t = __text(r);
  } catch (e) { return ""; }
  if (!t) return "";
  var m = t.match(/property="og:image"\s+content="([^"]+)"|content="([^"]+)"\s+property="og:image"/i);
  var u = m ? (m[1] || m[2]) : "";
  if (!u) return "";
  /* og:image 是 540 缩略，把尺寸段去掉更像原图 */
  u = u.replace(/\/c\/[0-9]+x[0-9]+[_a-z0-9]*\//, "/c/540x540_70/");
  return __img(u);
}

/* ---------------- 工具 ---------------- */

function __clean(s) {
  return String(s == null ? "" : s).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function __cut(s, n) {
  s = __clean(s);
  return s.length > n ? s.slice(0, n) : s;
}

var __RANK_MODES = [
  { key: "daily", name: "今日排行" },
  { key: "weekly", name: "本周排行" },
  { key: "monthly", name: "本月排行" },
  { key: "rookie", name: "新人榜" }
];

/* 排行榜 → 卡片 */
function __rankCards(mode, limit) {
  var j = __json(__BASE + "/ranking.php?mode=" + mode + "&format=json&p=1");
  if (!j || !j.contents) return [];
  var arr = j.contents, out = [];
  for (var i = 0; i < arr.length && out.length < limit; i++) {
    var it = arr[i];
    if (!it || !it.illust_id) continue;
    out.push({
      id: String(it.illust_id),
      name: __cut(it.title, 40),
      pic: __img(it.url),
      url: __img(it.url),
      remarks: __cut(it.user_name || "", 20)
    });
  }
  return out;
}

/* 搜索结果 → 卡片 */
function __searchCards(kw, page, limit) {
  var p = parseInt(page, 10) || 1;
  var e = encodeURIComponent(kw);
  var j = __json(__BASE + "/ajax/search/artworks/" + e + "?word=" + e +
    "&order=date_d&mode=all&p=" + p + "&s_mode=s_tag&type=all&lang=zh");
  var out = [];
  if (!j || !j.body) return out;
  var data = (j.body.illustManga && j.body.illustManga.data) || j.body.data || [];
  for (var i = 0; i < data.length && out.length < limit; i++) {
    var it = data[i];
    if (!it || !it.id) continue;
    out.push({
      id: String(it.id),
      name: __cut(it.title, 40),
      pic: __img(it.url),
      url: __img(it.url),
      remarks: __cut((it.userName || "") + " · " + (it.pageCount || 1) + "p", 26)
    });
  }
  return out;
}

/* ---------------- 契约 ---------------- */

function config() {
  return { kind: "comic", imageDecode: true, title: "Pixiv" };
}

function homeSections() {
  var secs = [];
  for (var i = 0; i < __RANK_MODES.length; i++) {
    var cards = __rankCards(__RANK_MODES[i].key, 12);
    if (cards.length) secs.push({ title: __RANK_MODES[i].name, items: cards });
  }
  if (!secs.length) {
    secs.push({ title: "热门", items: __searchCards("初音ミク", 1, 12) });
  }
  return secs;
}

function categories() {
  var out = [];
  for (var i = 0; i < __RANK_MODES.length; i++) {
    out.push({ key: __RANK_MODES[i].key, title: __RANK_MODES[i].name });
  }
  out.push({ key: "search-hot", title: "热门标签" });
  return out;
}

function searchFiltered(keyword, ext, page) {
  var cid = "daily";
  if (ext) {
    if (typeof ext === "string") cid = ext;
    else if (ext.key) cid = ext.key;
    else if (ext.id) cid = ext.id;
  }
  if (cid === "search-hot") {
    var kw = keyword && String(keyword).length ? String(keyword) : "オリジナル";
    return __searchCards(kw, page, 24);
  }
  var cards = __rankCards(cid, 40);
  return cards;
}

function search(keyword, page) {
  var kw = __clean(keyword);
  if (!kw) { var hs = homeSections(); return hs.length ? hs[0].items : []; }
  return __searchCards(kw, page, 24);
}

function detail(id) {
  var pid = String(id == null ? "" : id).replace(/[^0-9]/g, "");
  if (!pid) return null;
  var j = __json(__BASE + "/ajax/illust/" + pid);
  if (!j || !j.body) return null;
  var b = j.body;
  var tags = [];
  if (b.tags && b.tags.tags) {
    for (var i = 0; i < b.tags.tags.length && i < 12; i++) tags.push(b.tags.tags[i].tag);
  }
  var cover = "";
  if (b.urls) cover = __img(__pick(b.urls) || b.urls.mini);
  if (!cover) cover = __og(pid);
  if (cover) __COVER[pid] = cover;
  var pages = parseInt(b.pageCount, 10) || 1;

  /* 预取页图并缓存：这样 play 阶段零请求，规避播放页网络异常 */
  var one = b.urls ? (__pick(b.urls) || b.urls.mini) : "";
  var list = __series(one, pages);
  if (list.length) {
    __PAGES[pid] = { urls: list, name: __clean(b.illustTitle || pid) };
  }

  return {
    id: pid,
    name: __clean(b.illustTitle || b.title || pid),
    pic: cover,
    desc: __clean((b.userName || "") + " · " + tags.join(" / ")),
    remarks: pages + " 页 · " + (b.illustType === 2 ? "漫画" : "插画"),
    episodes: [{
      name: "全篇（" + pages + " 页）",
      flag: pid,
      url: __BASE + "/artworks/" + pid
    }]
  };
}

function play(flag) {
  var pid = String(flag == null ? "" : flag).replace(/[^0-9]/g, "");
  if (!pid) return null;
  var ref = __BASE + "/artworks/" + pid;
  var urls = [], cached = null, cname = "";

  /* 0 路：detail 阶段已算好的，直接返回 */
  cached = __PAGES[pid];
  if (cached && cached.urls && cached.urls.length) {
    urls = cached.urls;
    cname = cached.name || pid;
  }

  /* A 路：官方分页接口（最准） */
  var pj = urls.length ? null : __json(__BASE + "/ajax/illust/" + pid + "/pages", ref);
  if (pj && pj.body && pj.body.length) {
    for (var i = 0; i < pj.body.length; i++) {
      var u = pj.body[i].urls;
      if (!u) continue;
      var pick = __pick(u);
      if (pick) urls.push(__img(pick));
    }
  }

  /* B 路：详情 + 按 _pN 规则推导（A 路失效时兜底） */
  var dj = urls.length ? null : __json(__BASE + "/ajax/illust/" + pid, ref);
  var pages = 1, name = cname || pid, one = "";
  if (dj && dj.body) {
    var b = dj.body;
    pages = parseInt(b.pageCount, 10) || 1;
    if (b.illustTitle) name = __clean(b.illustTitle);
    if (b.urls) one = __pick(b.urls);
  }
  if (!urls.length) urls = __series(one, pages);
  if (!urls.length) {
    var og = __og(pid) || __COVER[pid] || "";
    if (og) urls.push(og);
  }
  if (!urls.length) return null;

  return {
    url: urls[0],
    urls: urls,
    images: urls,
    content: urls,
    type: "images",
    title: __cut(name, 40) + " · " + urls.length + " 页",
    referer: __CDN + "/"
  };
}
