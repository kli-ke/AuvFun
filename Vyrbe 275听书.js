"use strict";

const _axios = require("axios");
const axios = _axios && _axios.default ? _axios.default : _axios;

const CONFIG = {
  timeout: 26000,
  apiBase: "https://api.365ting.com",
  autoImport: true,
  importTimeout: 45000,
  chapterPageSize: 100,
  searchCacheMs: 5 * 60 * 1000,
  searchTypeAlbum: true,
};

const UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

function headers() {
  const h = {
    "user-agent": UA,
    accept: "application/json,text/plain,*/*",
    "content-type": "application/json",
    referer: CONFIG.apiBase + "/h5/",
    origin: CONFIG.apiBase,
  };
  if (TOKEN) h.authorization = "Bearer " + TOKEN;
  return h;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function api(path, opts) {
  const o = opts || {};
  const url = /^https?:\/\//.test(path) ? path : CONFIG.apiBase + path;
  let last;
  for (let i = 0; i < 2; i++) {
    try {
const res = await axios.request({
        url,
        method: o.method || "GET",
        params: o.params,
        data: o.body ? JSON.stringify(o.body) : undefined,
        headers: headers(),
        timeout: CONFIG.timeout,
        validateStatus: () => true,
      });
      const status = res.status;
      let json = res.data;
      if (typeof json === "string") {
        try {
          json = JSON.parse(json);
        } catch (e) {
          throw new Error("接口返回异常（HTTP " + status + "）");
        }
      }
      if (status === 429 || (json && json.code === 429)) {
        throw new Error("源站限流了（429），等一分钟再搜");
      }
      if (status >= 500) throw new Error((json && json.msg) || "源站服务暂时不可用");
      if (json && json.code && json.code !== 200) throw new Error(json.msg || "请求失败");
      if (status >= 400 && !json) throw new Error("请求失败（HTTP " + status + "）");
      return json;
    } catch (e) {
      last = e;
      if (/限流|429/.test(String(e && e.message))) throw e;
      if (i === 0) await sleep(500);
}
  }
  throw last || new Error("请求失败");
}

let TOKEN = "";
let USER_ID = null;
let loginPromise = null;

function deviceId() {

  if (!deviceId._v) {
    deviceId._v = "mf_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  return deviceId._v;
}

async function ensureUser() {
  if (USER_ID) return USER_ID;
  if (loginPromise) return loginPromise;
  loginPromise = api("/api/auth/device-login", {
    method: "POST",
    body: { device_id: deviceId(), platform: "h5" },
  })
    .then((r) => {
      const d = (r && r.data) || {};
      USER_ID = d.user_id || -1;
      TOKEN = d.token || "";
      return USER_ID;
    })
    .catch((e) => {
      loginPromise = null;

      USER_ID = -1;
      return USER_ID;
    });
  return loginPromise;
}

function stripHtml(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .trim();
}

function fixUrl(u) {
  if (!u) return undefined;
const s = String(u).trim();
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/") return CONFIG.apiBase + s;
  return s.replace(/^http:\/\//i, "https://");
}

function num(v) {
  const n = Number(v);
  return isFinite(n) ? n : 0;
}

function dedupeTitle(t) {

  return stripHtml(t).replace(/\s*\|\s*/g, "｜");
}

const searchCache = {};

function searchKey(kw, page) {
  return kw + "#" + page;
}

async function rawSearch(keyword, page) {
  const kw = String(keyword || "").trim();
  if (!kw) return { items: [], total: 0, hasMore: false };
  const key = searchKey(kw, page);
  const hit = searchCache[key];
  if (hit && Date.now() - hit.t < CONFIG.searchCacheMs) return hit.v;

  const r = await api("/tingyou-app/search", {
    params: { keyword: kw, page: page || 1, client: "h5" },
  });
  const d = (r && r.data) || {};
  const v = {
    items: d.items || [],
    total: num(d.total),
    hasMore: !!d.has_more,
  };
  searchCache[key] = { t: Date.now(), v };
  return v;
}

function mapSearchItem(it) {
  const count = num(it.count);
  const extracted = !!(it.extracted && num(it.album_id) > 0);
  const desc = [
    count ? count + " 集" : "",
    it.cat || "",
    it.source === "lrts" ? "懒人听书" : it.source === "tingyou" ? "听友源" : "",
    extracted ? "站内已有" : "需提取",
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    id: "tw" + String(it.id || it.book_id),
    twBookId: String(it.book_id || it.id),
    twAlbumId: num(it.album_id),
    twExtracted: extracted,
    twCount: count,
    twCover: fixUrl(it.cover_url),
    title: dedupeTitle(it.title) || "未命名专辑",
    artist: it.teller || it.author || "275听书",
    artwork: fixUrl(it.cover_url),
    description: desc,
    worksNum: count || undefined,
    duration: 0,
  };
}

async function search(keyword, page, type) {
  const p = page || 1;
  const { items, hasMore } = await rawSearch(keyword, p);
  const list = items.map(mapSearchItem).filter((x) => x.twBookId);
  if (type === "album") {
    return { isEnd: !hasMore || list.length === 0, data: list };
}

  return {
    isEnd: !hasMore || list.length === 0,
    data: list.map((x) => ({ ...x, twPlayFirst: true })),
  };
}

async function importAlbum(bookId) {
  const uid = await ensureUser();
  const r = await api("/tingyou-app/import", {
    method: "POST",
    body: { user_id: uid, album_id: String(bookId) },
  });
  const taskId = (r && r.data && r.data.task_id) || "";
  if (!taskId) throw new Error("源站没有返回提取任务号");

  const deadline = Date.now() + CONFIG.importTimeout;
  let lastStage = "";
  while (Date.now() < deadline) {
    await sleep(2500);
    let st;
    try {
      st = await api("/tingyou-app/import/status", { params: { task_id: taskId } });
    } catch (e) {
      continue;
    }
    const d = (st && st.data) || {};
    const status = String(d.status || "").toLowerCase();
    lastStage = d.stage || status;
    if (num(d.album_id) > 0 && /done|success|finish|complete|cloned/.test(status + " " + (d.action || ""))) {
      return num(d.album_id);
    }
    if (/fail|error/.test(status)) throw new Error("提取失败" + (d.stage ? "：" + d.stage : ""));
}
  throw new Error("提取超时（" + (lastStage || "源站没响应") + "），可以稍后再点一次");
}

async function resolveAlbumId(albumItem) {
  const direct = num(albumItem.twAlbumId);
  if (direct > 0) return direct;
  if (!CONFIG.autoImport) {
    throw new Error("这本书还没提取，请在 m.i275.com 点「提取」后再听");
  }
  const bookId = String(albumItem.twBookId || albumItem.id || "").replace(/^tw/, "");
  if (!bookId) throw new Error("缺少书号");
  return importAlbum(bookId);
}

async function fetchTracksPage(albumId, page, size) {
  const uid = USER_ID || -1;
  const r = await api("/api/albums/" + albumId + "/tracks", {
    params: { user_id: uid, page, page_size: size },
  });
  const list = (r && r.data) || [];
  const total = num(r && r.total) || list.length;
  return { list, total };
}

async function getAlbumInfo(albumItem, page) {
  const p = page || 1;
  const albumId = await resolveAlbumId(albumItem);
  const size = CONFIG.chapterPageSize;
  const { list, total } = await fetchTracksPage(albumId, p, size);

  const musicList = list.map((t, i) => ({
id: "twt" + String(t.id),
    twTrackId: String(t.id),
    twAlbumId: albumId,
    twTrackNo: num(t.track_no) || (p - 1) * size + i + 1,
    title: stripHtml(t.title) || "第 " + (num(t.track_no) || (p - 1) * size + i + 1) + " 集",
    artist: albumItem.artist || t.user_name || "275听书",
    album: t.album_name || albumItem.title,
    artwork: fixUrl(t.cover_url) || albumItem.artwork,
    duration: num(t.duration) || 0,
    twAudio: fixUrl(t.audio_url2) || fixUrl(t.audio_url),
    twAudioAlt: fixUrl(t.audio_url),
  }));

  return {
    isEnd: p * size >= total || list.length === 0,
    albumItem: {
      worksNum: total,
      artwork: (musicList[0] && musicList[0].artwork) || albumItem.artwork,
      title: albumItem.title,
    },
    musicList,
  };
}

async function getMediaSource(musicItem, quality) {
  let trackId = musicItem.twTrackId ? String(musicItem.twTrackId).replace(/^twt/, "") : "";

  if (!trackId && musicItem.twBookId) {
    const albumId = await resolveAlbumId(musicItem);
const { list } = await fetchTracksPage(albumId, 1, 1);
    if (!list.length) throw new Error("这本书还没有可播章节");
    trackId = String(list[0].id);
  }
  if (!trackId) throw new Error("缺少章节 ID");

  const main = CONFIG.apiBase + "/api/audio/" + trackId;
  const backup = [];
  [musicItem.twAudio, musicItem.twAudioAlt].forEach((u) => {
    if (u && u !== main && backup.length < 3) backup.push(u);
  });

  const h = { "user-agent": UA };

  try {
    const res = await axios.get(main, {
      headers: Object.assign({ range: "bytes=0-1023" }, h),
      timeout: CONFIG.timeout,
      responseType: "arraybuffer",
      validateStatus: () => true,
      maxRedirects: 5,
    });
    if (res.status >= 200 && res.status < 400) {
      return { url: main, backupUrls: backup, headers: h, playbackHeaders: h };
    }
  } catch (e) {
  }

  if (backup.length) {
    return { url: backup[0], backupUrls: backup.slice(1), headers: h, playbackHeaders: h };
  }
  throw new Error("这一集取不到播放地址（源站可能在转码），换一集试试");
}
const RANK_TYPES = [
  { id: "extract", title: "热门提取", desc: "大家提取最多的书" },
  { id: "play", title: "热门播放", desc: "站内播放最多的书" },
];

async function loadRank(typeId) {
  const r = await api("/tingyou-app/rank", { params: { type: typeId, limit: 20 } });
  const items = ((r && r.data && r.data.items) || []).map(mapSearchItem);
  return items.filter((x) => x.twBookId);
}

async function getTopLists() {
  return [
    {
      title: "275听书榜",
      data: RANK_TYPES.map((t) => ({ id: t.id, title: t.title, description: t.desc })),
    },
  ];
}

async function getTopListDetail(topListItem, page) {
  const id = (topListItem && topListItem.id) || "extract";
  const list = await loadRank(id);
  const meta = RANK_TYPES.find((t) => t.id === id) || RANK_TYPES[0];
  return {
    isEnd: true,
    topListItem: { id, title: meta.title, description: meta.desc },
    musicList: list,
  };
}

async function getRecommendSheetTags() {
  return [
    {
      title: "275听书",
      data: RANK_TYPES.map((t) => ({ id: t.id, title: t.title })),
},
  ];
}

async function getRecommendSheetsByTag(tag, page) {
  const id = (tag && tag.id) || "extract";
  const list = await loadRank(id);
  const meta = RANK_TYPES.find((t) => t.id === id) || RANK_TYPES[0];
  return {
    isEnd: true,
    data: list.map((x) => ({
      id: "twsheet_" + id + "_" + x.twBookId,
      twBookId: x.twBookId,
      twAlbumId: x.twAlbumId,
      twExtracted: x.twExtracted,
      twCount: x.twCount,
      title: x.title,
      artist: x.artist,
      artwork: x.artwork,
      description: meta.title + (x.twCount ? " · " + x.twCount + " 集" : ""),
    })),
  };
}

async function getMusicSheetInfo(sheet, page) {
  const albumItem = {
    id: "tw" + sheet.twBookId,
    twBookId: sheet.twBookId,
    twAlbumId: sheet.twAlbumId,
    title: sheet.title,
    artist: sheet.artist,
    artwork: sheet.artwork,
  };
  const info = await getAlbumInfo(albumItem, page || 1);
  return {
    isEnd: info.isEnd,
    sheetItem: { worksNum: info.albumItem.worksNum, artwork: info.albumItem.artwork },
    musicList: info.musicList,
  };
}

module.exports = {
  platform: "275听书",
  author: "解析自 m.i275.com（拾音盘 / api.365ting.com）",
  version: "1.0.0",
  srcUrl: "https://aka.doubaocdn.com/s/mf6jUt9pxR",
  primaryKey: ["id"],
  supportedSearchType: CONFIG.searchTypeAlbum ? ["music", "album"] : ["music"],
  cacheControl: "no-cache",
  search,
  getAlbumInfo,
  getMediaSource,
  getRecommendSheetTags,
  getRecommendSheetsByTag,
  getMusicSheetInfo,
  getTopLists,
  getTopListDetail,
  getLyric: async () => null,
};