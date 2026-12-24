[
  {
    bookSourceComment:
      "接口源：web.jmco.cc。搜索/详情/目录/正文均走站点 JSON 接口，仅小说；章节链接带 lang=cn（简体），改 lang=tw 即为繁体。",
    bookSourceGroup: "JM-Aura",
    bookSourceName: "JM-Aura 小说",
    bookSourceType: 0,
    bookSourceUrl: "https://web.jmco.cc",
    customButton: false,
    customOrder: 7240,
    enabled: true,
    enabledCookieJar: true,
    enabledExplore: true,
    eventListener: false,
    exploreUrl: "全部小说::/api/v2/jm/novels?page={{page}}",
    header:
      '{"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36", "Referer": "https://web.jmco.cc/", "Accept": "application/json, text/plain, */*"}',
    lastUpdateTime: 1797945451315,
    respondTime: 1240,
    ruleBookInfo: {
      author: "$.data.author",
      canReName: "",
      coverUrl:
        "@js:\nvar d = JSON.parse(result).data || {};\nvar pic = d.cover_url || '';\nvar o = '';\nif (pic) { o = 'https://web.jmco.cc/api/image-proxy.jpg?url=' + encodeURIComponent(pic) + '&w=480'; }\no;\n",
      init: "",
      intro: "$.data.description",
      kind: "@js:\nvar d = JSON.parse(result).data || {};\nvar t = d.tags;\nvar k = '';\nif (!t) {\n k = '小说';\n} else if (typeof t === 'string') {\n k = t;\n} else {\n var o = [];\n for (var i = 0; i < t.length; i++) { if (t[i]) { o.push(String(t[i])); } }\n k = o.slice(0, 6).join(' · ') || '小说';\n}\nk;\n",
      lastChapter:
        "@js:\nvar d = JSON.parse(result).data || {};\nvar arr = d.chapters || [];\nvar t = '';\nif (arr.length) { t = arr[arr.length - 1].title || ''; }\nt;\n",
      name: "$.data.title",
      tocUrl: "",
      wordCount: "",
    },
    ruleContent: {
      content:
        "@js:\nvar d = JSON.parse(result).data || {};\nvar h = d.content || '';\nif (h) {\n h = h.replace(/\\r/g, '');\n h = h.replace(/<br\\s*\\/?>/gi, '\\n\\n');\n h = h.replace(/<\\s*\\/\\s*(p|div|h[1-6]|li|tr)\\s*>/gi, '\\n\\n');\n h = h.replace(/<[^>]*>/g, '');\n h = h.replace(/&#x([0-9a-fA-F]+);/g, function (m, c) { return String.fromCharCode(parseInt(c, 16)); });\n h = h.replace(/&#(\\d+);/g, function (m, c) { return String.fromCharCode(parseInt(c, 10)); });\n h = h.replace(/&nbsp;/g, ' ').replace(/&hellip;/g, '…').replace(/&mdash;/g, '—');\n h = h.replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&lsquo;/g, '‘').replace(/&rsquo;/g, '’');\n h = h.replace(/&quot;/g, '\"').replace(/&#39;/g, \"'\").replace(/&lt;/g, '<').replace(/&gt;/g, '>')\n .replace(/&amp;/g, '&');\n h = h.replace(/\\u3000/g, '');\n h = h.replace(/[ \\t\\u00a0]+/g, ' ');\n h = h.replace(/ *\\n */g, '\\n').replace(/\\n{3,}/g, '\\n\\n');\n h = h.replace(/^\\s+|\\s+$/g, '');\n} else {\n h = '（本章无正文，可能需要在 App 内登录后阅读）';\n}\nh;\n",
      nextContentUrl: "",
      replaceRegex: "",
      sourceRegex: "",
      webJs: "",
    },
    ruleExplore: {
      author: "$.author",
      bookList:
        "@js:var out;\ntry { out = new java.util.ArrayList(); } catch (e) { out = []; }\nfunction push(x) { if (out && out.add) { out.add(x); } else { out.push(x); } }\nvar r = JSON.parse(result);\nvar arr = (r && r.data && r.data.list) || [];\nfor (var i = 0; i < arr.length; i++) {\n var it = arr[i] || {};\n if (!it.novel_id) { continue; }\n var pic = it.cover_url || '';\n if (pic) { pic = 'https://web.jmco.cc/api/image-proxy.jpg?url=' + encodeURIComponent(pic) + '&w=320'; }\n var sub = [];\n if (it.category) { sub.push(it.category); }\n if (it.status) { sub.push(it.status); }\n push(JSON.stringify({\n name: it.title || '',\n author: it.author || '佚名',\n pic: pic,\n url: 'https://web.jmco.cc/api/v2/jm/novel/' + it.novel_id,\n kind: sub.join(' · ') || '小说'\n }));\n}\nout;\n",
      bookUrl: "$.url",
      coverUrl: "$.pic",
      intro: "",
      kind: "$.kind",
      lastChapter: "",
      name: "$.name",
      wordCount: "",
    },
    ruleSearch: {
      author: "$.author",
      bookList:
        "@js:var out;\ntry { out = new java.util.ArrayList(); } catch (e) { out = []; }\nfunction push(x) { if (out && out.add) { out.add(x); } else { out.push(x); } }\nvar r = JSON.parse(result);\nvar arr = (r && r.data && r.data.list) || [];\nfor (var i = 0; i < arr.length; i++) {\n var it = arr[i] || {};\n if (!it.novel_id) { continue; }\n var pic = it.cover_url || '';\n if (pic) { pic = 'https://web.jmco.cc/api/image-proxy.jpg?url=' + encodeURIComponent(pic) + '&w=320'; }\n var sub = [];\n if (it.category) { sub.push(it.category); }\n if (it.status) { sub.push(it.status); }\n push(JSON.stringify({\n name: it.title || '',\n author: it.author || '佚名',\n pic: pic,\n url: 'https://web.jmco.cc/api/v2/jm/novel/' + it.novel_id,\n kind: sub.join(' · ') || '小说'\n }));\n}\nout;\n",
      bookUrl: "$.url",
      checkKeyWord: "",
      coverUrl: "$.pic",
      intro: "",
      kind: "$.kind",
      lastChapter: "",
      name: "$.name",
      wordCount: "",
    },
    ruleToc: {
      chapterList:
        "@js:var out;\ntry { out = new java.util.ArrayList(); } catch (e) { out = []; }\nfunction push(x) { if (out && out.add) { out.add(x); } else { out.push(x); } }\nvar r = JSON.parse(result);\nvar arr = (r && r.data && r.data.chapters) || [];\nfor (var i = 0; i < arr.length; i++) {\n var it = arr[i] || {};\n if (!it.id) { continue; }\n push(JSON.stringify({\n n: it.title || ('第' + (i + 1) + '章'),\n u: 'https://web.jmco.cc/api/v2/jm/novel_chapter/' + it.id + '?lang=cn'\n }));\n}\nout;\n",
      chapterName: "$.n",
      chapterUrl: "$.u",
      isVip: "",
      isVolume: "",
      nextTocUrl: "",
      updateTime: "",
    },
    searchUrl: "/api/v2/jm/novel/search?q={{key}}&page={{page}}",
    weight: 0,
  },
];