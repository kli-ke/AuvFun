var BASE = "https://dimtown.com";
var API = "https://data.dimapi.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

var CATS = [
  { key: "all", title: "全部", path: "/" },
  { key: "pixiv-illustration", title: "插画美图", path: "/pixiv-illustration" },
  { key: "vip-illustration", title: "插画精选", path: "/vip-illustration" },
  { key: "vipcos", title: "COS精选", path: "/vipcos" },
  { key: "bizhi", title: "动漫壁纸", path: "/bizhi" },
  { key: "role-illustration", title: "角色特辑", path: "/role-illustration" },
  { key: "cosplay", title: "COSPLAY", path: "/cosplay" },
  { key: "pixiv-painter", title: "画师推荐", path: "/pixiv-painter" },
  { key: "miaotx", title: "头像", path: "/miaotx" },
  { key: "p", title: "摄影", path: "/p" },
  { key: "illustration", title: "单插画", path: "/illustration" }
];

function __enc(s) {
  s = String(s == null ? "" : s);
  var out = "", i, c;
  for (i = 0; i < s.length; i++) {
    c = s.charCodeAt(i);
    if (c < 128) {
      if ((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) ||
          c === 45 || c === 46 || c === 95 || c === 126) out += s.charAt(i);
      else out += "%" + (c < 16 ? "0" : "") + c.toString(16).toUpperCase();
    } else if (c < 2048) {
      out += "%" + (192 + (c >> 6)).toString(16).toUpperCase() +
             "%" + (128 + (c & 63)).toString(16).toUpperCase();
    } else {
      out += "%" + (224 + (c >> 12)).toString(16).toUpperCase() +
             "%" + (128 + ((c >> 6) & 63)).toString(16).toUpperCase() +
             "%" + (128 + (c & 63)).toString(16).toUpperCase();
    }
  }
  return out;
}

function __pic(u) {
  if (!u) return "";
  u = String(u);
  if (u.indexOf("sogoucdn.com") >= 0) return u;
  var h = u.replace(/^https?:\/\//, "");
  if (h.indexOf("/") < 0) return u;
  if (h.indexOf("townimg.com/") < 0 && h.indexOf("phobox.top/") < 0) return u;
  return "https://img03.sogoucdn.com/v2/thumb/retype_exclude_gif/ext/auto/q/70/?appid=122&url=" + h;
}

function __txt(s) {
  s = String(s == null ? "" : s);
  s = s.replace(/<[^>]*>/g, "");
  s = s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
       .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  s = s.replace(/&#(\d+);/g, function (a, b) { return ""; });
  s = s.replace(/\s+/g, " ");
  return s.replace(/^\s+|\s+$/g, "");
}

var __MEM = {};

function __dead(r) {
  r = String(r == null ? "" : r);
  if (r.indexOf("全新升级") >= 0) return true;
  var head = r.slice(0, 4000);
  if (head.indexOf("<title>全新升级") >= 0) return true;
  if (head.indexOf("maintenance") >= 0) return true;
  if (head.indexOf("站点维护") >= 0 || head.indexOf("网站维护") >= 0) return true;
  return false;
}

function __req(url, ref, isJson) {
  var key = (isJson ? "j:" : "h:") + url;
  var now = new Date().getTime();
  var hit = __MEM[key];
  if (hit && now - hit.t < 180000) return hit.v;
  var h = {
    "User-Agent": UA,
    "Accept": isJson ? "application/json,text/plain,*/*" : "text/html,application/xhtml+xml,*/*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    "Client-Type": "web"
  };
  if (ref) h["Referer"] = ref;
  var r = "", i, ok;
  for (i = 0; i < 2; i++) {
    r = "";
    try { r = request(url, { method: "GET", headers: h, timeout: 8000 }); } catch (e) { r = ""; }
    if (r && typeof r === "object") {
      r = r.body != null ? r.body : (r.content != null ? r.content : (r.data != null ? r.data : ""));
    }
    r = r == null ? "" : String(r);
    if (__dead(r)) { __MEM[key] = { t: now - 120000, v: "" }; return ""; }
    if (isJson) ok = r.length > 20 && r.indexOf("{") >= 0;
    else ok = r.length > 3000 && r.indexOf("card") >= 0;
    if (ok) { __MEM[key] = { t: now, v: r }; return r; }
    if (r.length > 0 && r.length < 3000) break;
  }
  return r || "";
}

function __cards(html) {
  var out = [], parts, i, seg, idm, hm, pm, cm, seen = {}, id;
  if (!html) return out;
  parts = html.split('<article class="card"');
  for (i = 1; i < parts.length; i++) {
    seg = parts[i];
    idm = seg.match(/data-post="(\d+)"/);
    if (!idm) continue;
    id = idm[1];
    if (seen[id]) continue;
    pm = seg.match(/<img[^>]*src="([^"]+)"/);
    if (!pm) continue;
    hm = seg.match(/<h3>([\s\S]*?)<\/h3>/);
    cm = seg.match(/data-image-count="(\d+)"/);
    seen[id] = 1;
    out.push({
      id: id,
      name: hm ? __txt(hm[1]) : ("次元小镇 " + id),
      pic: __pic(pm[1]),
      url: id,
      remarks: cm ? (cm[1] + " P") : ""
    });
  }
  return out;
}

function __catOf(key) {
  var i;
  key = String(key == null ? "" : key);
  for (i = 0; i < CATS.length; i++) if (CATS[i].key === key) return CATS[i];
  return null;
}

function __listUrl(key, page) {
  var c = __catOf(key);
  page = parseInt(page, 10) || 1;
  if (!c || c.key === "all") return BASE + "/";
  return BASE + c.path + (page > 1 ? "/?page=" + page : "/");
}

function __works(id) {
  var raw, j;
  raw = __req(API + "/api/v1/content/works/" + id, BASE + "/", true);
  if (!raw) return null;
  try { j = JSON.parse(raw); } catch (e) { return null; }
  if (!j || !j.data) return null;
  return j.data;
}

function __htmlImages(html) {
  var out = [], re = /data-src="([^"]+)"/g, m;
  while ((m = re.exec(html)) !== null) {
    if (m[1].indexOf("gallery") >= 0 || m[1].indexOf("uploads") >= 0) out.push(__pic(m[1]));
  }
  return out;
}

