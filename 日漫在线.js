var __NAME = "日漫在线";
var __BASE = "http://yymanhua.com";
var __UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var __SEG = 40;   /* 每段最多 40 页(20 次请求), 避免单次调用超过 60s 看门狗 */

var __CATS = [
  { key:"31", title:"熱血" },
  { key:"26", title:"戀愛" },
  { key:"1",  title:"校園" },
  { key:"2",  title:"冒險" },
  { key:"25", title:"科幻" },
  { key:"11", title:"生活" },
  { key:"17", title:"懸疑" },
  { key:"15", title:"魔法" },
  { key:"34", title:"運動" }
];

/* ---------- 网络 ---------- */
function __extract(r){
  if(!r) return "";
  if(typeof r==="string") return r;
  if(r.body){ if(typeof r.body==="string") return r.body; if(r.body.string){try{return r.body.string();}catch(e){}} }
  if(r.content) return typeof r.content==="function"?r.content():r.content;
  if(r.text) return typeof r.text==="function"?r.text():r.text;
  if(r.data) return typeof r.data==="string"?r.data:JSON.stringify(r.data);
  return "";
}

function __get(url, referer){
  var h = {"User-Agent":__UA, "Referer":referer||(__BASE+"/"), "Accept":"text/html,application/xhtml+xml,*/*"};
  var raw = "";
  try{ if(typeof req==="function"){ raw=__extract(req(url, h)); } }catch(e){}
  if(!raw){ try{ if(typeof request==="function"){ raw=__extract(request(url,{method:"GET",headers:h,timeout:15000})); } }catch(e){} }
  if(!raw){ try{ if(typeof HTTP!=="undefined"&&HTTP.get){ raw=__extract(HTTP.get(url,h)); } }catch(e){} }
  if(!raw){ try{ if(typeof http!=="undefined"&&http.get){ raw=__extract(http.get(url,h)); } }catch(e){} }
  if(!raw){ try{ if(typeof fetch==="function"){ raw=__extract(fetch(url,{method:"GET",headers:h,timeout:15000})); } }catch(e){} }
  return raw||"";
}

/* ---------- 工具 ---------- */
function __clean(s){
  s = String(s||"");
  s = s.replace(/<[^>]+>/g,"");
  s = s.replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  return s.replace(/\s+/g," ").replace(/^\s+|\s+$/g,"");
}

function __pick(re, s, i){
  var m = s? s.match(re) : null;
  return (m && m[i||1]) ? m[i||1] : "";
}

/* ---------- 列表页解析 ---------- */
function __parseList(html){
  var out = [];
  if(!html) return out;
  var blocks = String(html).split('<div class="mh-item">');
  for(var i=1;i<blocks.length;i++){
    var b = blocks[i];
    var id = __pick(/<a href="\/(\d+)yy\/"/, b, 1);
    if(!id) continue;
    var pic = __pick(/<img class="mh-cover" src="([^"]+)"/, b, 1);
    if(!pic) pic = __pick(/<img[^>]+\bsrc="([^"]+)"/, b, 1);
    var name = __pick(/<h2 class="title">[\s\S]*?title="([^"]*)"/, b, 1);
    if(!name) name = __pick(/<h2 class="title">[\s\S]*?>([^<]+)</, b, 1);
    name = __clean(name);
    var last = __pick(/<a href="\/m(\d+)\/" title="([^"]*)"/, b, 2);
    var lastCid = __pick(/<a href="\/m(\d+)\/" title="([^"]*)"/, b, 1);
    last = __clean(last);
    out.push({ id:id, name:name, pic:pic, last:last, lastCid:lastCid });
  }
  return out;
}

function __card(x){
  return { id:x.id, name:x.name, pic:x.pic, url:x.pic,
           remarks:(x.last? ("最新 "+x.last) : __NAME) };
}

function __catUrl(cat, page){
  var c = String(cat||"").replace(/[^0-9]/g,"");
  var p = Math.max(1, Number(page) || 1);
  if(!c) return __BASE + "/manga-list-0-0-2/" + "?p=" + p;
  return __BASE + "/manga-list-" + c + "-" + p + "-10/";
}

function __resolveCat(cat){
  var c = String(cat==null? "" : cat).replace(/^\s+|\s+$/g,"");
  if(!c || c==="0" || c==="all" || c==="全部" || c==="首頁" || c==="首页" || c==="-1") return "";
  for(var i=0;i<__CATS.length;i++){
    if(c===__CATS[i].key || c===__CATS[i].title) return __CATS[i].key;
  }
  return c;
}

/* ---------- 契约 ---------- */
function config(){
  return { kind:"comic", browseOnly:false, imageDecode:true, title:__NAME };
}

