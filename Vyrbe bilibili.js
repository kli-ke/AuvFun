"use strict";
/**
 * 哔哩哔哩 有声 / 广播剧 音源 v1.1.0（MusicFree / 青听 通用）
 * ------------------------------------------------------------------
 * 协议来源：解析「元气听书」插件包（音源插件-2026.12.10.yqp）的
 *           bilibili/modules/bilibili.json（声明式模块），按它的分类结构重写。
 *
 * 原模块链路（已照搬并加固）：
 *   搜索/分类 → api.bilibili.com/x/web-interface/search/type?search_type=video
 *   详情/分P → x/web-interface/view         （data.pages[].cid）
 *   取音频   → x/player/playurl?fnval=16    （data.dash.audio[0].baseUrl）
 *   播放必须带 Referer/Origin，否则 CDN 403
 *
 * 相对原模块的改造：
 *   1. 不写死 buvid3（原模块硬编码了一个会过期的），改为启动时 GET 首页自动抓
 *      buvid3/b_nut，抓不到再用模块里的那串兜底 —— 否则无 cookie 搜索 412。
 *   2. 分类做成「推荐歌单」+「排行榜」，青听里能直接点进去听。
 *   3. 多 P 视频自动摊平成逐集曲目（原模块 details 的 pages 映射）。
 *   4. 音轨按 bandwidth 取最高，带 backupUrls 与 headers/playbackHeaders。
 * ------------------------------------------------------------------
 */

const _axios = require("axios");
const axios = _axios && _axios.default ? _axios.default : _axios;

