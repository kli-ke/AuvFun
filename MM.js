/*
 * ============================================================
 *  魔都资源网 (moduzy6.com) 数据源脚本 v2.0
 * ------------------------------------------------------------
 *  【关于前台人机验证】
 *    moduzy6.com 前台全站受 /_guard/html.js?js=slider_html 滑块保护，
 *    该机制要求在浏览器内执行 JS + 完成滑块交互 → Auv 无浏览器引擎，无法通过。
 *    但本站是 macCMS 架构，采集接口 api.php/provide/vod 完全开放：
 *    列表/分类/搜索/详情/播放地址全部可直连获取，与前台 /list6/ 内容同源。
 *    → 所以本源无需过验证，直接走开放接口，等效拿到全部片库。
 *
 *  适配 Auv 契约(参数保持不变):
 *    config()          -> {kind:"video", browseOnly:false}
 *    homeSections()    -> [{title, items:[card]}]  首页板块
 *    categories()      -> [{key, title}]           分类
 *    search(kw, page)  -> [card]
 *    searchFiltered(cat, filtersJson, page) -> [card]
 *    detail(id)        -> {id, name, pic, year?, remarks?, desc?, episodes:[{name, flag, url}]}
 *    related(id)       -> [card]
 *    play(flag)        -> {url, headers}
 *    danmu(payload)    -> null
 *
 *  接口: https://www.mdzyapi.com/api.php/provide/vod/
 *  播放: play.modujx*.com 的 m3u8（master 自动展开为子流绝对 URL）
 *  注意: 接口偶发 503 网关超时，已内置 3 次重试
 * ============================================================
 */

var __API = "https://www.mdzyapi.com/api.php/provide/vod/";
var __REF = "https://www.moduzy6.com/";
var __UA  = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/* 全站分类（macCMS type_id 实测取自 ac=list 返回） */
var __CATS = [
  { key:"38", title:"短剧" },
  { key:"7",  title:"电影" },
  { key:"8",  title:"连续剧" },
  { key:"1",  title:"国产动漫" },
  { key:"2",  title:"日韩动漫" },
  { key:"3",  title:"欧美动漫" },
  { key:"4",  title:"港台动漫" },
  { key:"5",  title:"动漫电影" },
  { key:"42", title:"AI漫剧" },
  { key:"9",  title:"综艺" },
  { key:"10", title:"动作片" },
  { key:"11", title:"喜剧片" },
  { key:"12", title:"爱情片" },
  { key:"13", title:"科幻片" },
  { key:"14", title:"恐怖片" },
  { key:"15", title:"剧情片" },
  { key:"16", title:"战争片" },
  { key:"21", title:"悬疑片" },
  { key:"22", title:"犯罪片" },
  { key:"24", title:"记录片" },
  { key:"26", title:"国产剧" },
  { key:"28", title:"韩国剧" },
  { key:"29", title:"欧美剧" },
  { key:"31", title:"日本剧" },
  { key:"34", title:"大陆综艺" },
  { key:"6", title:"里番动漫" }
];

/* ---------------- 请求工具（3 次重试） ---------------- */
function __extract(r){
  if(!r) return "";
  if(typeof r==="string") return r;
  if(r.body){ if(typeof r.body==="string") return r.body; if(r.body.string){try{return r.body.string();}catch(e){}} }
  if(r.content) return typeof r.content==="function"?r.content():r.content;
  if(r.text) return typeof r.text==="function"?r.text():r.text;
  if(r.data) return typeof r.data==="string"?r.data:JSON.stringify(r.data);
  return "";
}

