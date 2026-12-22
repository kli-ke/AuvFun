/**
 * Auv 漫画源 · JM-Aura（web.jmco.cc）
 * ------------------------------------------------------------
 * 站点是 SPA，全靠 JSON 接口，所以不需要解析 HTML，直接吃 /api/v2/jm/* 的返回。
 *
 * 宿主契约（Auv QuickJS，逐个调用，返回 JSON 字符串）：
 *   config() / categories() / homeSections() / searchFiltered() / search() / detail() / play() / related() / meta()
 *
 * 三条铁律：
 *   ① 每次调用最多打 1~2 个 URL，6s 超时，不做重试循环（60s 看门狗会杀引擎）；
 *   ② 列表/详情/章节都走 __cache，10 分钟 TTL，回退时不重复请求；
 *   ③ 图片必须走 /api/chapter_image 并带 scramble，站点才返回已还原的整页图。
 *
 * flag 约定：p<章节ID>（详情页拿到，play 反解后现拉章节接口取 scramble_id）
 */

var BASE = "https://web.jmco.cc";
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var TIMEOUT = 7000; /* 单次预算，__req 会拆成两次 3.5s */
var TTL = 10 * 60 * 1000;

/* 分类 id 硬编码自 /api/v2/jm/categories，避免检测阶段发请求 */
var CATS = [
  { id: "1", title: "同人" },
  { id: "2", title: "單本" },
  { id: "3", title: "短篇" },
  { id: "4", title: "其他類" },
  { id: "5", title: "韓漫" },
  { id: "6", title: "English" },
  { id: "7", title: "Cosplay" },
  { id: "8", title: "3D" },
  { id: "9", title: "禁漫漢化組" }
];

/* ============ 基础层 ============ */

function now() { return (new Date()).getTime(); }

function __norm(r) {
  if (r == null) return "";
  if (typeof r === "string") return r;
  if (typeof r === "object") {
    var t = r.body || r.text || r.data || r.content || "";
    if (typeof t !== "string") { try { t = JSON.stringify(t); } catch (e) { t = ""; } }
    return t;
  }
  return String(r);
}

function __once(path, ms, referer) {
  var url = /^https?:\/\//i.test(path) ? path : (BASE + path);
  var hd = {
    "User-Agent": UA,
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    "Referer": referer || (BASE + "/")
  };
  var r = "";
  try {
    if (typeof request === "function") {
      r = __norm(request(url, { method: "GET", headers: hd, timeout: ms || TIMEOUT }));
    } else if (typeof $http !== "undefined" && $http && $http.request) {
      r = __norm($http.request(url, { method: "GET", headers: hd, timeout: ms || TIMEOUT }));
    } else if (typeof HTTP !== "undefined" && HTTP && HTTP.get) {
      r = __norm(HTTP.get(url, hd));
    }
  } catch (e) {
    r = __norm((e && (e.response || e.body)) || "");
  }
  return r || "";
}

/** 站点偶发首字节拖死：拆成两次 3.5s，总预算仍 ≤ 7s，不做三次以上重试 */
function __req(path, referer) {
  var r = __once(path, 3500, referer);
  if (!r) r = __once(path, 3500, referer);
  return r;
}

function __j(t) {
  if (!t) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}

/** 统一拆 {st:1001,msg,data} 信封；失败返回 null */
function __api(path) {
  var j = __j(__req(path));
  if (!j) return null;
  if (typeof j.st !== "undefined") return j.st === 1001 ? j.data : null;
  return j;
}

function __getItem(k) {
  if (typeof getItem !== "function") return "";
  try { return getItem(k) || ""; } catch (e) { return ""; }
}

function __setItem(k, v) {
  if (typeof setItem !== "function") return;
  try { setItem(k, v); } catch (e) {}
}

function __cache(key, fn) {
  var raw = __getItem(key), hit = null;
  if (raw) {
    try { hit = JSON.parse(raw); } catch (e) { hit = null; }
    if (hit && hit.t && (now() - hit.t) < TTL) return hit.v;
  }
  var v = null;
  try { v = fn(); } catch (e) { v = null; }
  if (v != null) { try { __setItem(key, JSON.stringify({ t: now(), v: v })); } catch (e) {} }
  return v;
}

function __cut(s, n) {
  s = String(s == null ? "" : s).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function __enc(s) { return encodeURIComponent(String(s == null ? "" : s)); }

/** 站外图走站点图片代理，规避 cdn 防盗链 */
function __proxy(u, w) {
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) return u;
  return BASE + "/api/image-proxy.jpg?url=" + __enc(u) + "&w=" + (w || 320);
}

function __coverById(id) {
  return __proxy("https://cdn-msp.jmapiproxy1.cc/media/albums/" + id + ".jpg", 320);
}