const CONFIG = {
  timeout: 15000,
  minDuration: 120, // 秒；短于 2 分钟的切片不当作有声内容，置 0 关闭过滤
  maxDuration: 0, // 秒；0 不限
  cookie: "", // 可选：填入 B 站 Cookie 可提高成功率
  pageSize: 20,
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

// 原模块内置的兜底 buvid3
const FALLBACK_COOKIE = "buvid3=7A75A498-7E2F-45B9-8684-4A8D9CFEE322infoc";

// 分类（取自原模块 discover.categories）
const CATEGORIES = [
  { id: "audiobook", title: "有声小说", keyword: "有声小说" },
  { id: "radio_drama", title: "广播剧", keyword: "广播剧" },
  { id: "storytelling", title: "评书", keyword: "评书" },
  { id: "crosstalk", title: "相声", keyword: "相声" },
  { id: "audiobooks", title: "英文有声书", keyword: "audiobooks" },
  { id: "asmr", title: "同人音声", keyword: "同人音声" },
];

let COOKIE = "";
let cookieReady = false;

async function ensureCookie() {
  if (cookieReady && COOKIE) return;
  cookieReady = true;
  const jar = {};
  if (CONFIG.cookie) {
    CONFIG.cookie.split(";").forEach((kv) => {
      const s = kv.trim();
      const i = s.indexOf("=");
      if (i > 0) jar[s.slice(0, i)] = s.slice(i + 1);
    });
  }
  try {
    const res = await axios.get("https://www.bilibili.com/", {
      headers: { "user-agent": UA, accept: "text/html,*/*" },
      timeout: CONFIG.timeout,
      validateStatus: () => true,
    });
    const raw = (res.headers && res.headers["set-cookie"]) || [];
    raw.forEach((c) => {
      const kv = String(c).split(";")[0];
      const i = kv.indexOf("=");
      if (i > 0 && !jar[kv.slice(0, i)]) jar[kv.slice(0, i)] = kv.slice(i + 1);
    });
  } catch (e) {
    /* 忽略，走兜底 */
  }
  const parts = Object.keys(jar).map((k) => k + "=" + jar[k]);
  COOKIE = parts.length ? parts.join("; ") : FALLBACK_COOKIE;
}

function headers(referer) {
  return {
    "user-agent": UA,
    referer: referer || "https://www.bilibili.com/",
    origin: "https://www.bilibili.com",
    accept: "application/json,text/plain,*/*",
    cookie: COOKIE || FALLBACK_COOKIE,
  };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function get(url, params, referer, retry) {
  await ensureCookie();
  const tries = typeof retry === "number" ? retry : 1;
  let last;
  for (let i = 0; i <= tries; i++) {
    try {
      const res = await axios.get(url, {
        params,
        headers: headers(referer),
        timeout: CONFIG.timeout,
        validateStatus: () => true,
      });
      if (res.status === 412) {
        cookieReady = false;
        COOKIE = "";
        await ensureCookie();
        last = new Error("B站返回 412（风控），已重取 Cookie");
        continue;
      }
      const d = res.data;
      return typeof d === "string" ? JSON.parse(d) : d;
    } catch (e) {
      last = e;
      if (i < tries) await sleep(400 * (i + 1));
    }
  }
  throw last || new Error("B站请求失败");
}

function stripHtml(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .trim();
}

function fixPic(u) {
  if (!u) return undefined;
  const s = String(u);
  if (s.indexOf("//") === 0) return "https:" + s;
  return s.replace(/^http:\/\//i, "https://");
}

// "13749:39" / "1:02:03" / 3600 → 秒
function parseDuration(v) {
  if (typeof v === "number") return v;
  const s = String(v || "").trim();
  if (!s) return 0;
  const parts = s.split(":").map((x) => parseInt(x, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

/* ------------------------------ 搜索 ------------------------------ */

function formatVideo(v) {
  return {
    id: v.bvid,
    blBvid: v.bvid,
    blAid: v.aid,
    title: stripHtml(v.title),
    artist: v.author || "哔哩哔哩",
    artwork: fixPic(v.pic),
    duration: parseDuration(v.duration),
    album: stripHtml(v.description || "").slice(0, 40) || "B站",
    blPlay: v.play || 0,
  };
}

async function searchVideos(keyword, page) {
  const kw = String(keyword || "").trim();
  if (!kw) return { isEnd: true, data: [], raw: [] };
  const data = await get(
    "https://api.bilibili.com/x/web-interface/search/type",
    { search_type: "video", keyword: kw, page: page || 1 },
    "https://search.bilibili.com/"
  );
  if (!data || data.code !== 0) {
    throw new Error(
      "B站搜索失败（code " + ((data && data.code) || "?") + "）" +
        (data && data.message ? "：" + data.message : "") +
        "，可在 CONFIG.cookie 填入自己的 B 站 Cookie"
    );
  }
  const result = (data.data && data.data.result) || [];
  let list = result.filter((x) => x && x.bvid).map(formatVideo);
  const raw = list.slice();

  list = list.filter((x) => {
    if (CONFIG.minDuration && x.duration < CONFIG.minDuration) return false;
    if (CONFIG.maxDuration && x.duration > CONFIG.maxDuration) return false;
    return true;
  });
  // 长音频优先（合集通常几小时），同长度看播放量
  list.sort((a, b) => b.duration - a.duration || b.blPlay - a.blPlay);

  const numPages = (data.data && data.data.numPages) || 1;
  return { isEnd: (page || 1) >= numPages || list.length === 0, data: list, raw };
}

async function search(keyword, page, type) {
  const { isEnd, data } = await searchVideos(keyword, page);
  if (type === "album") {
    // 专辑视图：条目点进去看多 P 全集
    return {
      isEnd,
      data: data.map((x) => ({
        id: x.blBvid,
        blBvid: x.blBvid,
        title: x.title,
        artist: x.artist,
        artwork: x.artwork,
        description: x.album,
      })),
    };
  }
  return { isEnd, data };
}

/* --------------------------- 视频详情 / 分P --------------------------- */

async function getVideoInfo(bvid) {
  const data = await get(
    "https://api.bilibili.com/x/web-interface/view",
    { bvid },
    "https://www.bilibili.com/video/" + bvid,
    1
  );
  if (!data || data.code !== 0) throw new Error("B站视频信息获取失败（可能已下架或需要登录）");
  return data.data;
}

async function getAlbumInfo(albumItem) {
  const bvid = albumItem.blBvid || albumItem.id;
  const info = await getVideoInfo(bvid);
  const pages = info.pages || [];
  const list = pages.map((p, i) => ({
    id: bvid + "_" + p.cid,
    blBvid: bvid,
    blCid: p.cid,
    blPage: i + 1,
    title: stripHtml(p.part) || info.title || "第" + (i + 1) + "P",
    artist: (info.owner && info.owner.name) || albumItem.artist || "哔哩哔哩",
    album: stripHtml(info.title),
    artwork: fixPic(info.pic) || albumItem.artwork,
    duration: p.duration || 0,
  }));
  return {
    isEnd: true,
    albumItem: { worksNum: list.length, artwork: fixPic(info.pic) || albumItem.artwork },
    musicList: list,
  };
}

/* ----------------------------- 播放地址 ----------------------------- */

async function getMediaSource(musicItem, quality) {
  const bvid = musicItem.blBvid || String(musicItem.id || "").split("_")[0];
  if (!bvid) throw new Error("缺少 bvid");

  let cid = musicItem.blCid;
  if (!cid) {
    const info = await getVideoInfo(bvid);
    const pages = info.pages || [];
    const pg = musicItem.blPage ? pages[musicItem.blPage - 1] : pages[0];
    cid = (pg && pg.cid) || info.cid;
  }
  if (!cid) throw new Error("拿不到 cid，无法解析音频");

  const data = await get(
    "https://api.bilibili.com/x/player/playurl",
    { bvid, cid, fnval: 16, fnver: 0, fourk: 1 },
    "https://www.bilibili.com/video/" + bvid,
    1
  );
  if (!data || data.code !== 0) {
    throw new Error("B站音频解析失败（code " + ((data && data.code) || "?") + "），大会员/付费视频取不到流");
  }

  const audioHeaders = {
    "User-Agent": UA,
    Referer: "https://www.bilibili.com/",
    Origin: "https://www.bilibili.com",
  };

  const dash = (data.data && data.data.dash) || {};
  const audios = (dash.audio || []).slice();
  if (audios.length) {
    audios.sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0));
    const best = quality === "low" ? audios[audios.length - 1] : audios[0];
    const backup = [];
    (best.backupUrl || best.backup_url || []).forEach((u) => u && backup.push(u));
    audios.forEach((a) => {
      if (a.baseUrl && a.baseUrl !== best.baseUrl && backup.length < 4) backup.push(a.baseUrl);
    });
    return {
      url: best.baseUrl || best.base_url,
      backupUrls: backup,
      // 青听/音乐自由播放器会读取这两个字段，缺了 CDN 就 403
      headers: audioHeaders,
      playbackHeaders: audioHeaders,
    };
  }

  // 老视频只有 durl
  const durl = (data.data && data.data.durl) || [];
  if (durl.length && durl[0].url) {
    return { url: durl[0].url, headers: audioHeaders, playbackHeaders: audioHeaders };
  }
  throw new Error("B站没有返回可用音频地址");
}

/* ------------------------ 分类：推荐歌单 / 排行榜 ------------------------ */

async function getRecommendSheetTags() {
  return [
    {
      title: "B站音频分类",
      data: CATEGORIES.map((c) => ({ id: c.id, title: c.title })),
    },
  ];
}

async function getRecommendSheetsByTag(tag, page) {
  const cat = CATEGORIES.find((c) => c.id === (tag && tag.id)) || CATEGORIES[0];
  const { isEnd, raw } = await searchVideos(cat.keyword, page || 1);
  return {
    isEnd,
    data: raw.map((x) => ({
      id: "blsheet_" + cat.id + "_" + x.blBvid,
      blBvid: x.blBvid,
      blSheetKeyword: cat.keyword,
      title: x.title,
      artist: x.artist,
      artwork: x.artwork,
      description: cat.title + " · " + Math.round(x.duration / 60) + " 分钟",
    })),
  };
}

async function getMusicSheetInfo(sheet, page) {
  const bvid = sheet.blBvid || String(sheet.id || "").replace(/^blsheet_[^_]+_/, "");
  const album = await getAlbumInfo({ id: bvid, blBvid: bvid, artwork: sheet.artwork, artist: sheet.artist });
  return {
    isEnd: true,
    sheetItem: { worksNum: album.musicList.length, artwork: album.albumItem.artwork },
    musicList: album.musicList,
  };
}

async function getTopLists() {
  return [
    {
      title: "B站音频分类",
      data: CATEGORIES.map((c) => ({ id: c.id, title: c.title, description: "按播放热度搜索 " + c.keyword })),
    },
  ];
}

async function getTopListDetail(topListItem, page) {
  const cat = CATEGORIES.find((c) => c.id === topListItem.id) || CATEGORIES[0];
  const { isEnd, data } = await searchVideos(cat.keyword, page || 1);
  return {
    isEnd,
    topListItem: { title: cat.title, id: cat.id },
    musicList: data,
  };
}

/* -------------------------------- 导出 -------------------------------- */

module.exports = {
  platform: "哔哩哔哩",
  author: "改写自 元气听书 yqp（bilibili 模块）",
  version: "1.1.0",
  srcUrl: "https://aka.doubaocdn.com/s/45C5W9VTrQ",
  primaryKey: ["id"],
  supportedSearchType: ["music", "album"],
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