function categories(){
  var out = [{ key:"", title:"全部" }];
  for(var i=0;i<__CATS.length;i++) out.push({ key:__CATS[i].key, title:__CATS[i].title });
  return out;
}

function homeSections(){
  var secs = [];
  var all = __parseList(__get(__BASE + "/manga-list-0-0-2/"));
  if(all.length) secs.push({ title:"最近更新 v1", items: all.map(__card) });
  for(var i=0;i<__CATS.length;i++){
    if(i>=4) break;
    var c = __CATS[i];
    var items = __parseList(__get(__catUrl(c.key, 1)));
    if(items.length) secs.push({ title:c.title+" v1", items: items.map(__card) });
  }
  return secs;
}

function searchFiltered(category, filters, page){
  var c = __resolveCat(category);
  var items = __parseList(__get(__catUrl(c, page)));
  return items.map(__card);
}

function search(keyword, page){
  var kw = String(keyword==null? "" : keyword).replace(/^\s+|\s+$/g,"");
  var p = Math.max(1, Number(page)||1);
  if(!kw) return searchFiltered("", null, p);
  var url = __BASE + "/search?title=" + encodeURIComponent(kw) + "&page=" + p;
  return __parseList(__get(url)).map(__card);
}

function detail(id){
  var sid = String(id||"").replace(/[^0-9]/g,"");
  if(!sid) return null;
  var html = __get(__BASE + "/" + sid + "yy/");
  if(!html) return null;
  var pic  = __pick(/<img\s+src="([^"]+)"\s+class="detail-info-cover"/, html, 1);
  if(!pic) pic = __pick(/<img[^>]+class="detail-info-cover"[^>]+src="([^"]+)"/, html, 1);
  var name = __clean(__pick(/<p class="detail-info-title">([\s\S]*?)<\/p>/, html, 1));
  var author = __clean(__pick(/作者：<a[^>]*>([^<]*)<\/a>/, html, 1));
  var stat = __clean(__pick(/共(\d+)章/, html, 1));
  var total = stat? ("共"+stat+"章") : "";
  var desc = __clean(__pick(/<p class="detail-info-content">([\s\S]*?)<a href="###/, html, 1));
  if(!desc) desc = __clean(__pick(/<p class="detail-info-content">([\s\S]*?)<\/p>/, html, 1));

  var eps = [];
  var box = __pick(/id="chapterlistload">([\s\S]*?)<\/div>/, html, 1);
  if(box){
    var arr = box.match(/<a href="\/m(\d+)\/"[\s\S]*?>([^<]*)<span>（(\d+)P）</g) || [];
    var tmp = [];
    for(var i=0;i<arr.length;i++){
      var m = arr[i].match(/<a href="\/m(\d+)\/"[\s\S]*?>([^<]*)<span>（(\d+)P）/);
      if(!m) continue;
      var nm = __clean(m[2]);
      var pc = parseInt(m[3],10) || 0;
      tmp.push({ name: nm + "（" + pc + "P）", flag: m[1], url: __BASE + "/m" + m[1] + "/", pc:pc });
    }
    tmp.reverse();
    for(var k=0;k<tmp.length;k++){
      var it = tmp[k];
      if(it.pc > __SEG){
        var segs = Math.ceil(it.pc / __SEG);
        for(var s=1;s<=segs;s++){
          var a = (s-1)*__SEG + 1, b = Math.min(s*__SEG, it.pc);
          eps.push({ name: it.name + " · 第" + a + "-" + b + "页", flag: it.flag + "_" + s, url: it.url });
        }
      } else {
        eps.push({ name: it.name, flag: it.flag, url: it.url });
      }
    }
  }
  var remarks = (total? total : "") + (author? (" · "+author) : "");
  return { id:sid, name:name, pic:pic, year:"", remarks:remarks||__NAME,
           desc: desc || (name+" — 日漫在线"), episodes: eps };
}

function __parseIndex(html){
  var out = [];
  if(!html) return out;
  var blocks = String(html).split('<div class="index-manga-item">');
  for(var i=1;i<blocks.length;i++){
    var b = blocks[i];
    var id = __pick(/<a href="\/(\d+)yy\/"/, b, 1);
    if(!id) continue;
    var pic = __pick(/<img[^>]+src="([^"]+)"/, b, 1);
    var name = __clean(__pick(/<p class="index-manga-item-title">[\s\S]*?title="([^"]*)"/, b, 1) || __pick(/<p class="index-manga-item-title">[\s\S]*?>([^<]+)</, b, 1));
    out.push({ id:id, name:name, pic:pic });
  }
  return out;
}