function __diag(msg) {
  return {
    id: "diag",
    name: String(msg),
    pic: "",
    url: BASE + "/",
    remarks: "点我重试"
  };
}

/** 列表 → 卡片；id 用 j<漫画ID>，pic 走代理，url 给站点详情页 */
function __cards(arr, cap) {
  var out = [], i, it, id, rm;
  if (!arr || !arr.length) return out;
  for (i = 0; i < arr.length; i++) {
    it = arr[i] || {};
    id = String(it.comic_id || it.id || "");
    if (!id) continue;
    rm = [];
    if (it.author) rm.push(__cut(it.author, 18));
    if (it.category) rm.push(typeof it.category === "object" ? (it.category.title || "") : String(it.category));
    if (it.tags && it.tags.length) rm.push(__cut(it.tags.slice(0, 2).join("/"), 16));
    out.push({
      id: "j" + id,
      name: __cut(it.title || it.name || "未命名", 60),
      pic: __proxy(it.cover_url || it.image || "", 320) || __coverById(id),
      url: BASE + "/jm/comic/" + id,
      remarks: rm.join(" · ")
    });
    if (cap && out.length >= cap) break;
  }
  return out;
}

function __imgUrl(chapterId, name, scramble, domain) {
  var q = [];
  if (domain) q.push("domain=" + __enc(domain));
  if (scramble && String(scramble) !== "0") q.push("scramble=" + __enc(scramble));
  return BASE + "/api/chapter_image/" + __enc(chapterId) + "/" + __enc(name) + (q.length ? "?" + q.join("&") : "");
}

/* ============ 宿主契约 ============ */

function config() {
  return JSON.stringify({
    kind: "comic",
    browseOnly: false,
    imageDecode: true,
    title: "JM-Aura"
  });
}

function meta() {
  return JSON.stringify({ name: "JM-Aura", kind: "comic", lang: "zh" });
}

function categories() {
  var out = [
    { key: "mr", title: "最近更新" },
    { key: "tf", title: "最多爱心" },
    { key: "mv", title: "最多观看" },
    { key: "H24", title: "24小时榜" },
    { key: "D7", title: "7天榜" },
    { key: "D30", title: "30天榜" }
  ];
  for (var i = 0; i < CATS.length; i++) out.push({ key: "c" + CATS[i].id, title: CATS[i].title });
  return JSON.stringify(out);
}

function homeSections() {
  var secs = [], items;

  items = __cache("sk_home_new", function () {
    return __cards(__api("/api/v2/jm/leaderboard?sort=mr&category=0&page=1"), 18);
  });
  if (items && items.length) secs.push({ title: "最近更新", key: "mr", items: items });

  items = __cache("sk_home_hot", function () {
    return __cards(__api("/api/v2/jm/leaderboard?period=H24&category=VC"), 18);
  });
  if (items && items.length) secs.push({ title: "24小时热门", key: "H24", items: items });

  if (!secs.length) secs.push({ title: "加载失败", key: "mr", items: [__diag("接口没返回，点这张卡片重试")] });
  return JSON.stringify(secs);
}

function __listPath(key, page, filters) {
  var p = parseInt(page, 10) || 1;
  if (key === "H24" || key === "D7" || key === "D30") {
    return "/api/v2/jm/leaderboard?period=" + key + "&category=VC";
  }
  if (key === "tf" || key === "mv" || key === "mr") {
    return "/api/v2/jm/leaderboard?sort=" + key + "&category=0&page=" + p;
  }
  if (key.charAt(0) === "c") {
    var sort = (filters && filters.sort) || "mr";
    if (sort !== "tf" && sort !== "mv" && sort !== "mr") sort = "mr";
    return "/api/v2/jm/leaderboard?sort=" + sort + "&category=" + key.slice(1) + "&page=" + p;
  }
  return "/api/v2/jm/leaderboard?sort=mr&category=0&page=" + p;
}

function searchFiltered(category, filtersJson, page) {
  var key = String(category == null ? "" : category).replace(/^\s+|\s+$/g, "") || "mr";
  var p = parseInt(page, 10) || 1;
  var filters = filtersJson;
  if (typeof filters === "string") {
    try { filters = JSON.parse(filters); } catch (e) { filters = null; }
  }
  var ck = "sk_l_" + key + "_" + p;
  var list = __cache(ck, function () {
    return __cards(__api(__listPath(key, p, filters)), 0);
  });
  if (list && list.length) return JSON.stringify(list);
  return JSON.stringify([__diag("分类「" + key + "」第 " + p + " 页没数据")]);
}

function search(kw, page) {
  var q = String(kw == null ? "" : kw).replace(/^\s+|\s+$/g, "");
  var p = parseInt(page, 10) || 1;
  if (!q) return searchFiltered("mr", null, p);
  var list = __cache("sk_s_" + q + "_" + p, function () {
    return __cards(__api("/api/v2/jm/search?q=" + __enc(q) + "&page=" + p), 0);
  });
  if (list && list.length) return JSON.stringify(list);
  return JSON.stringify(p === 1 ? [__diag("没搜到「" + __cut(q, 20) + "」")] : []);
}

