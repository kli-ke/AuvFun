/* pixiv 漫画源 · Auv 版（漫画增强） */
var __UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
var __BASE = "https://www.pixiv.net";
var __CDN = "https://i.pixiv.re";
var __PX_CK = "PHPSESSID=131210874_p3EOOaYvKSYSGCHOPReQcvJTxn8Yv2oF";
var __T = 20000;
var __PAGES = {};
var __COVER = {};

function __ck() {
  var out = {};
  var add = function (s) {
    if (!s) return;
    String(s).split(/;\s*/).forEach(function (p) {
      var i = p.indexOf("=");
      if (i < 1) return;
      out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
    });
  };
  add(__PX_CK);
  try { add(getCookies("https://www.pixiv.net")); } catch (e) {}
  try { add(String(getItem("px_ck", "") || "")); } catch (e) {}
  return out;
}
function __ckStr(j) {
  var a = [];
  for (var k in j) if (j[k]) a.push(k + "=" + j[k]);
  return a.join("; ");
}
function __hasCk() {
  var j = __ck();
  return !!(j.PHPSESSID || j.sessionid || j.device_token);
}
function __hdr(accept) {
  var h = {
    "Referer": __BASE + "/",
    "User-Agent": __UA,
    "Accept": accept || "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9,ja;q=0.8"
  };
  var c = __ckStr(__ck());
  if (c) h["Cookie"] = c;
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
function __json(url, ref, accept) {
  var t = "";
  try {
    var h = __hdr(accept);
    if (ref) h["Referer"] = ref;
    t = __text(request(url, { method: "GET", headers: h, timeout: __T }));
  } catch (e) { return null; }
  if (!t) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}
function __img(u) {
  if (!u) return "";
  return String(u).replace("i.pximg.net", "i.pixiv.re").replace(/^http:\/\//, "https://");
}
function __pick(u) {
  if (!u) return "";
  return u.small || u.thumb || u.regular || u.original || "";
}
function __clean(s) {
  return String(s == null ? "" : s).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}
function __cut(s, n) {
  s = __clean(s);
  return s.length > n ? s.slice(0, n) : s;
}
function __num(n) {
  n = Number(n) || 0;
  if (n >= 10000) return (n / 10000).toFixed(1) + "万";
  return String(n);
}

var __RANK = [
  { key: "daily", title: "漫画 · 今日", mode: "daily" },
  { key: "weekly", title: "漫画 · 本周", mode: "weekly" },
  { key: "monthly", title: "漫画 · 本月", mode: "monthly" },
  { key: "rookie", title: "漫画 · 新人", mode: "rookie" },
  { key: "original", title: "漫画 · 原创", mode: "original" },
  { key: "male", title: "漫画 · 男性向", mode: "male" },
  { key: "female", title: "漫画 · 女性向", mode: "female" },
  { key: "daily_r18", title: "漫画 · 今日精选", mode: "daily_r18" },
  { key: "weekly_r18", title: "漫画 · 本周精选", mode: "weekly_r18" },
  { key: "male_r18", title: "漫画 · 男生精选", mode: "male_r18" },
  { key: "female_r18", title: "漫画 · 女生精选", mode: "female_r18" }
];
var __R18 = { "daily_r18": 1, "weekly_r18": 1, "male_r18": 1, "female_r18": 1 };

function __tag() {
  return __clean(getItem ? String(getItem("px_tag", "") || "") : "");
}

function __rankUrl(mode, p, content) {
  return __BASE + "/ranking.php?mode=" + mode + "&content=" + (content || "manga") + "&format=json&p=" + (p || 1);
}
function __tagsOf(it) {
  var t = it && it.tags;
  if (!t) return [];
  if (typeof t === "string") return [t];
  var out = [];
  for (var i = 0; i < t.length; i++) {
    var x = t[i];
    if (typeof x === "string") out.push(x);
    else if (x && x.tag) out.push(x.tag);
  }
  return out;
}
function __prefLoad() {
  try {
    var o = JSON.parse(String(getItem("px_pref", "{}") || "{}"));
    return (o && typeof o === "object") ? o : {};
  } catch (e) { return {}; }
}
var __GEN = { "漫画": 1, "マンガ": 1, "イラスト": 1, "插画": 1, "原创": 1, "オリジナル": 1, "pixiv": 1, "漫画1000users入り": 1, "1000users入り": 1 };
function __bump(tags) {
  if (!tags || !tags.length) return;
  var p = __prefLoad(), k;
  for (k in p) p[k] = p[k] * 0.98;
  for (var i = 0; i < tags.length; i++) {
    var t = tags[i];
    if (!t || __GEN[String(t).toLowerCase()]) continue;
    p[t] = (p[t] || 0) + 1;
  }
  var arr = [];
  for (k in p) arr.push([k, p[k]]);
  arr.sort(function (a, b) { return b[1] - a[1]; });
  var o = {};
  for (var j = 0; j < arr.length && j < 60; j++) o[arr[j][0]] = Math.round(arr[j][1] * 100) / 100;
  try { setItem("px_pref", JSON.stringify(o)); } catch (e) {}
}
function __score(tags, pref) {
  if (!tags || !tags.length) return 0;
  var s = 0;
  for (var i = 0; i < tags.length; i++) { var w = pref[tags[i]] || 0; if (w > 0) s += Math.min(w, 5); }
  return s;
}
function __rankByPref(items) {
  var pref = __prefLoad();
  for (var i = 0; i < items.length; i++) items[i].s = __score(items[i].tags, pref);
  items.sort(function (a, b) { return (b.s - a.s) || ((b.m || 0) - (a.m || 0)) || (a.i - b.i); });
  var out = [];
  for (var j = 0; j < items.length; j++) {
    var c = items[j].c;
    if (items[j].s >= 2) c.remarks = (c.remarks ? "★ " + c.remarks : "★");
    out.push(c);
  }
  return out;
}

function __needCk(cards) {
  return cards.length ? cards : [{
    id: "__help",
    name: "该分类返回为空或 403：Cookie 可能已失效，用 ck:PHPSESSID=新值 覆盖",
    pic: "",
    url: "help",
    remarks: "或在搜索框输入 ck:PHPSESSID=..."
  }];
}
function __rankCards(mode, p, limit) {
  var r18 = !!__R18[mode];
  if (r18 && !__hasCk()) return __needCk([]);
  var j = __json(__rankUrl(mode, p, r18 ? "all" : "manga"));
  var arr = (j && j.contents) || [];
  if (!arr.length && !r18) {
    j = __json(__rankUrl(mode, p, "all"));
    arr = (j && j.contents) || [];
  }
  if (r18 && !arr.length) return __needCk([]);
  var buf = [];
  for (var i = 0; i < arr.length; i++) {
    var it = arr[i] || {};
    if (!it.illust_id) continue;
    var isM = (it.illust_type === "2" || it.illust_type === 2);
    var rm = [];
    if (it.user_name) rm.push(__cut(it.user_name, 14));
    if (isM) rm.push("漫画");
    buf.push({
      i: i,
      m: isM ? 1 : 0,
      tags: __tagsOf(it),
      c: {
        id: String(it.illust_id),
        name: __cut(it.title, 46),
        pic: __img(it.url),
        url: __img(it.url),
        remarks: rm.join(" · ")
      }
    });
  }
  if (r18) {
    buf.sort(function (a, b) { return (b.m - a.m) || (a.i - b.i); });
    buf = buf.slice(0, limit || 24);
  } else {
    buf = buf.slice(0, limit || 24);
  }
  return __rankByPref(buf);
}
function __searchUrl(kw, p, order, type, smode) {
  var e = encodeURIComponent(kw);
  return __BASE + "/ajax/search/artworks/" + e + "?word=" + e +
    "&order=" + (order || "date_d") + "&mode=all&p=" + (p || 1) +
    "&s_mode=" + (smode || "s_tag") + "&type=" + (type || "manga") + "&lang=zh";
}
function __searchCards(kw, p, limit, order, smode) {
  var j = __json(__searchUrl(kw, p, order, "manga", smode));
  var body = (j && j.body) || {};
  var data = (body.illustManga && body.illustManga.data) || body.data || [];
  if (!data.length) {
    j = __json(__searchUrl(kw, p, order, "all", smode));
    body = (j && j.body) || {};
    data = (body.illustManga && body.illustManga.data) || body.data || [];
  }
  var buf = [];
  for (var i = 0; i < data.length && buf.length < (limit || 24); i++) {
    var it = data[i] || {};
    if (!it.id) continue;
    buf.push({
      i: i,
      tags: __tagsOf(it),
      c: {
        id: String(it.id),
        name: __cut(it.title, 46),
        pic: __img(it.url),
        url: __img(it.url),
        remarks: __cut((it.userName || "") + (it.pageCount ? " · " + it.pageCount + "p" : ""), 26)
      }
    });
  }
  return __rankByPref(buf);
}
function __userWorks(uid, limit) {
  var j = __json(__BASE + "/ajax/user/" + uid + "/profile/all");
  var b = (j && j.body) || {};
  var ids = [];
  var push = function (m) {
    if (!m) return;
    for (var k in m) ids.push(k);
  };
  push(b.manga);
  push(b.illusts);
  ids = ids.slice(0, 20);
  if (!ids.length) return [];
  var q = [];
  for (var i = 0; i < ids.length; i++) q.push("ids%5B%5D=" + ids[i]);
  var j2 = __json(__BASE + "/ajax/user/" + uid + "/profile/illusts?" + q.join("&") + "&work_category=illustManga&is_first_page=0&lang=zh");
  var b2 = (j2 && j2.body) || {};
  var works = b2.works || {};
  var out = [];
  for (var k = 0; k < ids.length && out.length < (limit || 12); k++) {
    var w = works[ids[k]];
    if (!w) continue;
    out.push({
      id: String(w.id),
      name: __cut(w.title, 46),
      pic: __img(w.url),
      url: __img(w.url),
      remarks: __cut((w.userName || "") + (w.pageCount ? " · " + w.pageCount + "p" : ""), 26)
    });
  }
  return out;
}
function __relatedWork(pid, limit) {
  var j = __json(__BASE + "/ajax/illust/" + pid + "/related?lang=zh", __BASE + "/artworks/" + pid);
  var arr = (j && j.body) || [];
  if (!Array.isArray(arr)) arr = [];
  var out = [];
  for (var i = 0; i < arr.length && out.length < (limit || 12); i++) {
    var it = arr[i] || {};
    if (!it.illustId) continue;
    out.push({
      id: String(it.illustId),
      name: __cut(it.illustTitle, 46),
      pic: __img(it.url),
      url: __img(it.url),
      remarks: __cut((it.userName || "") + " · 相关", 26)
    });
  }
  return out;
}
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
function __og(pid) {
  var t = "";
  try { t = __text(request(__BASE + "/artworks/" + pid, { method: "GET", headers: __hdr("text/html,application/xhtml+xml"), timeout: __T })); }
  catch (e) { return ""; }
  if (!t) return "";
  var m = t.match(/property="og:image"\s+content="([^"]+)"|content="([^"]+)"\s+property="og:image"/i);
  var u = m ? (m[1] || m[2]) : "";
  if (!u) return "";
  return __img(u.replace(/\/c\/[0-9]+x[0-9]+[_a-z0-9]*\//, "/c/540x540_70/"));
}

function config() { return { kind: "comic", imageDecode: true, title: "Pixiv 漫画" }; }

function categories() {
  var out = [];
  for (var i = 0; i < __RANK.length; i++) out.push({ key: __RANK[i].key, title: __RANK[i].title });
  out.push({ key: "hot", title: "漫画 · 热门标签" });
  out.push({ key: "tag", title: "漫画 · 我的标签" });
  return out;
}
function __rankOf(key) {
  for (var i = 0; i < __RANK.length; i++) if (__RANK[i].key === key) return __RANK[i];
  return __RANK[0];
}

function homeSections() {
  var secs = [];
  var head = __RANK.slice(0, 4);
  for (var i = 0; i < head.length; i++) {
    var c = __rankCards(head[i].mode, 1, 12);
    if (c.length) secs.push({ title: head[i].title, key: head[i].key, items: c });
  }
  var tg = __tag();
  if (tg) {
    var s = __searchCards(tg, 1, 12, "popular_d");
    if (s.length) secs.push({ title: "我的标签 · " + tg, key: "tag", items: s });
  }
  var hot = __searchCards("マンガ", 1, 12, "popular_d");
  if (hot.length) secs.push({ title: "热门漫画", key: "hot", items: hot });
  if (!secs.length) secs.push({ title: "漫画 · 今日", key: "daily", items: [] });
  return secs;
}

function searchFiltered(key, filters, page) {
  var cid = "daily";
  if (key) {
    if (typeof key === "string") cid = key;
    else if (key.key) cid = key.key;
    else if (key.id) cid = key.id;
  }
  var p = parseInt(page, 10) || 1;
  if (cid === "hot") {
    return __searchCards("マンガ", p, 24, "popular_d");
  }
  if (cid === "tag") {
    var tg = __tag();
    if (!tg) return [];
    return __searchCards(tg, p, 24, "popular_d");
  }
  var r = __rankOf(cid);
  return __rankCards(r.mode, p, 24);
}

function search(keyword, page) {
  var kw = __clean(keyword);
  var p = parseInt(page, 10) || 1;
  if (!kw) {
    var hs = homeSections();
    return hs.length ? hs[0].items : [];
  }
  if (kw.indexOf("ck:") === 0) {
    var ck = __clean(kw.slice(3));
    if (ck) { try { setItem("px_ck", ck); } catch (e) {} }
    return [{
      id: "__help",
      name: ck ? "Cookie 已保存（" + ck.length + " 字符）" : "已清空 Cookie",
      pic: "",
      url: "help",
      remarks: __hasCk() ? "精选分类已可用" : "未检测到 PHPSESSID"
    }];
  }
  if (kw.indexOf("tag:") === 0) {
    var t = __clean(kw.slice(4));
    if (t) { try { setItem("px_tag", t); } catch (e) {} }
    return __searchCards(t || "マンガ", p, 24, "popular_d");
  }
  var m = kw.match(/(?:artworks\/|illust_id=|\/)(\d{6,})/) || kw.match(/^(\d{6,})$/);
  if (m) {
    return [{
      id: m[1],
      name: "作品 " + m[1],
      pic: __COVER[m[1]] || "",
      url: "",
      remarks: "点开详情"
    }];
  }
  return __searchCards(kw, p, 24, "date_d");
}

function __seriesEps(b) {
  var eps = [];
  var nav = b.seriesNavData;
  if (nav) {
    if (nav.prev) eps.push({ name: "上一话", flag: String(nav.prev), url: __BASE + "/artworks/" + nav.prev });
    if (nav.next) eps.push({ name: "下一话", flag: String(nav.next), url: __BASE + "/artworks/" + nav.next });
  }
  return eps;
}

function detail(id) {
  var pid = String(id == null ? "" : id).replace(/[^0-9]/g, "");
  if (!pid) return null;
  var j = __json(__BASE + "/ajax/illust/" + pid);
  if (!j || !j.body) return null;
  var b = j.body;
  var tags = [];
  if (b.tags && b.tags.tags) {
    for (var i = 0; i < b.tags.tags.length && i < 14; i++) tags.push(b.tags.tags[i].tag);
  }
  var cover = b.urls ? __img(__pick(b.urls) || b.urls.mini || "") : "";
  if (!cover) cover = __og(pid);
  if (cover) __COVER[pid] = cover;
  var pages = parseInt(b.pageCount, 10) || 1;
  var one = b.urls ? (__pick(b.urls) || b.urls.mini || "") : "";
  var list = __series(one, pages);
  if (list.length) __PAGES[pid] = { urls: list, name: __clean(b.illustTitle || pid) };

  var eps = [{ name: "全篇（" + pages + " 页）", flag: pid, url: __BASE + "/artworks/" + pid }];
  var navEps = __seriesEps(b);
  for (var k = 0; k < navEps.length; k++) eps.push(navEps[k]);

  var desc = [];
  desc.push((b.userName || "") + "（@" + (b.userAccount || "") + "）");
  if (b.createDate) desc.push("发布 " + String(b.createDate).slice(0, 10));
  if (b.viewCount) desc.push(__num(b.viewCount) + "浏览");
  if (b.bookmarkCount) desc.push(__num(b.bookmarkCount) + "收藏");
  if (b.seriesNavData && b.seriesNavData.title) desc.push("系列：" + b.seriesNavData.title);
  if (tags.length) desc.push(tags.join(" / "));
  try { __bump(tags); } catch (e) {}

  return {
    id: pid,
    name: __clean(b.illustTitle || b.title || pid),
    pic: cover,
    desc: desc.join("　"),
    remarks: pages + " 页 · " + (b.illustType === 2 ? "漫画" : "插画"),
    episodes: eps
  };
}

function related(id) {
  var pid = String(id == null ? "" : id).replace(/[^0-9]/g, "");
  if (!pid) return [];
  var out = [];
  var j = __json(__BASE + "/ajax/illust/" + pid);
  var uid = j && j.body && j.body.userId ? String(j.body.userId) : "";
  if (uid) {
    var mine = __userWorks(uid, 12);
    for (var i = 0; i < mine.length; i++) if (mine[i].id !== pid) out.push(mine[i]);
  }
  var rel = __relatedWork(pid, 12);
  var seen = {};
  for (var a = 0; a < out.length; a++) seen[out[a].id] = 1;
  for (var b2 = 0; b2 < rel.length; b2++) if (!seen[rel[b2].id]) out.push(rel[b2]);
  return out;
}

function play(flag) {
  var pid = String(flag == null ? "" : flag).replace(/[^0-9]/g, "");
  if (!pid) return null;
  var ref = __BASE + "/artworks/" + pid;
  var urls = [], name = pid;

  var cached = __PAGES[pid];
  if (cached && cached.urls && cached.urls.length) {
    urls = cached.urls.slice(0);
    name = cached.name || pid;
  }
  if (!urls.length) {
    var pj = __json(__BASE + "/ajax/illust/" + pid + "/pages", ref);
    if (pj && pj.body && pj.body.length) {
      for (var i = 0; i < pj.body.length; i++) {
        var u = pj.body[i] && pj.body[i].urls;
        if (!u) continue;
        var p = __pick(u);
        if (p) urls.push(__img(p));
      }
    }
  }
  if (!urls.length) {
    var dj = __json(__BASE + "/ajax/illust/" + pid, ref);
    var pages = 1, one = "";
    if (dj && dj.body) {
      pages = parseInt(dj.body.pageCount, 10) || 1;
      if (dj.body.illustTitle) name = __clean(dj.body.illustTitle);
      if (dj.body.urls) one = __pick(dj.body.urls);
    }
    urls = __series(one, pages);
  }
  if (!urls.length) {
    var og = __COVER[pid] || __og(pid);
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