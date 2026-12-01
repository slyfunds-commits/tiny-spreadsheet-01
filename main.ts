import{readdirSync,readFileSync,writeFileSync,mkdirSync}from'node:fs';
const err=c=>({e:c}),isE=v=>v?.e,
EP=Date.UTC(1899,11,30),
NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
fin=x=>isFinite(x)?x:err('#NUM!'),
toN=v=>{if(typeof v==='number'||typeof v==='boolean')return+v;if(v===null)return 0;if(isE(v))return v;const m=NT.exec(v);return m?(m[2]?+m[1]/100:+m[1]):err('#VALUE!')},
toT=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15),
toB=v=>{if(typeof v==='boolean')return v;if(isE(v))return v;if(v===null)return false;if(typeof v==='number')return v!==0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??err('#VALUE!')},
key=v=>typeof v==='number'?[0,v]:typeof v==='string'?[1,v.toLowerCase()]:[2,v?1:0],
z=v=>typeof v==='number'?[0,0]:typeof v==='string'?[1,'']:[2,0],
ord=(a,b)=>{const x=a===null?z(b):key(a),y=b===null?z(a):key(b);return x[0]-y[0]||(x[1]<y[1]?-1:x[1]>y[1]?1:0)},
look=(v,l,t)=>{let f=-1;const r=key(v);for(let k=0;k<l.length;k++){const x=l[k];if(x===null||v===null||isE(x)||key(x)[0]!==r[0])continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(o*t<=0)f=k;else break}return f};
let M;
const val=(c,r)=>{const x=M[r*32+c];if(!x)return null;if(!x.f)return x.v;if(x.x)return err('#CIRC!');if(x.v===undefined)x.v=ev(x.a)??0;return x.v},
rectOf=n=>n[0]==='r'?[n[1],n[2],n[1],n[2]]:n[0]==='g'?[n[1],n[2],n[3],n[4]]:0,
cellsOf=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(val(c,r));return o},
nums=a=>{const o=[];for(const t of a){const q=rectOf(t);for(const v of q?cellsOf(q):[toN(ev(t))]){if(isE(v))return v;if(typeof v==='number')o.push(v)}}return o},
ev=n=>{switch(n[0]){case 'l':return n[1];case 'r':return val(n[1],n[2]);case 'g':return err('#VALUE!');case 'm':return err('#NAME?');case 'n':case 'p':{const x=toN(ev(n[2]));if(isE(x))return x;return n[0]==='n'?(x===0?0:-x):x/100}case 'f':{const f=FN[n[1]];return f?f(n[2]):err('#NAME?')}default:return bin(n[1],ev(n[2]),ev(n[3]))}},
bin=(o,a,b)=>{if(o==='&'){const s=toT(a),t=toT(b);return isE(s)?s:isE(t)?t:s+t}if('+-*/^'.includes(o)){const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;if(o==='/')return y===0?err('#DIV/0!'):fin(x/y);if(o==='^'){if(x===0)return y===0?err('#NUM!'):y<0?err('#DIV/0!'):0;const p=Math.pow(x,y);return p!==p?err('#NUM!'):fin(p)}return fin(o==='+'?x+y:o==='-'?x-y:x*y)}if(isE(a))return a;if(isE(b))return b;const d=ord(a,b);return({'=':d===0,'<>':d!==0,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0})[o]},
side=(a,l)=>{const t=toT(ev(a[0]));if(isE(t))return t;const n=a[1]?ev(a[1]):1;return l?t.slice(0,n):t.slice(-n)},
part=(a,k)=>{const n=toN(ev(a[0]));if(isE(n))return n;const m=Math.trunc(n);if(m<61||m>2958465)return err('#NUM!');const d=new Date(EP+m*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]},
ag=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)},
sm=x=>x.reduce((s,v)=>s+v,0),
FN={
SUM:a=>ag(a,x=>fin(sm(x))),
AVERAGE:a=>ag(a,x=>x.length?fin(sm(x)/x.length):err('#DIV/0!')),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const t of a){const q=rectOf(t);for(const v of q?cellsOf(q):[ev(t)])if(typeof v==='number'||!q&&(typeof v==='boolean'||typeof v==='string'&&NT.test(v)))n++}return n},
IF:a=>{const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):ev(a[2])},
VLOOKUP:a=>{const v=ev(a[0]);if(isE(v))return v;const q=rectOf(a[1]);const c=ev(a[2]);const p=a[3]?ev(a[3]):true;if(c>q[2]-q[0]+1)return err('#REF!');const k=look(v,cellsOf([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?err('#N/A'):val(q[0]+c-1,q[1]+k)},
INDEX:a=>{const q=rectOf(a[0]);let r=ev(a[1]);if(isE(r))return r;const c=a[2]?ev(a[2]):1;if(r<1)return err('#VALUE!');if(r>q[3]-q[1]+1)return err('#REF!');return val(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{const v=ev(a[0]);if(isE(v))return v;const q=rectOf(a[1]);let t=1;if(a[2])t=ev(a[2]);const k=look(v,cellsOf(q),t);return k<0?err('#N/A'):k+1},
CONCAT:a=>{let s='';for(const t of a){const q=rectOf(t);for(const v of q?cellsOf(q):[ev(t)]){const x=toT(v);if(isE(x))return x;s+=x}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{const[y,m,d]=a.map(ev);const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s<61||s>2958465?err('#NUM!'):s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
const T=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,
P=s=>{
const q=[];let m;T.lastIndex=0;
while(m=T.exec(s))q.push(m);
let i=0;
const O=v=>q[i]&&q[i][5]===v,
cl=w=>[w.charCodeAt(0)-64,+w.slice(1)],
lv=[['=','<>','<','>','<=','>='],['&'],['+','-'],['*','/'],['^'],[]],
E=l=>{let a=l===5?U():E(l+1);while(q[i]&&lv[l].includes(q[i][5]))a=['b',q[i++][5],a,E(l+1)];return a},
U=()=>{let a;if(O('-')||O('+')){const o=q[i++][5];a=U();return o==='+'?a:['n',o,a]}a=R();while(O('%')){i++;a=['p',0,a]}return a},
R=()=>{const t=q[i++];
if(t[1]!==undefined)return['l',+t[1]];
if(t[2]!==undefined)return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!==undefined){const p=t[3].replaceAll('$','').split(':'),a=cl(p[0]),b=p[1]?cl(p[1]):a;return p[1]?['g',a[0],a[1],b[0],b[1]]:['r',a[0],a[1]]}
if(t[4]!==undefined){const w=t[4].toUpperCase();if(O('(')){i++;const a=[];while(!O(')')){a.push(E(0));if(O(','))i++}i++;return['f',w,a]}if(w==='TRUE'||w==='FALSE')return['l',w==='TRUE'];return['m',w]}
if(t[5]==='('){const e=E(0);i++;return e}};
return E(0)},
fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+v,
W=t=>{
M=[];
const F=[],O=[];
for(const l of t.split('\n')){if(!l)continue;const[r,s]=l.split('\t'),c=r.charCodeAt(0)-64,n=+r.slice(1),x={c,r:n,ref:r};
if(s[0]==='='){x.a=P(s.slice(1));x.f=1;F.push(x);O.push(x)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
M[n*32+c]=x}
const nm=(a,s)=>{const q=rectOf(a);if(q){for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const x=M[r*32+c];if(x&&x.f)s.push(x)}return}if(a[0]==='b'){nm(a[2],s);nm(a[3],s)}else if(a[0]==='n'||a[0]==='p')nm(a[2],s);else if(a[0]==='f')for(const z of a[2])nm(z,s)};
for(const x of F){const s=[];nm(x.a,s);x.dp=s}
const seen=new Set;
for(const x of F){seen.clear();seen.add(x);const st=[...x.dp];while(st.length){const w=st.pop();if(w===x){x.x=1;break}if(!seen.has(w)){seen.add(w);st.push(...w.dp)}}}
let o='';
for(const x of O)o+=x.ref+'\t'+fmt(val(x.c,x.r))+'\n';
return o},
I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',W(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