function detail(id) {
  var raw = String(id == null ? "" : id);
  var cid = raw.replace(/[^\d]/g, "");
  if (!cid) throw "id 无法识别：" + raw;

  var d = __cache("sk_d_" + cid, function () {
    return __api("/api/v2/jm/comic/" + cid);
  });
  if (!d) throw "详情没返回，返回重进一次：" + cid;

  var r = d.raw || {};
  var tags = d.tags || r.tags || [];
  var lines = [];
  if (r.addtime) {
    var dt = new Date(Number(r.addtime) * 1000);
    lines.push("收录 " + dt.getFullYear() + "-" + (dt.getMonth() + 1) + "-" + dt.getDate());
  }
  if (r.total_views) lines.push("观看 " + r.total_views);
  if (r.likes) lines.push("爱心 " + r.likes);
  if (r.total_photos) lines.push("共 " + r.total_photos + " 页");
  if (r.comment_total) lines.push("评论 " + r.comment_total);
  if (lines.length) lines.push("");
  if (tags.length) lines.push("标签：" + tags.join(" / "));
  if (d.description || r.description) lines.push("", String(d.description || r.description).slice(0, 500));

  var eps = [], chs = d.chapters || [], i;
  if (chs.length === 1) {
    eps.push({ name: "全 1 话", flag: "p" + chs[0].id, url: "p" + chs[0].id });
  } else if (chs.length > 1) {
    for (i = 0; i < chs.length; i++) {
      var nm = chs[i].title || ("第 " + (i + 1) + " 话");
      eps.push({ name: __cut(nm, 24), flag: "p" + chs[i].id, url: "p" + chs[i].id });
    }
  } else if (r.images && r.images.length) {
    eps.push({ name: "全 1 话", flag: "p" + cid, url: "p" + cid });
  }
  if (!eps.length) eps.push({ name: "暂无章节", flag: "p" + cid, url: "p" + cid });

  var author = d.author || (r.author && r.author.join ? r.author.join(" / ") : r.author) || "";
  return JSON.stringify({
    id: "j" + cid,
    name: __cut(d.title || r.name || ("作品 " + cid), 60),
    pic: __proxy(d.cover_url || "", 480) || __coverById(cid),
    remarks: [__cut(author, 20), chs.length > 1 ? chs.length + " 话" : "", r.total_photos ? r.total_photos + "P" : ""]
      .filter(function (x) { return !!x; }).join(" · "),
    desc: lines.join("\n") || "（站点没给简介）",
    episodes: eps
  });
}

function play(flag) {
  var f = String(flag == null ? "" : flag);
  var m = f.match(/^p([0-9]+)$/);
  if (!m) throw "请从详情页进入（flag 无法识别：" + f + "）";
  var ph = m[1];

  var d = __cache("sk_p_" + ph, function () {
    return __api("/api/v2/jm/chapter/" + ph);
  });
  if (!d) throw "章节没返回，稍后重试：" + ph;

  var raw = d.raw || {};
  var sid = String(raw.scramble_id || "0");
  var dom = raw.data_original_domain || "";
  var arr = d.images || [], urls = [], i;

  for (i = 0; i < arr.length; i++) {
    if (!arr[i] || !arr[i].name) continue;
    urls.push(arr[i].url || __imgUrl(ph, arr[i].name, sid, dom));
  }
  if (!urls.length && raw.images) {
    for (i = 0; i < raw.images.length; i++) urls.push(__imgUrl(ph, raw.images[i], sid, dom));
  }
  if (!urls.length) throw "这一话没解析出图片：" + ph;

  return JSON.stringify({
    url: urls[0],
    urls: urls,
    images: urls,
    pics: urls,
    content: urls,
    type: "images",
    title: __cut(d.title || "章节", 30) + " · " + urls.length + " 张"
  });
}

function related(id) {
  var cid = String(id == null ? "" : id).replace(/[^\d]/g, "");
  if (!cid) return JSON.stringify([]);
  var d = __cache("sk_d_" + cid, function () {
    return __api("/api/v2/jm/comic/" + cid);
  });
  var arr = (d && d.raw && d.raw.related_list) || [];
  var out = [], i, it;
  for (i = 0; i < arr.length && out.length < 12; i++) {
    it = arr[i] || {};
    if (!it.id) continue;
    out.push({
      id: "j" + it.id,
      name: __cut(it.name || ("作品 " + it.id), 60),
      pic: __coverById(it.id),
      url: BASE + "/jm/comic/" + it.id,
      remarks: __cut(it.author || "", 18)
    });
  }
  return JSON.stringify(out);
}
