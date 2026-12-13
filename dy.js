var __NAME = "抖音";
var __UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var __LIVE_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var __SALT = "A96D855A08C0A9707F8BEF0D9A527E4E";
var __K_TT = "dy_ttwid", __K_UF = "dy_uifid", __K_UT = "dy_uf_ts", __K_CK = "dy_ck";
var __MEM = { ident:null, items:{}, detail:{}, hot:null };

function __gi(k, d){
  try{ var v = getItem(k, d); if (v !== undefined && v !== null) return v; }catch(e){}
  try{ var w = getItem(k); return (w === undefined || w === null) ? d : w; }catch(e2){}
  return d;
}
function __si(k, v){ try{ setItem(k, v); }catch(e){} }

function __ex(r){
  if (!r) return "";
  if (typeof r === "string") return r;
  if (r.body){ if (typeof r.body === "string") return r.body; if (r.body.string){ try{ return r.body.string(); }catch(e){} } }
  if (r.content) return typeof r.content === "function" ? r.content() : r.content;
  if (r.text) return typeof r.text === "function" ? r.text() : r.text;
  if (r.data) return typeof r.data === "string" ? r.data : JSON.stringify(r.data);
  return "";
}

function __resp(url, h){
  if (typeof http !== "undefined" && http && typeof http.request2 === "function"){
    try{
      var r = http.request2(url, { headers: h, timeout: 15000 });
      if (r) return { body: __ex(r) || __ex(r.body), headers: (r.headers || r.header || {}) };
    }catch(e){}
  }
  if (typeof request === "function"){
    try{
      var r2 = request(url, { method: "GET", headers: h, timeout: 15000, followRedirects: true });
      return { body: __ex(r2), headers: (r2 && (r2.headers || r2.header)) || {} };
    }catch(e2){}
  }
  try{ if (typeof req === "function") return { body: __ex(req(url, h)), headers: {} }; }catch(e3){}
  try{ if (typeof http !== "undefined" && http && http.get) return { body: __ex(http.get(url, h)), headers: {} }; }catch(e4){}
  return { body: "", headers: {} };
}

function __hdrText(hd){
  var txt = "", hk, v, i;
  if (!hd) return "";
  for (hk in hd){
    v = hd[hk];
    if (typeof v === "string") txt += "\n" + hk + ": " + v;
    else if (v && v.length){ for (i = 0; i < v.length; i++) txt += "\n" + hk + ": " + String(v[i]); }
  }
  return txt;
}

function __sbCk(){
  try{
    if (typeof getCookies !== "function") return "";
    var c = null, urls = ["https://www.douyin.com", "https://live.douyin.com", "https://www.douyin.com/"], i;
    for (i = 0; i < urls.length && !c; i++){ try{ c = getCookies(urls[i]); }catch(e){} }
    if (!c){ try{ c = getCookies(); }catch(e){} }
    if (typeof c === "string") return c;
    if (c && typeof c === "object"){ var a = [], k; for (k in c) a.push(k + "=" + c[k]); return a.join("; "); }
  }catch(e){}
  return "";
}

function __ckPairs(c){
  var out = [], ps = String(c || "").split(";"), i, p, eq;
  for (i = 0; i < ps.length; i++){
    p = ps[i].replace(/^\s+|\s+$/g, "");
    if (!p) continue;
    eq = p.indexOf("=");
    if (eq <= 0) continue;
    out.push([p.slice(0, eq).replace(/\s/g, ""), p.slice(eq + 1).replace(/^\s+|\s+$/g, "")]);
  }
  return out;
}

function __mergeCk(){
  var seen = {}, order = [], i, j, pr;
  for (i = 0; i < arguments.length; i++){
    pr = __ckPairs(arguments[i]);
    for (j = 0; j < pr.length; j++){
      if (seen[pr[j][0]] === undefined) order.push(pr[j][0]);
      if (pr[j][1]) seen[pr[j][0]] = pr[j][1];
    }
  }
  var r = [];
  for (i = 0; i < order.length; i++){ if (seen[order[i]]) r.push(order[i] + "=" + seen[order[i]]); }
  return r.join("; ");
}