function __build(data) {
  var imgs = [], gs = data.galleries || [], i, k, g, im, urls = [];
  for (i = 0; i < gs.length; i++) {
    g = gs[i];
    for (k = 0; k < (g.images || []).length; k++) {
      im = g.images[k];
      if (im && im.preview_url) urls.push(__pic(im.preview_url));
    }
  }
  return urls;
}

function config() {
  return JSON.stringify({
    kind: "comic",
    browseOnly: false,
    imageDecode: true,
    title: "次元小镇"
  });
}

function categories() {
  var out = [], i;
  for (i = 0; i < CATS.length; i++) out.push({ key: CATS[i].key, title: CATS[i].title });
  return JSON.stringify(out);
}

function searchFiltered(key, page) {
  return search(key, page);
}

function search(key, page) {
  var kw = String(key == null ? "" : key);
  var c = __catOf(kw);
  page = parseInt(page, 10) || 1;
  var html, list, i;
  if (kw === "" || kw === "video" || kw === "hot" || /^\d+$/.test(kw)) kw = "all";
  if (c && c.key !== "all") {
    html = __req(__listUrl(kw, page), BASE + "/");
    list = __cards(html);
    if (list.length === 0) {
      list = [{
        id: "info",
        name: "暂时没取到「" + c.title + "」的列表",
        pic: "",
        url: "",
        remarks: __req(BASE + "/", BASE + "/") ? "点重试；或换「全部」" : "站点维护中"
      }];
    }
    return JSON.stringify(list);
  }
  if (kw === "all") {
    if (page > 1) return JSON.stringify([]);
    html = __req(BASE + "/", BASE + "/");
    list = __cards(html);
    if (list.length === 0) {
      list = [{ id: "info", name: "次元小镇暂时打不开", pic: "", url: "",
        remarks: __req(BASE + "/", BASE + "/") ? "点重试" : "站点维护中（503 全新升级）" }];
    }
    return JSON.stringify(list);
  }
  html = __req(BASE + "/", BASE + "/");
  list = __cards(html);
  var hit = [], low = kw.toLowerCase();
  for (i = 0; i < list.length; i++) {
    if (String(list[i].name).toLowerCase().indexOf(low) >= 0) hit.push(list[i]);
  }
  if (hit.length === 0) {
    hit = [{
      id: "info",
      name: "首页没搜到「" + kw + "」",
      pic: "",
      url: "",
      remarks: "站内搜索要登录，试试下面的分类"
    }];
    var more = __cards(html).slice(0, 8);
    for (i = 0; i < more.length; i++) hit.push(more[i]);
  }
  return JSON.stringify(hit);
}

function __down(msg) {
  return [{
    title: "次元小镇 · 状态",
    key: "",
    items: [{
      id: "info",
      name: msg || "站点正在维护，稍后点重试",
      pic: "",
      url: "",
      remarks: "站方 503"
    }]
  }];
}

