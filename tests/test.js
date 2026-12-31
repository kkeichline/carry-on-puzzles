const S=require('../app/sudoku.js'),F=require('../app/safe.js'),assert=require('assert');
function count(p){const g=p.slice();let n=0;(function f(){if(n>1)return;let b=-1,o,k=10;for(let c=0;c<81;c++)if(!g[c]){const u=new Set(S.peers[c].map(x=>g[x]));const q=[1,2,3,4,5,6,7,8,9].filter(d=>!u.has(d));if(q.length<k){k=q.length;b=c;o=q}}if(b<0){n++;return}for(const d of o){g[b]=d;f()}g[b]=0})();return n}
for(const lv of [1,2,3,4]){let worst=0,tot=0,cl=[],hit=0;const N=40;for(let i=0;i<N;i++){const t=Date.now(),r=S.generate(lv),ms=Date.now()-t;worst=Math.max(worst,ms);tot+=ms;cl.push(r.clues);hit+=r.level===lv;assert.equal(count(r.puzzle),1);assert.deepEqual(S.solve(r.puzzle,4).grid,r.solution)}
console.log('sudoku',lv,'on-level',hit+'/'+N,'clues',Math.min(...cl)+'-'+Math.max(...cl),'avg ms',tot/N|0,'worst',worst)}
for(const lv of [1,2,3,4]){const N=150,pars={},secrets=new Set();let worst=0;for(let i=0;i<N;i++){const t=Date.now(),p=F.generate(lv);worst=Math.max(worst,Date.now()-t);pars[p.par]=(pars[p.par]||0)+1;secrets.add(p.secret.join(''));
const log=[];for(const c of F.codes)p.sensors.forEach((s,n)=>log.push({code:c,sensor:n,yes:F.ask(s,c,p.secret)}));
const left=F.possible(p.sensors,log);assert.equal(left.length,1);assert.deepEqual(left[0],p.secret);
if(lv<4)p.sensors.forEach((_,n)=>{assert(F.possible(p.sensors.map(x=>x),log.filter(t=>t.sensor!==n)).length>1)})}
console.log('safe',lv,'par',pars,'different secrets',secrets.size,'worst ms',worst)}