function related(id){
  var sid = String(id||"").replace(/[^0-9]/g,"");
  var html = __get(__BASE + "/" + sid + "yy/");
  var items = __parseIndex(html);
  var out = [];
  for(var i=0;i<items.length;i++){
    if(items[i].id!==sid) out.push({ id:items[i].id, name:items[i].name, pic:items[i].pic, url:items[i].pic, remarks:__NAME });
  }
  return out.slice(0, 20);
}

/* ---------- 取图 ---------- */
function __unpack(src){
  var m = String(src||"").match(/}\('([\s\S]*?)',(\d+),(\d+),'([\s\S]*?)'\.split\('\|'\)/);
  if(!m) return "";
  var p = m[1], a = parseInt(m[2],10), c = parseInt(m[3],10), k = m[4].split("|");
  function dec(n){
    var out = "";
    while(true){
      var r = n % a;
      var ch = r > 35 ? String.fromCharCode(r + 29) : (r < 10 ? String.fromCharCode(48 + r) : String.fromCharCode(97 + r - 10));
      out = ch + out;
      n = Math.floor(n / a);
      if(n === 0) break;
    }
    return out;
  }
  for(var i = c - 1; i >= 0; i--){
    if(k[i]){
      var w = dec(i);
      if(w) p = p.replace(new RegExp("\\b" + w + "\\b","g"), k[i]);
    }
  }
  return p;
}

function play(flag){
  var f = String(flag==null? "" : flag).replace(/^\s+|\s+$/g,"");
  var seg = 1;
  var sm = f.match(/_([0-9]+)$/);
  if(sm){ seg = parseInt(sm[1],10) || 1; f = f.replace(/_[0-9]+$/,""); }
  var cid = __pick(/^c(\d+)/, f, 1) || __pick(/^\/?m(\d+)/, f, 1) || __pick(/(\d{3,})/, f, 1);
  if(!cid) return null;
  var chUrl = __BASE + "/m" + cid + "/";
  var html = __get(chUrl);
  if(!html) return null;

  var sign  = __pick(/YYMANHUA_VIEWSIGN\s*=\s*"([^"]*)"/, html, 1);
  var dt    = __pick(/YYMANHUA_VIEWSIGN_DT\s*=\s*"([^"]*)"/, html, 1);
  var mid   = __pick(/YYMANHUA_MID\s*=\s*(\d+)/, html, 1);
  var count = parseInt(__pick(/YYMANHUA_IMAGE_COUNT\s*=\s*(\d+)/, html, 1) || "0", 10);
  if(!count) count = parseInt(__pick(/(\d+)P）/, html, 1) || 0, 10);
  var ctitle = __clean(__pick(/YYMANHUA_CTITLE\s*=\s*"([^"]*)"/, html, 1));

  var urls = [], seen = {};
  var from = (seg-1)*__SEG + 1;
  var to   = Math.min(seg*__SEG, count > 0 ? count : __SEG);
  if(count > 0 && from > count) return null;
  var resp = "";
  for(var pg = from; pg <= to; pg += 2){
    try{
      resp = __get(__BASE + "/chapterimage.ashx?cid=" + cid + "&page=" + pg + "&key=&_cid=" + cid +
                   "&_mid=" + (mid||"0") + "&_dt=" + encodeURIComponent(dt) + "&_sign=" + sign, chUrl);
    }catch(e){ resp = ""; }
    if(!resp) continue;
    var body = __unpack(resp);
    var pix  = __pick(/var pix="([^"]+)"/, body, 1);
    var key  = __pick(/var key='([^']+)'/, body, 1) || __pick(/var key="([^"]+)"/, body, 1);
    var arrS = __pick(/var pvalue=\[([\s\S]*?)\]/ , body, 1);
    if(!pix || !arrS) continue;
    var parts = arrS.split(",");
    for(var i=0;i<parts.length;i++){
      var part = parts[i].replace(/\s+/g,"").replace(/^"/,"").replace(/"$/,"");
      if(!part || part.indexOf(".jpg")<0) continue;
      var u = pix + part + "?cid=" + cid + "&key=" + key + "&uk=";
      if(!seen[u]){ seen[u] = 1; urls.push(u); }
    }
  }
  if(!urls.length) return null;
  var content = "";
  for(var j=0;j<urls.length;j++){
    content += '<img src="' + urls[j] + '" style="display:block;width:100%;margin:0 auto;"/><br/>';
  }
  return { url:urls[0], urls:urls, images:urls, content:content, type:"images",
           title: ctitle, referer: chUrl,
           headers: {"User-Agent":__UA, "Referer":__BASE+"/"} };
}

function danmu(payload){ return null; }
