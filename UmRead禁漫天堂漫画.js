[
  {
    bookSourceComment:
      "// Error: 内容为空\n\n// Error: 内容为空\n\n// Error: 内容为空\n\n// Error: 内容为空\n\n接口源：web.jmco.cc。文本源版本：正文用 <img> 标签输出逐页图片，适配不认「图片源(type=2)」的分支。",
    bookSourceGroup: "JM-Aura",
    bookSourceName: "JM-Aura 漫画(文本)",
    bookSourceType: 0,
    bookSourceUrl: "https://web.jmco.cc/comic",
    customButton: false,
    customOrder: 7241,
    enabled: true,
    enabledCookieJar: true,
    enabledExplore: true,
    eventListener: false,
    exploreUrl:
      "最近更新::https://web.jmco.cc/api/v2/jm/leaderboard?sort=mr&page={{page}}\n最多观看::https://web.jmco.cc/api/v2/jm/leaderboard?sort=mv&page={{page}}\n最多爱心::https://web.jmco.cc/api/v2/jm/leaderboard?sort=tf&page={{page}}\n最新上架::https://web.jmco.cc/api/latest?page={{page}}",
    header:
      '{"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36", "Referer": "https://web.jmco.cc/", "Accept": "application/json, text/plain, */*"}',
    lastUpdateTime: 1798110694424,
    respondTime: 180000,
    ruleBookInfo: {
      author: "$.data.author",
      coverUrl:
        "@js:var d = JSON.parse(result).data || {};\nvar pic = d.cover_url || '';\nvar o = '';\nif (pic) { o = 'https://web.jmco.cc/api/image-proxy.jpg?url=' + encodeURIComponent(pic) + '&w=480'; }\no;",
      intro: "$.data.description",
      kind: "@js:var d = JSON.parse(result).data || {};\nvar k = '';\nif (d.category && d.category !== 'None') { k = String(d.category); }\nvar t = d.tags;\nvar o = [];\nif (t && typeof t !== 'string') {\n for (var i = 0; i < t.length; i++) { if (t[i]) { o.push(String(t[i])); } }\n} else if (t) {\n o.push(String(t));\n}\nif (o.length) { k = k + (k ? ' · ' : '') + o.slice(0, 6).join('/'); }\nk || '漫画';",
      lastChapter:
        "@js:var d = JSON.parse(result).data || {};\nvar arr = d.chapters || [];\nvar t = '';\nif (arr.length) { t = arr[arr.length - 1].title || ''; }\nt;",
      name: "$.data.title",
    },
    ruleContent: {
      content:
        "@js:var d = JSON.parse(result).data || {};\nvar raw = d.raw || {};\nvar cid = d.chapter_id || raw.photo_id || raw.album_id;\nvar sid = raw.scramble_id;\nvar names = raw.images || [];\nvar out = [];\nfor (var i = 0; i < names.length; i++) {\n var n = names[i];\n if (n && typeof n === 'object') { n = n.name || ''; }\n if (!n || !cid) { continue; }\n var u = 'https://web.jmco.cc/api/chapter_image/' + cid + '/' + n;\n if (sid) { u = u + '?scramble=' + sid; }\n out.push('<img src=\"' + u + '\" />');\n}\nout.join('\\n');",
    },
    ruleExplore: {
      author: "$.author",
      bookList:
        "@js:var out;\ntry { out = new java.util.ArrayList(); } catch (e) { out = []; }\nfunction push(x) { if (out && out.add) { out.add(x); } else { out.push(x); } }var r = JSON.parse(result);\nvar d = (r && r.data !== undefined && r.data !== null) ? r.data : r;\nvar arr = [];\nif (d && d.list && typeof d.list.length === 'number') { arr = d.list; }\nelse if (d && typeof d.length === 'number' && typeof d !== 'string') { arr = d; }\nvar n = arr.length;\nfor (var i = 0; i < n; i++) {\n var it = arr[i] || {};\n var id = it.comic_id || it.id;\n if (!id) { continue; }\n var pic = it.cover_url || it.image || '';\n if (pic) { pic = 'https://web.jmco.cc/api/image-proxy.jpg?url=' + encodeURIComponent(pic) + '&w=320'; }\n var kind = '';\n if (it.category && typeof it.category === 'object') { kind = it.category.title || ''; }\n else if (it.category) { kind = String(it.category); }\n var tg = it.tags;\n if (tg && typeof tg !== 'string' && typeof tg.length === 'number') {\n for (var j = 0; j < tg.length && j < 3; j++) {\n if (tg[j]) { kind = kind + (kind ? '/' : '') + String(tg[j]); }\n }\n }\n push(JSON.stringify({\n name: it.title || it.name || '',\n author: it.author || '佚名',\n pic: pic,\n url: 'https://web.jmco.cc/api/v2/jm/comic/' + id,\n kind: kind || '漫画'\n }));\n}\nout;",
      bookUrl: "$.url",
      coverUrl: "$.pic",
      kind: "$.kind",
      name: "$.name",
    },
    ruleSearch: {
      author: "$.author",
      bookList:
        "@js:var out;\ntry { out = new java.util.ArrayList(); } catch (e) { out = []; }\nfunction push(x) { if (out && out.add) { out.add(x); } else { out.push(x); } }var r = JSON.parse(result);\nvar d = (r && r.data !== undefined && r.data !== null) ? r.data : r;\nvar arr = [];\nif (d && d.list && typeof d.list.length === 'number') { arr = d.list; }\nelse if (d && typeof d.length === 'number' && typeof d !== 'string') { arr = d; }\nvar n = arr.length;\nfor (var i = 0; i < n; i++) {\n var it = arr[i] || {};\n var id = it.comic_id || it.id;\n if (!id) { continue; }\n var pic = it.cover_url || it.image || '';\n if (pic) { pic = 'https://web.jmco.cc/api/image-proxy.jpg?url=' + encodeURIComponent(pic) + '&w=320'; }\n var kind = '';\n if (it.category && typeof it.category === 'object') { kind = it.category.title || ''; }\n else if (it.category) { kind = String(it.category); }\n var tg = it.tags;\n if (tg && typeof tg !== 'string' && typeof tg.length === 'number') {\n for (var j = 0; j < tg.length && j < 3; j++) {\n if (tg[j]) { kind = kind + (kind ? '/' : '') + String(tg[j]); }\n }\n }\n push(JSON.stringify({\n name: it.title || it.name || '',\n author: it.author || '佚名',\n pic: pic,\n url: 'https://web.jmco.cc/api/v2/jm/comic/' + id,\n kind: kind || '漫画'\n }));\n}\nout;",
      bookUrl: "$.url",
      coverUrl: "$.pic",
      kind: "$.kind",
      name: "$.name",
    },
    ruleToc: {
      chapterList:
        "@js:var out;\ntry { out = new java.util.ArrayList(); } catch (e) { out = []; }\nfunction push(x) { if (out && out.add) { out.add(x); } else { out.push(x); } }\nvar d = JSON.parse(result).data || {};\nvar arr = d.chapters || [];\nfor (var i = 0; i < arr.length; i++) {\n var it = arr[i] || {};\n if (!it.id) { continue; }\n push(JSON.stringify({\n n: it.title || ('第' + (i + 1) + '话'),\n u: 'https://web.jmco.cc/api/v2/jm/chapter/' + it.id\n }));\n}\nout;",
      chapterName: "$.n",
      chapterUrl: "$.u",
    },
    searchUrl: "https://web.jmco.cc/api/v2/jm/search?q={{key}}&page={{page}}",
    weight: 0,
  },
];