function __doGet(url, headers, timeout){
  var raw="";
  try{ if(typeof req==="function"){ raw=__extract(req(url, headers)); } }catch(e){}
  if(!raw){ try{ if(typeof request==="function"){ raw=__extract(request(url,{method:"GET",headers:headers,timeout:timeout})); } }catch(e){} }
  if(!raw){ try{ if(typeof HTTP!=="undefined"&&HTTP.get){ raw=__extract(HTTP.get(url,headers)); } }catch(e){} }
  if(!raw){ try{ if(typeof http!=="undefined"&&http.get){ raw=__extract(http.get(url,headers)); } }catch(e){} }
  if(!raw){ try{ if(typeof $http!=="undefined"&&$http.get){ raw=__extract($http.get(url,headers)); } }catch(e){} }
  if(!raw){ try{ if(typeof network!=="undefined"&&network.get){ raw=__extract(network.get(url,headers)); } }catch(e){} }
  if(!raw){ try{ if(typeof fetch==="function"){ var f=fetch(url,{method:"GET",headers:headers,timeout:timeout}); raw=__extract(f); } }catch(e){} }
  return raw||"";
}

function __parse(raw){
  if(!raw) return null;
  var m = raw.match(/\{[\s\S]*\}/);
  if(!m) return null;
  try{ return JSON.parse(m[0]); }catch(e){ return null; }
}

/* 封面优先（首页用）：detail 含封面但体积大(33-130KB)，失败再降级 list */
function __getDetailFirst(detailQs, listQs, retries){
  var headers = { "User-Agent":__UA, "Referer":__REF, "Accept":"application/json" };
  var durl = __API + detailQs;
  for(var i=0;i<(retries||2);i++){
    var d = __parse(__doGet(durl, headers, 8000));
    if(d && d.list && d.list.length) return d;
  }
  var lurl = __API + listQs;
  for(var j=0;j<3;j++){
    var d2 = __parse(__doGet(lurl, headers, 6000));
    if(d2 && d2.list) return d2;
  }
  return { list: [] };
}

/* 轻量优先（搜索/分类用）：list 接口 3-6KB、成功率高（无封面）；失败再降级 detail */
function __getListFirst(listQs, detailQs, retries){
  var headers = { "User-Agent":__UA, "Referer":__REF, "Accept":"application/json" };
  var lurl = __API + listQs;
  for(var i=0;i<(retries||3);i++){
    var d = __parse(__doGet(lurl, headers, 6000));
    if(d && d.list && d.list.length) return d;
  }
  var durl = __API + detailQs;
  for(var j=0;j<2;j++){
    var d2 = __parse(__doGet(durl, headers, 8000));
    if(d2 && d2.list) return d2;
  }
  return { list: [] };
}

function __get(qs, retries){
  var url = __API + qs;
  var headers = { "User-Agent":__UA, "Referer":__REF, "Accept":"application/json" };
  var n = retries || 3;
  for(var i=0;i<n;i++){
    var d = __parse(__doGet(url, headers, 8000));
    if(d && d.list) return d;
  }
  return { list: [] };
}

/* ---------------- 数据整形 ---------------- */
function __clean(s){
  if(!s) return "";
  return String(s).replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&nbsp;/g," ")
         .replace(/\s+/g," ").replace(/^\s+|\s+$/g,"");
}

function __toCard(it){
  if(!it) return null;
  var id = it.vod_id;
  if(id===undefined || id===null) return null;
  var name = __clean(it.vod_name||"");
  return {
    id: String(id),
    name: name,
    title: name,
    pic: it.vod_pic || "",
    cover: it.vod_pic || "",
    remarks: __clean(it.vod_remarks || it.vod_year || "")
  };
}

function __cards(list){
  var out=[];
  for(var i=0;i<(list||[]).length;i++){
    var c=__toCard(list[i]);
    if(c && c.name) out.push(c);   // 以片名为准，封面缺失也保留
  }
  return out;
}

/* ---------------- 契约函数 ---------------- */
function config(){
  return { kind:"video", browseOnly:false, imageDecode:false };
}

function homeSections(){
  var secs=[];
  /* 板块1：短剧分类 detail（33KB、带封面，比全站 detail 的 77-129KB 稳得多） */
  var a1 = __cards(__getDetailFirst("?ac=detail&t=38&pg=1", "?ac=list&t=38&pg=1", 2).list);
  if(a1.length) secs.push({ title:"热门短剧", items:a1.slice(0,18) });
  /* 板块2：全站最近更新走 list 轻量接口（6KB，1-3s；无封面但信息全） */
  var a2 = __cards(__get("?ac=list&pg=1", 3).list);
  if(a2.length) secs.push({ title:"最近更新", items:a2.slice(0,18) });
  return secs;
}