function __ck(id){
  return __mergeCk(__sbCk(), String(__gi(__K_CK, "") || ""),
    "ttwid=" + id.ttwid + "; UIFID_TEMP=" + id.uifid + ";");
}/* MD5 */
var __MD5 = (function(){
  var S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  var K = [0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501, 0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821, 0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8, 0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a, 0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70, 0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665, 0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1, 0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391];
  function utf8(s){
    var out = [], i, c, c2;
    for (i = 0; i < s.length; i++){
      c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xd800 || c >= 0xe000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else { i++; c2 = 0x10000 + (((c & 0x3ff) << 10) | (s.charCodeAt(i) & 0x3ff));
        out.push(0xf0 | (c2 >> 18), 0x80 | ((c2 >> 12) & 63), 0x80 | ((c2 >> 6) & 63), 0x80 | (c2 & 63)); }
    }
    return out;
  }
  function core(b){
    var n = b.length, bits = n * 8, total = (((n + 8) >> 6) + 1) * 64, i, j;
    var m = new Array(total);
    for (i = 0; i < total; i++) m[i] = 0;
    for (i = 0; i < n; i++) m[i] = b[i];
    m[n] = 0x80;
    var lo = bits >>> 0, hi = Math.floor(bits / 4294967296) >>> 0;
    m[total - 8] = lo & 255; m[total - 7] = (lo >>> 8) & 255;
    m[total - 6] = (lo >>> 16) & 255; m[total - 5] = (lo >>> 24) & 255;
    m[total - 4] = hi & 255; m[total - 3] = (hi >>> 8) & 255;
    m[total - 2] = (hi >>> 16) & 255; m[total - 1] = (hi >>> 24) & 255;
    var a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    for (var off = 0; off < total; off += 64){
      var M = new Array(16);
      for (j = 0; j < 16; j++){
        M[j] = (m[off + j * 4]) | (m[off + j * 4 + 1] << 8) | (m[off + j * 4 + 2] << 16) | (m[off + j * 4 + 3] << 24);
      }
      var A = a0, B = b0, C = c0, D = d0, F, g, t, x;
      for (i = 0; i < 64; i++){
        if (i < 16){ F = (B & C) | (~B & D); g = i; }
        else if (i < 32){ F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48){ F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        t = D; D = C; C = B;
        x = (A + F + K[i] + M[g]) | 0;
        B = (B + (((x << S[i]) | (x >>> (32 - S[i]))) | 0)) | 0;
        A = t;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    var out = [], vs = [a0, b0, c0, d0];
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) out.push((vs[i] >>> (j * 8)) & 255);
    return out;
  }
  function hx(b){
    var s = "", i, h;
    for (i = 0; i < b.length; i++){ h = b[i].toString(16); s += h.length < 2 ? "0" + h : h; }
    return s;
  }
  return { hex: function(str){ return hx(core(utf8(String(str)))); } };
})();var __ABOGUS = (function(){
// All the content in this article is only for learning and communication use, not for any other purpose, strictly prohibited for commercial use and illegal use, otherwise all the consequences are irrelevant to the author!
function rc4_encrypt(plaintext, key) {
    var s = [];
    for (var i = 0; i < 256; i++) {
        s[i] = i;
    }
    var j = 0;
    for (var i = 0; i < 256; i++) {
        j = (j + s[i] + key.charCodeAt(i % key.length)) % 256;
        var temp = s[i];
        s[i] = s[j];
        s[j] = temp;
    }

    var i = 0;
    var j = 0;
    var cipher = [];
    for (var k = 0; k < plaintext.length; k++) {
        i = (i + 1) % 256;
        j = (j + s[i]) % 256;
        var temp = s[i];
        s[i] = s[j];
        s[j] = temp;
        var t = (s[i] + s[j]) % 256;
        cipher.push(String.fromCharCode(s[t] ^ plaintext.charCodeAt(k)));
    }
    return cipher.join('');
}

function le(e, r) {
    return (e << (r %= 32) | e >>> 32 - r) >>> 0
}

function de(e) {
    return 0 <= e && e < 16 ? 2043430169 : 16 <= e && e < 64 ? 2055708042 : void console['error']("invalid j for constant Tj")
}

function pe(e, r, t, n) {
    return 0 <= e && e < 16 ? (r ^ t ^ n) >>> 0 : 16 <= e && e < 64 ? (r & t | r & n | t & n) >>> 0 : (console['error']('invalid j for bool function FF'),
        0)
}

function he(e, r, t, n) {
    return 0 <= e && e < 16 ? (r ^ t ^ n) >>> 0 : 16 <= e && e < 64 ? (r & t | ~r & n) >>> 0 : (console['error']('invalid j for bool function GG'),
        0)
}

function reset() {
    this.reg[0] = 1937774191,
        this.reg[1] = 1226093241,
        this.reg[2] = 388252375,
        this.reg[3] = 3666478592,
        this.reg[4] = 2842636476,
        this.reg[5] = 372324522,
        this.reg[6] = 3817729613,
        this.reg[7] = 2969243214,
        this["chunk"] = [],
        this["size"] = 0
}

function write(e) {
    var a = "string" == typeof e ? function (e) {
        n = encodeURIComponent(e)['replace'](/%([0-9A-F]{2})/g, (function (e, r) {
                return String['fromCharCode']("0x" + r)
            }
        ))
            , a = new Array(n['length']);
        return Array['prototype']['forEach']['call'](n, (function (e, r) {
                a[r] = e.charCodeAt(0)
            }
        )),
            a
    }(e) : e;
    this.size += a.length;
    var f = 64 - this['chunk']['length'];
    if (a['length'] < f)
        this['chunk'] = this['chunk'].concat(a);
    else
        for (this['chunk'] = this['chunk'].concat(a.slice(0, f)); this['chunk'].length >= 64;)
            this['_compress'](this['chunk']),
                f < a['length'] ? this['chunk'] = a['slice'](f, Math['min'](f + 64, a['length'])) : this['chunk'] = [],
                f += 64
}

function sum(e, t) {
    e && (this['reset'](),
        this['write'](e)),
        this['_fill']();
    for (var f = 0; f < this.chunk['length']; f += 64)
        this._compress(this['chunk']['slice'](f, f + 64));
    var i = null;
    if (t == 'hex') {
        i = "";
        for (f = 0; f < 8; f++)
            i += se(this['reg'][f]['toString'](16), 8, "0")
    } else
        for (i = new Array(32),
                 f = 0; f < 8; f++) {
            var c = this.reg[f];
            i[4 * f + 3] = (255 & c) >>> 0,
                c >>>= 8,
                i[4 * f + 2] = (255 & c) >>> 0,
                c >>>= 8,
                i[4 * f + 1] = (255 & c) >>> 0,
                c >>>= 8,
                i[4 * f] = (255 & c) >>> 0
        }
    return this['reset'](),
        i
}

function _compress(t) {
    if (t < 64)
        console.error("compress error: not enough data");
    else {
        for (var f = function (e) {
            for (var r = new Array(132), t = 0; t < 16; t++)
                r[t] = e[4 * t] << 24,
                    r[t] |= e[4 * t + 1] << 16,
                    r[t] |= e[4 * t + 2] << 8,
                    r[t] |= e[4 * t + 3],
                    r[t] >>>= 0;
            for (var n = 16; n < 68; n++) {
                var a = r[n - 16] ^ r[n - 9] ^ le(r[n - 3], 15);
                a = a ^ le(a, 15) ^ le(a, 23),
                    r[n] = (a ^ le(r[n - 13], 7) ^ r[n - 6]) >>> 0
            }
            for (n = 0; n < 64; n++)
                r[n + 68] = (r[n] ^ r[n + 4]) >>> 0;
            return r
        }(t), i = this['reg'].slice(0), c = 0; c < 64; c++) {
            var o = le(i[0], 12) + i[4] + le(de(c), c)
                , s = ((o = le(o = (4294967295 & o) >>> 0, 7)) ^ le(i[0], 12)) >>> 0
                , u = pe(c, i[0], i[1], i[2]);
            u = (4294967295 & (u = u + i[3] + s + f[c + 68])) >>> 0;
            var b = he(c, i[4], i[5], i[6]);
            b = (4294967295 & (b = b + i[7] + o + f[c])) >>> 0,
                i[3] = i[2],
                i[2] = le(i[1], 9),
                i[1] = i[0],
                i[0] = u,
                i[7] = i[6],
                i[6] = le(i[5], 19),
                i[5] = i[4],
                i[4] = (b ^ le(b, 9) ^ le(b, 17)) >>> 0
        }
        for (var l = 0; l < 8; l++)
            this['reg'][l] = (this['reg'][l] ^ i[l]) >>> 0
    }
}

function _fill() {
    var a = 8 * this['size']
        , f = this['chunk']['push'](128) % 64;
    for (64 - f < 8 && (f -= 64); f < 56; f++)
        this.chunk['push'](0);
    for (var i = 0; i < 4; i++) {
        var c = Math['floor'](a / 4294967296);
        this['chunk'].push(c >>> 8 * (3 - i) & 255)
    }
    for (i = 0; i < 4; i++)
        this['chunk']['push'](a >>> 8 * (3 - i) & 255)

}

function SM3() {
    this.reg = [];
    this.chunk = [];
    this.size = 0;
    this.reset()
}
SM3.prototype.reset = reset;
SM3.prototype.write = write;
SM3.prototype.sum = sum;
SM3.prototype._compress = _compress;
SM3.prototype._fill = _fill;

function result_encrypt(long_str, num = null) {
    let s_obj = {
        "s0": "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",
        "s1": "Dkdpgh4ZKsQB80/Mfvw36XI1R25+WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=",
        "s2": "Dkdpgh4ZKsQB80/Mfvw36XI1R25-WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=",
        "s3": "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe",
        "s4": "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe"
    }
    let constant = {
        "0": 16515072,
        "1": 258048,
        "2": 4032,
        "str": s_obj[num],
    }

    let result = "";
    let lound = 0;
    let long_int = get_long_int(lound, long_str);
    for (let i = 0; i < long_str.length / 3 * 4; i++) {
        if (Math.floor(i / 4) !== lound) {
            lound += 1;
            long_int = get_long_int(lound, long_str);
        }
        let key = i % 4;
        switch (key) {
            case 0:
                temp_int = (long_int & constant["0"]) >> 18;
                result += constant["str"].charAt(temp_int);
                break;
            case 1:
                temp_int = (long_int & constant["1"]) >> 12;
                result += constant["str"].charAt(temp_int);
                break;
            case 2:
                temp_int = (long_int & constant["2"]) >> 6;
                result += constant["str"].charAt(temp_int);
                break;
            case 3:
                temp_int = long_int & 63;
                result += constant["str"].charAt(temp_int);
                break;
            default:
                break;
        }
    }
    return result;
}

function get_long_int(round, long_str) {
    round = round * 3;
    return (long_str.charCodeAt(round) << 16) | (long_str.charCodeAt(round + 1) << 8) | (long_str.charCodeAt(round + 2));
}

function gener_random(random, option) {
    return [
        (random & 255 & 170) | option[0] & 85, // 163
        (random & 255 & 85) | option[0] & 170, //87
        (random >> 8 & 255 & 170) | option[1] & 85, //37
        (random >> 8 & 255 & 85) | option[1] & 170, //41
    ]
}

//////////////////////////////////////////////
function generate_rc4_bb_str(url_search_params, user_agent, window_env_str, suffix = "cus", Arguments = [0, 1, 14]) {
    let sm3 = new SM3()
    let start_time = Date.now()
    /**
     * 进行3次加密处理
     * 1: url_search_params两次sm3之的结果
     * 2: 对后缀两次sm3之的结果
     * 3: 对ua处理之后的结果
     */
        // url_search_params两次sm3之的结果
    let url_search_params_list = sm3.sum(sm3.sum(url_search_params + suffix))
    // 对后缀两次sm3之的结果
    let cus = sm3.sum(sm3.sum(suffix))
    // 对ua处理之后的结果
    let ua = sm3.sum(result_encrypt(rc4_encrypt(user_agent, String.fromCharCode.apply(null, [0.00390625, 1, 14])), "s3"))
    //
    let end_time = Date.now()
    // b
    let b = {
        8: 3, // 固定
        10: end_time, //3次加密结束时间
        15: {
            "aid": 6383,
            "pageId": 6241,
            "boe": false,
            "ddrt": 7,
            "paths": {
                "include": [
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ],
                "exclude": []
            },
            "track": {
                "mode": 0,
                "delay": 300,
                "paths": []
            },
            "dump": true,
            "rpU": ""
        },
        16: start_time, //3次加密开始时间
        18: 44, //固定
        19: [1, 0, 1, 5],
    }

    //3次加密开始时间
    b[20] = (b[16] >> 24) & 255
    b[21] = (b[16] >> 16) & 255
    b[22] = (b[16] >> 8) & 255
    b[23] = b[16] & 255
    b[24] = (b[16] / 256 / 256 / 256 / 256) >> 0
    b[25] = (b[16] / 256 / 256 / 256 / 256 / 256) >> 0

    // 参数Arguments [0, 1, 14, ...]
    // let Arguments = [0, 1, 14]
    b[26] = (Arguments[0] >> 24) & 255
    b[27] = (Arguments[0] >> 16) & 255
    b[28] = (Arguments[0] >> 8) & 255
    b[29] = Arguments[0] & 255

    b[30] = (Arguments[1] / 256) & 255
    b[31] = (Arguments[1] % 256) & 255
    b[32] = (Arguments[1] >> 24) & 255
    b[33] = (Arguments[1] >> 16) & 255

    b[34] = (Arguments[2] >> 24) & 255
    b[35] = (Arguments[2] >> 16) & 255
    b[36] = (Arguments[2] >> 8) & 255
    b[37] = Arguments[2] & 255

    // (url_search_params + "cus") 两次sm3之的结果
    /**let url_search_params_list = [
     91, 186,  35,  86, 143, 253,   6,  76,
     34,  21, 167, 148,   7,  42, 192, 219,
     188,  20, 182,  85, 213,  74, 213, 147,
     37, 155,  93, 139,  85, 118, 228, 213
     ]*/
    b[38] = url_search_params_list[21]
    b[39] = url_search_params_list[22]

    // ("cus") 对后缀两次sm3之的结果
    /**
     * let cus = [
     136, 101, 114, 147,  58,  77, 207, 201,
     215, 162, 154,  93, 248,  13, 142, 160,
     105,  73, 215, 241,  83,  58,  51,  43,
     255,  38, 168, 141, 216, 194,  35, 236
     ]*/
    b[40] = cus[21]
    b[41] = cus[22]

    // 对ua处理之后的结果
    /**
     * let ua = [
     129, 190,  70, 186,  86, 196, 199,  53,
     99,  38,  29, 209, 243,  17, 157,  69,
     147, 104,  53,  23, 114, 126,  66, 228,
     135,  30, 168, 185, 109, 156, 251,  88
     ]*/
    b[42] = ua[23]
    b[43] = ua[24]

    //3次加密结束时间
    b[44] = (b[10] >> 24) & 255
    b[45] = (b[10] >> 16) & 255
    b[46] = (b[10] >> 8) & 255
    b[47] = b[10] & 255
    b[48] = b[8]
    b[49] = (b[10] / 256 / 256 / 256 / 256) >> 0
    b[50] = (b[10] / 256 / 256 / 256 / 256 / 256) >> 0


    // object配置项
    b[51] = b[15]['pageId']
    b[52] = (b[15]['pageId'] >> 24) & 255
    b[53] = (b[15]['pageId'] >> 16) & 255
    b[54] = (b[15]['pageId'] >> 8) & 255
    b[55] = b[15]['pageId'] & 255

    b[56] = b[15]['aid']
    b[57] = b[15]['aid'] & 255
    b[58] = (b[15]['aid'] >> 8) & 255
    b[59] = (b[15]['aid'] >> 16) & 255
    b[60] = (b[15]['aid'] >> 24) & 255

    // 中间进行了环境检测
    // 代码索引:  2496 索引值:  17 （索引64关键条件）
    // '1536|747|1536|834|0|30|0|0|1536|834|1536|864|1525|747|24|24|Win32'.charCodeAt()得到65位数组
    /**
     * let window_env_list = [49, 53, 51, 54, 124, 55, 52, 55, 124, 49, 53, 51, 54, 124, 56, 51, 52, 124, 48, 124, 51,
     * 48, 124, 48, 124, 48, 124, 49, 53, 51, 54, 124, 56, 51, 52, 124, 49, 53, 51, 54, 124, 56,
     * 54, 52, 124, 49, 53, 50, 53, 124, 55, 52, 55, 124, 50, 52, 124, 50, 52, 124, 87, 105, 110,
     * 51, 50]
     */
    let window_env_list = [];
    for (let index = 0; index < window_env_str.length; index++) {
        window_env_list.push(window_env_str.charCodeAt(index))
    }
    b[64] = window_env_list.length
    b[65] = b[64] & 255
    b[66] = (b[64] >> 8) & 255

    b[69] = [].length
    b[70] = b[69] & 255
    b[71] = (b[69] >> 8) & 255

    b[72] = b[18] ^ b[20] ^ b[26] ^ b[30] ^ b[38] ^ b[40] ^ b[42] ^ b[21] ^ b[27] ^ b[31] ^ b[35] ^ b[39] ^ b[41] ^ b[43] ^ b[22] ^
        b[28] ^ b[32] ^ b[36] ^ b[23] ^ b[29] ^ b[33] ^ b[37] ^ b[44] ^ b[45] ^ b[46] ^ b[47] ^ b[48] ^ b[49] ^ b[50] ^ b[24] ^
        b[25] ^ b[52] ^ b[53] ^ b[54] ^ b[55] ^ b[57] ^ b[58] ^ b[59] ^ b[60] ^ b[65] ^ b[66] ^ b[70] ^ b[71]
    let bb = [
        b[18], b[20], b[52], b[26], b[30], b[34], b[58], b[38], b[40], b[53], b[42], b[21], b[27], b[54], b[55], b[31],
        b[35], b[57], b[39], b[41], b[43], b[22], b[28], b[32], b[60], b[36], b[23], b[29], b[33], b[37], b[44], b[45],
        b[59], b[46], b[47], b[48], b[49], b[50], b[24], b[25], b[65], b[66], b[70], b[71]
    ]
    bb = bb.concat(window_env_list).concat(b[72])
    return rc4_encrypt(String.fromCharCode.apply(null, bb), String.fromCharCode.apply(null, [121]));
}

function generate_random_str() {
    let random_str_list = []
    random_str_list = random_str_list.concat(gener_random(Math.random() * 10000, [3, 45]))
    random_str_list = random_str_list.concat(gener_random(Math.random() * 10000, [1, 0]))
    random_str_list = random_str_list.concat(gener_random(Math.random() * 10000, [1, 5]))
    return String.fromCharCode.apply(null, random_str_list)
}

function generate_a_bogus(url_search_params, user_agent) {
    /**
     * url_search_params："device_platform=webapp&aid=6383&channel=channel_pc_web&update_version_code=170400&pc_client_type=1&version_code=170400&version_name=17.4.0&cookie_enabled=true&screen_width=1536&screen_height=864&browser_language=zh-CN&browser_platform=Win32&browser_name=Chrome&browser_version=123.0.0.0&browser_online=true&engine_name=Blink&engine_version=123.0.0.0&os_name=Windows&os_version=10&cpu_core_num=16&device_memory=8&platform=PC&downlink=10&effective_type=4g&round_trip_time=50&webid=7362810250930783783&msToken=VkDUvz1y24CppXSl80iFPr6ez-3FiizcwD7fI1OqBt6IICq9RWG7nCvxKb8IVi55mFd-wnqoNkXGnxHrikQb4PuKob5Q-YhDp5Um215JzlBszkUyiEvR"
     * user_agent："Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36"
     */
    let result_str = generate_random_str() + generate_rc4_bb_str(
        url_search_params,
        user_agent,
        "1536|747|1536|834|0|30|0|0|1536|834|1536|864|1525|747|24|24|Win32"
    );
    return result_encrypt(result_str, "s4") + "=";
}

return { gen: generate_a_bogus };
})();
function __enc(s){
  var out = encodeURIComponent(String(s)), i = 0, r = "";
  for (i = 0; i < out.length; i++){
    var ch = out.charAt(i);
    if (ch === "!") r += "%21";
    else if (ch === "'") r += "%27";
    else if (ch === "(") r += "%28";
    else if (ch === ")") r += "%29";
    else if (ch === "~") r += "%7E";
    else r += ch;
  }
  return r;
}
function __encPairs(p){
  var o = [], i;
  for (i = 0; i < p.length; i++) o.push(__enc(p[i][0]) + "=" + __enc(p[i][1]));
  return o.join("&");
}
function __ms(){
  var t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", s = "", i;
  for (i = 0; i < 184; i++) s += t.charAt(Math.floor(Math.random() * t.length));
  return s;
}

function __ident(){
  var now = Math.floor(Date.now() / 1000);
  var t = parseInt(String(__gi(__K_UT, "0") || 0), 10);
  if (isNaN(t)) t = 0;
  var tt = String(__gi(__K_TT, "") || ""), uf = String(__gi(__K_UF, "") || "");
  if (__MEM.ident && now - t < 1800) return __MEM.ident;
  if (tt && uf && now - t < 1800){ __MEM.ident = { ttwid: tt, uifid: uf }; return __MEM.ident; }
  var f = __fetchIdent();
  if (f){
    __MEM.ident = f; __si(__K_TT, f.ttwid); __si(__K_UF, f.uifid); __si(__K_UT, String(now));
    return f;
  }
  if (tt && uf){ __MEM.ident = { ttwid: tt, uifid: uf }; return __MEM.ident; }
  return null;
}

function __fetchIdent(){
  var i, j, urls = ["https://live.douyin.com/", "https://www.douyin.com/"];
  for (j = 0; j < urls.length; j++){
    for (i = 0; i < 3; i++){
      var res = __resp(urls[j], {
        "User-Agent": __LIVE_UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9"
      });
      var sc = (res.headers ? __hdrText(res.headers) : "") + "\n" + __sbCk() + "\n" + String(res.body || "").slice(0, 3000);
      var tt = /ttwid=([^;,\s"']+)/.exec(sc);
      var uf = /UIFID_TEMP=([^;,\s"']+)/.exec(sc);
      if (tt && uf && tt[1].length > 10 && uf[1].length > 20) return { ttwid: tt[1], uifid: uf[1] };
    }
  }
  var auto = __sbCk();
  var t2 = /ttwid=([^;,\s"']+)/.exec(auto), u2 = /UIFID_TEMP=([^;,\s"']+)/.exec(auto);
  if (t2 && u2) return { ttwid: t2[1], uifid: u2[1] };
  return null;
}

function __base(uf){
  return [
    ["device_platform", "webapp"], ["aid", "6383"], ["channel", "channel_pc_web"],
    ["pc_client_type", "1"], ["publish_video_strategy_type", "2"], ["pc_libra_divert", "Windows"],
    ["version_code", "190500"], ["version_name", "19.5.0"], ["cookie_enabled", "true"],
    ["screen_width", "1920"], ["screen_height", "1080"], ["browser_language", "zh-CN"],
    ["browser_platform", "Win32"], ["browser_name", "Chrome"], ["browser_version", "131.0.0.0"],
    ["browser_online", "true"], ["engine_name", "Blink"], ["engine_version", "131.0.0.0"],
    ["os_name", "Windows"], ["os_version", "10"], ["cpu_core_num", "8"], ["device_memory", "8"],
    ["platform", "PC"], ["downlink", "10"], ["effective_type", "4g"], ["round_trip_time", "100"],
    ["msToken", __ms()], ["uifid", uf]
  ];
}

function __signed(path, pairs, ref){
  var id = __ident();
  if (!id) return null;
  var all = pairs.concat(__base(id.uifid));
  var qs = __encPairs(all);
  var ab = "";
  try{ ab = __ABOGUS.gen(qs, __UA); }catch(e){ return null; }
  var ts = String(Math.floor(Date.now() / 1000));
  var covered = qs + "&a_bogus=" + __enc(ab) + "&timestamp=" + ts;
  var sig = __MD5.hex(id.uifid + "_" + ts + "_" + __SALT + "_" + covered);
  return {
    url: "https://www.douyin.com" + path + "?" + covered + "&x-secsdk-web-signature=" + sig,
    headers: {
      "User-Agent": __UA,
      "Referer": ref || "https://www.douyin.com/",
      "Accept": "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9",
      "uifid": id.uifid,
      "x-secsdk-web-signature": sig,
      "x-secsdk-web-expire": ts,
      "Cookie": __ck(id)
    }
  };
}

function __get(path, pairs, ref){
  var i;
  for (i = 0; i < 3; i++){
    var sg = __signed(path, pairs, ref);
    if (!sg) break;
    var res = __resp(sg.url, sg.headers);
    var body = String(res.body || "");
    if (body && body.indexOf("ArgusSecurityPlugin") < 0) return body;
    __MEM.ident = null;
    __si(__K_UT, "0");
  }
  return "";
}

function __num(n){
  n = Number(n) || 0;
  if (n >= 100000000) return (n / 100000000).toFixed(1) + "亿";
  if (n >= 10000) return (n / 10000).toFixed(1) + "万";
  return String(n);
}
function __dur(ms){
  var s = Math.round((Number(ms) || 0) / 1000), m = Math.floor(s / 60);
  s = s % 60;
  return m + ":" + (s < 10 ? "0" + s : s);
}
function __cover(a){
  var v = a.video || {}, c = "";
  try{ c = v.cover.url_list[0]; }catch(e){}
  if (!c){ try{ c = v.origin_cover.url_list[0]; }catch(e2){} }
  if (!c){ try{ c = v.dynamic_cover.url_list[0]; }catch(e3){} }
  return String(c || "");
}
function __cards(list){
  var out = [], i, a;
  if (!list || !list.length) return out;
  for (i = 0; i < list.length; i++){
    a = list[i];
    if (!a || !a.aweme_id) continue;
    var rem = [], st = a.statistics || {};
    if (a.author && a.author.nickname) rem.push("@" + a.author.nickname);
    if (st.digg_count !== undefined) rem.push("赞" + __num(st.digg_count));
    if (a.video && a.video.duration) rem.push(__dur(a.video.duration));
    out.push({
      id: "d" + a.aweme_id,
      name: String(a.desc || "抖音视频").replace(/\s+/g, " ").slice(0, 80),
      pic: __cover(a),
      url: "https://www.douyin.com/video/" + a.aweme_id,
      remarks: rem.join(" · ")
    });
  }
  return out;
}
function __j(s){
  try{ return JSON.parse(s); }catch(e){ return null; }
}

function __awemeId(v){
  v = String(v || "").trim();
  var m = /^d?(\d{15,25})$/.exec(v);
  if (m) return m[1];
  m = /\/video\/(\d{15,25})/.exec(v);
  if (m) return m[1];
  m = /modal_id=(\d{15,25})/.exec(v);
  if (m) return m[1];
  m = /\/note\/(\d{15,25})/.exec(v);
  if (m) return m[1];
  m = /aweme_id=(\d{15,25})/.exec(v);
  if (m) return m[1];
  m = /(\d{19})/.exec(v);
  if (m) return m[1];
  return "";
}

function __short(v){
  var m = /https?:\/\/v\.douyin\.com\/[A-Za-z0-9]+\/?/.exec(v) || /https?:\/\/[a-z0-9.]*douyin\.com\/[^\s]+/.exec(v);
  if (!m) return "";
  var res = __resp(m[0], {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
    "Accept": "text/html,application/xhtml+xml"
  });
  var loc = "", hd = res.headers || {}, k;
  for (k in hd){
    if (String(k).toLowerCase() === "location") loc += " " + (typeof hd[k] === "string" ? hd[k] : hd[k].join(" "));
  }
  var id = __awemeId(loc);
  if (id) return id;
  id = __awemeId(String(res.body || "").slice(0, 6000));
  return id || "";
}

function __sortArr(arr, order){
  arr.sort(function(x, y){
    var sx = x.statistics || {}, sy = y.statistics || {};
    var dx = Number(sx.digg_count) || 0, dy = Number(sy.digg_count) || 0;
    var tx = Number(x.create_time) || 0, ty = Number(y.create_time) || 0;
    if (order === "new"){
      if (ty !== tx) return ty - tx;
      return dy - dx;
    }
    if (dy !== dx) return dy - dx;
    return ty - tx;
  });
  return arr;
}

function __feed(page, order){
  page = page || 1;
  order = order || "hot";
  var key = "f" + page + order;
  if (__MEM.items[key]) return __MEM.items[key];
  var out = [], seen = {}, i, j, a;
  for (i = 0; i < 2; i++){
    var body = __get("/aweme/v1/web/tab/feed/", [
      ["count", "18"], ["refresh_index", String(page + i)], ["video_type", "0"]
    ]);
    var r = __j(body);
    if (!r || !r.aweme_list) continue;
    for (j = 0; j < r.aweme_list.length; j++){
      a = r.aweme_list[j];
      if (!a || !a.aweme_id || seen[a.aweme_id]) continue;
      seen[a.aweme_id] = 1;
      out.push(a);
    }
  }
  __sortArr(out, order);
  var cs = __cards(out);
  if (cs.length) __MEM.items[key] = cs;
  return cs;
}

function __userPosts(sec, page){
  page = page || 1;
  var body = __get("/aweme/v1/web/aweme/post/", [
    ["sec_user_id", sec], ["max_cursor", "0"], ["count", "18"],
    ["locate_query", "false"], ["show_live_replay_strategy", "1"], ["need_time_list", "1"]
  ], "https://www.douyin.com/user/" + sec);
  var j = __j(body);
  if (!j || !j.aweme_list) return [];
  return __cards(j.aweme_list);
}

function __detailJson(aw){
  if (__MEM.detail[aw]) return __MEM.detail[aw];
  var body = __get("/aweme/v1/web/aweme/detail/", [["aweme_id", aw]],
    "https://www.douyin.com/video/" + aw);
  var j = __j(body);
  var d = j && j.aweme_detail ? j.aweme_detail : null;
  if (d) __MEM.detail[aw] = d;
  return d;
}

function __kw(v){
  var body = __get("/aweme/v1/web/general/search/single/", [
    ["keyword", v], ["search_source", "normal_search"], ["query_correction", "0"],
    ["search_channel", "aweme_general"], ["sort_type", "0"], ["publish_time", "0"],
    ["filter_duration", "0"], ["search_id", ""], ["offset", "0"], ["count", "20"]
  ], "https://www.douyin.com/search/" + __enc(v));
  var j = __j(body);
  if (!j || j.status_code !== 0) return { list: [], msg: j ? String(j.status_msg || "") : "" };
  var out = [], d = j.data || [], i, a;
  for (i = 0; i < d.length; i++){
    a = d[i] && d[i].aweme_info;
    if (a && a.aweme_id) out.push(a);
  }
  return { list: __cards(out), msg: "" };
}

function __hotWords(n){
  if (__MEM.hot && __MEM.hot.length) return __MEM.hot.slice(0, n);
  var body = __get("/aweme/v1/web/hot/search/list/", [["detail_list", "1"], ["source", "6"]], "https://www.douyin.com/hot");
  var j = __j(body);
  var w = j && j.data && j.data.word_list;
  if (!w || !w.length) return [];
  var out = [], i;
  for (i = 0; i < w.length; i++){ if (w[i] && w[i].sentence_id) out.push({ sentence_id: String(w[i].sentence_id), word: String(w[i].word || "") }); }
  __MEM.hot = out;
  return out.slice(0, n);
}

function __hotVideos(n){
  var key = "hot" + n;
  if (__MEM.items[key]) return __MEM.items[key];
  var words = __hotWords(n), out = [], seen = {}, i, k;
  for (i = 0; i < words.length; i++){
    var body = __get("/aweme/v1/web/hot/search/video/list/", [
      ["sentence_id", words[i].sentence_id], ["hotword", words[i].word], ["offset", "0"], ["count", "10"]
    ], "https://www.douyin.com/hot/" + words[i].sentence_id);
    var j = __j(body);
    if (!j || !j.aweme_list) continue;
    var cs = __cards(j.aweme_list);
    for (k = 0; k < cs.length; k++){
      if (seen[cs[k].id]) continue;
      seen[cs[k].id] = 1;
      cs[k].remarks = (cs[k].remarks ? cs[k].remarks + " · " : "") + "热·" + words[i].word;
      out.push(cs[k]);
    }
  }
  __sortArr(out, "hot");
  if (out.length) __MEM.items[key] = out;
  return out;
}

function config(){ return { kind: "video", browseOnly: false, title: __NAME }; }

function categories(){
  return [
    { key: "feed_hot", title: "推荐·最热" },
    { key: "feed_new", title: "推荐·最新" },
    { key: "hot", title: "热点" }
  ];
}

function homeSections(){
  var secs = [], c = [], i, seen = {};
  try{ c = __feed(1, "hot"); }catch(e){}
  for (i = 0; i < c.length; i++) seen[c[i].id] = 1;
  if (c.length) secs.push({ title: "推荐·最热", items: c });
  var hv = [];
  try{ hv = __hotVideos(3); }catch(e2){}
  var h2 = [];
  for (i = 0; i < hv.length; i++){ if (!seen[hv[i].id]){ seen[hv[i].id] = 1; h2.push(hv[i]); } }
  if (h2.length) secs.push({ title: "热点视频", items: h2 });
  return secs;
}

function search(kw, page){
  kw = String(kw || "").replace(/^\s+|\s+$/g, "");
  page = page || 1;
  if (!kw) return __feed(page, "hot");
  var um = /(?:user|share\/user)\/([A-Za-z0-9_\-]{20,})/.exec(kw);
  if (um) return __userPosts(um[1], page);
  var id = __awemeId(kw);
  if (!id && /douyin\.com/.test(kw)) id = __short(kw);
  if (id){
    var d = __detailJson(id);
    if (d){ var one = __cards([d]); if (one.length) return one; }
    return [{ id: "d" + id, name: "抖音视频 " + id, pic: "", url: "https://www.douyin.com/video/" + id, remarks: "解析"}];
  }
  var r = __kw(kw);
  if (r.list.length) return r.list;
  var fb = __feed(page, "hot"), i;
  try{ fb = fb.concat(__hotVideos(2)); }catch(e){}
  for (i = 0; i < fb.length; i++) fb[i].remarks = (fb[i].remarks ? fb[i].remarks + " · " : "") + "搜索需登录";
  return fb;
}

function searchFiltered(category, filters, page){
  category = String(category || "").replace(/^\s+|\s+$/g, "");
  page = page || 1;
  if (!category || category === "feed" || category === "feed_hot" || category === "推荐" || category === "推荐·最热") return __feed(page, "hot");
  if (category === "feed_new" || category === "推荐·最新" || category === "最新") return __feed(page, "new");
  if (category === "hot" || category === "热点" || category === "热榜") return __hotVideos(4);
  if (category.length > 20) return __userPosts(category, page);
  return search(category, page);
}

function detail(id){
  var aw = __awemeId(id);
  if (!aw) return null;
  var d = __detailJson(aw);
  if (!d) return null;
  var st = d.statistics || {}, rem = [], i;
  if (d.author && d.author.nickname) rem.push("@" + d.author.nickname);
  if (st.digg_count !== undefined) rem.push("赞" + __num(st.digg_count));
  if (st.comment_count !== undefined) rem.push("评" + __num(st.comment_count));
  if (d.create_time) rem.push(new Date((Number(d.create_time) || 0) * 1000).toISOString().slice(0, 10));
  return {
    id: "d" + aw,
    name: String(d.desc || "抖音视频").slice(0, 100),
    pic: __cover(d),
    year: d.create_time ? String(new Date(d.create_time * 1000).getUTCFullYear()) : "",
    remarks: rem.join(" · "),
    desc: String(d.desc || ""),
    episodes: [{ name: "播放", flag: "d" + aw, url: "https://www.douyin.com/video/" + aw }]
  };
}

function related(id){
  var aw = __awemeId(id);
  if (!aw) return [];
  var body = __get("/aweme/v1/web/aweme/related/", [
    ["aweme_id", aw], ["count", "18"], ["filterGids", ""], ["refer_id", ""]
  ], "https://www.douyin.com/video/" + aw);
  var j = __j(body);
  if (!j || !j.aweme_list) return [];
  return __cards(j.aweme_list);
}

function play(flag){
  var aw = __awemeId(flag);
  if (!aw) return null;
  var d = __detailJson(aw);
  if (!d) return null;
  var v = d.video || {}, urls = [], i, j;
  try{ urls = v.play_addr.url_list || []; }catch(e){}
  if (!urls.length){
    try{
      var br = v.bit_rate || [];
      for (i = 0; i < br.length; i++){
        var l = (br[i].play_addr && br[i].play_addr.url_list) || [];
        for (j = 0; j < l.length; j++) urls.push(l[j]);
      }
    }catch(e2){}
  }
  var url = "";
  for (i = 0; i < urls.length; i++){
    if (/^https?:/.test(urls[i])) { url = urls[i]; break; }
  }
  if (!url) return null;
  return {
    url: url,
    type: "auto",
    referer: "https://www.douyin.com/",
    headers: { "User-Agent": __UA, "Referer": "https://www.douyin.com/" }
  };
}

function danmu(payload){ return null; }

if (typeof module !== "undefined" && module.exports) {
  module.exports = { config: config, homeSections: homeSections, categories: categories, search: search, searchFiltered: searchFiltered, detail: detail, related: related, play: play, danmu: danmu };
}