function homeSections() {
  var html = __req(BASE + "/", BASE + "/");
  var secs = [];
  if (!html) return JSON.stringify(__down("站点维护中（503 全新升级）"));
  var blocks = html.split('<section class="home-cms-section"');
  for (var i = 1; i < blocks.length && secs.length < 6; i++) {
    var b = blocks[i];
    if (b.indexOf('<article class="card"') < 0) continue;
    var tm = b.match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
    var title = tm ? __txt(tm[1]) : "";
    if (!title) continue;
    var list = __cards(b);
    if (!list.length) continue;
    if (list.length > 9) list = list.slice(0, 9);
    var sm = b.match(/href="\/([a-z0-9-]+)"/);
    secs.push({ title: title, key: sm ? sm[1] : "", items: list });
  }
  if (!secs.length) return JSON.stringify(__down("首页结构变了或站方维护，稍后重试"));
  return JSON.stringify(secs);
}

function detail(id) {
  id = String(id == null ? "" : id);
  if (id === "info") {
    return JSON.stringify({
      id: "info",
      name: "次元小镇维护中",
      pic: "",
      desc: "站方返回 503「全新升级中」，内容暂时取不到，恢复后再试。",
      episodes: []
    });
  }
  var data = __works(id), urls = [], eps = [], name = "", desc = "", i;
  if (data) {
    urls = __build(data);
    name = String(data.title || ("次元小镇 " + id));
    desc = (data.gallery && data.gallery.image_count ? data.gallery.image_count + " 张" : urls.length + " 张");
  } else {
    var html = __req(BASE + "/" + id + ".html", BASE + "/");
    urls = __htmlImages(html);
    var tm = html.match(/<title>([\s\S]*?)<\/title>/);
    name = tm ? __txt(tm[1]).replace(/\s*·\s*次元小镇\s*$/, "") : ("次元小镇 " + id);
    desc = urls.length + " 张";
  }
  if (urls.length === 0) {
    urls = [];
  }
  try { setItem("dtg_" + id, JSON.stringify(urls)); } catch (e) {}
  eps.push({ name: desc + "（点开看图）", url: id + "#0" });
  return JSON.stringify({
    id: id,
    name: name,
    pic: urls.length ? __pic(urls[0]) : "",
    desc: desc,
    episodes: eps
  });
}

function play(flag) {
  flag = String(flag == null ? "" : flag);
  var id = flag.split("#")[0];
  if (id === "info") {
    return JSON.stringify({
      type: "images",
      title: "次元小镇维护中",
      images: [],
      urls: [],
      content: "站方 503「全新升级中」，恢复后再点。"
    });
  }
  var raw = "";
  try { raw = getItem("dtg_" + id) || ""; } catch (e) { raw = ""; }
  var urls = [];
  if (raw) { try { urls = JSON.parse(raw); } catch (e) { urls = []; } }
  if (urls && urls.length) {
    var fix = [];
    for (var i = 0; i < urls.length; i++) fix.push(__pic(urls[i]));
    urls = fix;
  }
  if (!urls || urls.length === 0) {
    var data = __works(id);
    if (data) urls = __build(data);
    if ((!urls || urls.length === 0)) {
      var html = __req(BASE + "/" + id + ".html", BASE + "/");
      urls = __htmlImages(html);
    }
  }
  if (!urls || urls.length === 0) {
    return JSON.stringify({
      type: "images",
      title: "没有取到图片",
      images: [],
      urls: [],
      content: "这一篇可能需要登录/会员、站点维护中，或者临时限流，稍后重试。"
    });
  }
  return JSON.stringify({
    url: urls[0],
    urls: urls,
    images: urls,
    pics: urls,
    type: "images",
    title: "共 " + urls.length + " 张"
  });
}

function related(id) {
  id = String(id == null ? "" : id);
  var out = [], raw, j, list, i;
  raw = __req(API + "/api/v1/content/article-navigation/" + id, BASE + "/", true);
  if (raw) {
    try { j = JSON.parse(raw); } catch (e) { j = null; }
    if (j && j.current) {
      var nb = [j.previous, j.next], n;
      for (i = 0; i < nb.length; i++) {
        n = nb[i];
        if (n && n.id) {
          out.push({ id: String(n.id), name: "第 " + (i === 0 ? "上" : "下") + " 篇 · " + n.id, pic: "", url: String(n.id), remarks: "相邻作品" });
        }
      }
    }
  }
  if (out.length < 2) {
    list = __cards(__req(BASE + "/", BASE + "/"));
    for (i = 0; i < list.length && out.length < 12; i++) {
      if (String(list[i].id) !== id) out.push(list[i]);
    }
  }
  return JSON.stringify(out);
}