function categories(){
  return __CATS.slice(0);
}

function search(kw, page){
  kw = String(kw||"").replace(/^\s+|\s+$/g,"");
  if(!kw) return [];
  var wd = encodeURIComponent(kw), pg = page||1;
  return __cards(__getListFirst("?ac=list&wd="+wd+"&pg="+pg, "?ac=detail&wd="+wd+"&pg="+pg, 3).list);
}

function searchFiltered(category, filtersJson, page){
  var c = String(category||""), pg = page||1;
  if(c && c!=="all"){
    return __cards(__getListFirst("?ac=list&t="+encodeURIComponent(c)+"&pg="+pg,
                                  "?ac=detail&t="+encodeURIComponent(c)+"&pg="+pg, 3).list);
  }
  return __cards(__getListFirst("?ac=list&pg="+pg, "?ac=detail&pg="+pg, 3).list);
}

function detail(id){
  if(!id) return null;
  var d = __get("?ac=detail&ids="+encodeURIComponent(String(id)));
  var list = d.list || [];
  if(!list.length) return null;
  var it = list[0];
  var eps=[] , pu = String(it.vod_play_url||"");
  if(pu){
    var groups = pu.split("#");
    for(var i=0;i<groups.length;i++){
      var g = String(groups[i]).split("$");
      if(g.length<2) continue;
      var nm  = __clean(g[0]) || ("第"+(i+1)+"集");
      var url = String(g[1]).replace(/^\s+|\s+$/g,"");
      if(url.indexOf("http")!==0) continue;
      eps.push({ name:nm, flag:url, url:url });
    }
  }
  if(!eps.length && pu.indexOf("http")===0) eps.push({ name:"正片", flag:pu, url:pu });
  return {
    id: String(it.vod_id),
    name: __clean(it.vod_name||""),
    pic: it.vod_pic || "",
    year: it.vod_year ? String(it.vod_year) : "",
    remarks: __clean(it.vod_remarks||""),
    desc: __clean(it.vod_content||""),
    area: __clean(it.vod_area||""),
    episodes: eps
  };
}

function related(id){
  return [];
}

/* ---------------- 播放 ---------------- */
function __absUrl(base, rel){
  if(!rel) return "";
  rel = String(rel).replace(/^\s+|\s+$/g,"");
  if(rel.indexOf("http")===0) return rel;
  if(rel.indexOf("//")===0) return "https:"+rel;
  if(rel.indexOf("/")===0){
    var m = String(base).match(/^https?:\/\/[^\/]+/);
    return (m?m[0]:"")+rel;
  }
  var i = String(base).lastIndexOf("/");
  return String(base).slice(0,i+1)+rel;
}

/* master 列表 → 首个子流绝对 URL（Auv 直接播子流更稳） */
function __expandMaster(url){
  if(url.indexOf("http")!==0) return url;
  var m3 = __doGet(url, {"User-Agent":__UA,"Referer":__REF,"Accept":"*/*"}, 10000);
  if(!m3 || m3.indexOf("#EXT-X-STREAM-INF")<0) return url;
  var seg = m3.split("\n");
  for(var i=0;i<seg.length-1;i++){
    var nx = String(seg[i+1]||"").replace(/^\s+|\s+$/g,"");
    if(seg[i].indexOf("#EXT-X-STREAM-INF")>=0 && nx && nx.indexOf("#")!==0){
      return __absUrl(url, nx);
    }
  }
  return url;
}

function play(flag){
  try{
    var f = String(flag||"").replace(/^\s+|\s+$/g,"");
    if(f.indexOf("http")!==0) return null;
    return {
      url: __expandMaster(f),
      headers: { "User-Agent":__UA, "Referer":__REF }
    };
  }catch(e){ return null; }
}

function danmu(payloadJson){ return null; }

/* ---------------- 兼容导出 ---------------- */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { config:config, homeSections:homeSections, categories:categories,
    search:search, searchFiltered:searchFiltered, detail:detail, related:related, play:play, danmu:danmu };
}
