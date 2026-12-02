const Sim={
 state:{mode:'kmeans',k:3,noise:35,weight:1.2,bias:0,threshold:.5,iteration:0,impute:'Median',showResidual:true,rotX:-.55,rotY:.65,points:[],centroids:[],running:false},
 seedPoints(n=90,noise=.35){const p=[];for(let i=0;i<n;i++){let c=i%3,ang=Math.random()*Math.PI*2,r=.35+Math.random()*.55,cx=[-2,1.8,.2][c],cy=[1.4,.8,-1.8][c];p.push({x:cx+Math.cos(ang)*r+(Math.random()-.5)*noise,y:cy+Math.sin(ang)*r+(Math.random()-.5)*noise,z:Math.random()*2-1,group:c,missing:Math.random()<.035,outlier:Math.random()<.045})}for(let i=0;i<4;i++)p.push({x:(Math.random()-.5)*8,y:(Math.random()-.5)*8,z:(Math.random()-.5)*5,group:3,outlier:true});return p},
 init(){this.state.points=this.seedPoints();this.resetCentroids()},
 resetCentroids(){const p=this.state.points;this.state.centroids=Array.from({length:this.state.k},(_,i)=>({...p[Math.floor((i+.5)*p.length/this.state.k)],id:i}));this.state.iteration=0},
 assign(){const s=this.state;let changed=0;s.points.forEach(p=>{let best=0,bd=Infinity;s.centroids.forEach((c,i)=>{let d=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2;if(d<bd){bd=d;best=i}});if(p.cluster!==best)changed++;p.cluster=best});return changed},
 step(){const s=this.state;this.assign();s.centroids=s.centroids.map((c,i)=>{const a=s.points.filter(p=>p.cluster===i);return a.length?{x:a.reduce((v,p)=>v+p.x,0)/a.length,y:a.reduce((v,p)=>v+p.y,0)/a.length,z:a.reduce((v,p)=>v+p.z,0)/a.length,id:i}:c});s.iteration++},
 inertia(){return this.state.points.reduce((sum,p)=>{const c=this.state.centroids[p.cluster??0];return sum+(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2},0)},
 regression(){const p=this.state.points.filter(x=>!x.outlier&&!x.missing);const xs=p.map(x=>x.x),ys=p.map(x=>x.y*.7+x.x*.45+Math.sin(x.x)*.35);let mx=xs.reduce((a,b)=>a+b,0)/xs.length,my=ys.reduce((a,b)=>a+b,0)/ys.length;let slope=xs.reduce((a,x,i)=>a+(x-mx)*(ys[i]-my),0)/xs.reduce((a,x)=>a+(x-mx)**2,0);let b=my-slope*mx;let mse=xs.reduce((a,x,i)=>a+(ys[i]-(slope*x+b))**2,0)/xs.length;let mae=xs.reduce((a,x,i)=>a+Math.abs(ys[i]-(slope*x+b)),0)/xs.length;let sst=ys.reduce((a,y)=>a+(y-my)**2,0);return{slope,b,mse,rmse:Math.sqrt(mse),mae,r2:1-mse/(sst/ys.length),points:xs.map((x,i)=>({x,y:ys[i]}))}},
 project(p){const s=this.state,cy=Math.cos(s.rotY),sy=Math.sin(s.rotY),cx=Math.cos(s.rotX),sx=Math.sin(s.rotX);let x=p.x*cy-p.z*sy,z=p.x*sy+p.z*cy,y=p.y*cx-z*sx;z=p.y*sx+z*cx;const scale=75/(4.8+z*.18);return{x:210+x*scale,y:180-y*scale,r:Math.max(2,5-z*.25),z}},
 draw(canvas,mode){if(!canvas)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth||600,h=canvas.clientHeight||360,dpr=window.devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);const s=this.state;const cx=w/2,cy=h/2;ctx.save();ctx.translate(cx-210,cy-180);ctx.strokeStyle='#dce1eb';ctx.lineWidth=1;for(let i=-3;i<=3;i++){let a=this.project({x:i,y:-2.6,z:-2.6}),b=this.project({x:i,y:-2.6,z:2.6}),c=this.project({x:-3,y:-2.6,z:i}),d=this.project({x:3,y:-2.6,z:i});ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.moveTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.stroke()}let axes=[{x:3.2,y:-2.6,z:0,c:'#d36d6d'},{x:0,y:3,z:0,c:'#4ba88d'},{x:0,y:-2.6,z:3.2,c:'#6a7cda'}];axes.forEach(a=>{let p=this.project({x:0,y:-2.6,z:0}),q=this.project(a);ctx.strokeStyle=a.c;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()});
if(mode==='regression'){const r=this.regression();ctx.strokeStyle='#5369d8';ctx.lineWidth=2.4;ctx.beginPath();for(let i=0;i<=80;i++){let x=-3+i*6/80,y=r.slope*x+r.b,p=this.project({x,y,z:0});i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}ctx.stroke();r.points.forEach(p=>{let q=this.project({x:p.x,y:p.y,z:0});ctx.fillStyle='#8a98e8';ctx.beginPath();ctx.arc(q.x,q.y,3,0,Math.PI*2);ctx.fill()})}
else {s.points.forEach(p=>{if(p.missing&&mode==='clean')return;let q=this.project(p),col=p.outlier?'#d56a69':(mode==='kmeans'?['#5874d8','#36a68c','#d5a04c','#9a70ca'][p.cluster??p.group]:'#6079d8');ctx.fillStyle=col;ctx.globalAlpha=.82;ctx.beginPath();if(p.outlier){ctx.moveTo(q.x,q.y-5);ctx.lineTo(q.x+5,q.y+4);ctx.lineTo(q.x-5,q.y+4);ctx.closePath()}else ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});if(mode==='kmeans')s.centroids.forEach((c,i)=>{let q=this.project(c);ctx.strokeStyle=['#5369d8','#269b79','#d69a3c','#9a70ca'][i];ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(q.x-8,q.y);ctx.lineTo(q.x+8,q.y);ctx.moveTo(q.x,q.y-8);ctx.lineTo(q.x,q.y+8);ctx.stroke();ctx.beginPath();ctx.arc(q.x,q.y,6,0,Math.PI*2);ctx.stroke()})}
ctx.restore();ctx.fillStyle='#8993a2';ctx.font='10px DM Mono';ctx.fillText('X · FEATURE 1',12,h-14);ctx.fillText('Y · FEATURE 2',w-112,h-14);ctx.fillText('Z · FEATURE 3',12,17);},
};

// Additional numerical methods used by the advanced lab panels.
Object.assign(Sim,{
  distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)},
  knnResult(k=5,q={x:0,y:0,z:0}){
    const rows=this.state.points.filter(p=>!p.missing&&!p.outlier).map(p=>({...p,d:this.distance(p,q),label:p.group%3})).sort((a,b)=>a.d-b.d).slice(0,Math.max(1,k));
    const votes=[0,0,0];rows.forEach(p=>votes[p.label]++);const winner=votes.indexOf(Math.max(...votes));
    return {rows,votes,winner,confidence:Math.max(...votes)/rows.length,meanDistance:rows.reduce((a,p)=>a+p.d,0)/rows.length};
  },
  cleanResult(strategy='Median',filter=true){
    const raw=this.state.points.map(p=>({...p}));const valid=raw.filter(p=>!p.missing);const vals=valid.map(p=>p.x).sort((a,b)=>a-b);const mean=vals.reduce((a,b)=>a+b,0)/(vals.length||1);const median=vals[Math.floor(vals.length/2)]||0;
    const q=(a,p)=>a[Math.min(a.length-1,Math.floor((a.length-1)*p))]||0;const lo=q(vals,.25),hi=q(vals,.75),iqr=hi-lo,lower=lo-1.5*iqr,upper=hi+1.5*iqr;
    let imputed=0;const rows=raw.map(p=>{if(p.missing){imputed++;p.x=strategy==='Mean'?mean:strategy==='Median'?median:NaN;p.wasMissing=true}p.isOutlier=p.x<lower||p.x>upper;return p});
    const kept=rows.filter(p=>Number.isFinite(p.x)&&(!filter||!p.isOutlier));return {rows,kept,imputed,mean,median,lower,upper,outliers:rows.filter(p=>p.isOutlier).length,missing:imputed,removed:rows.length-kept.length};
  },
  pcaResult(){
    const pts=this.state.points.filter(p=>!p.missing);const n=pts.length;const means=['x','y','z'].map(k=>pts.reduce((a,p)=>a+p[k],0)/n);
    const cov=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>pts.reduce((a,p)=>a+(p[['x','y','z'][i]]-means[i])*(p[['x','y','z'][j]]-means[j]),0)/(n-1)));
    const eig=[];let matrix=cov.map(r=>r.slice());
    for(let c=0;c<3;c++){let v=[1,.7,.4];for(let it=0;it<80;it++){let nv=matrix.map(r=>r.reduce((a,x,j)=>a+x*v[j],0));let norm=Math.hypot(...nv)||1;v=nv.map(x=>x/norm)}let lambda=v.reduce((a,x,i)=>a+x*matrix[i].reduce((z,m,j)=>z+m*v[j],0),0);eig.push({value:Math.max(0,lambda),vector:v});matrix=matrix.map((r,i)=>r.map((x,j)=>x-lambda*v[i]*v[j]));}
    eig.sort((a,b)=>b.value-a.value);const total=eig.reduce((a,e)=>a+e.value,0)||1;const projected=pts.map(p=>{let d=['x','y','z'].map((k,i)=>p[k]-means[i]);return {x:d.reduce((a,x,i)=>a+x*eig[0].vector[i],0),y:d.reduce((a,x,i)=>a+x*eig[1].vector[i],0),z:0,group:p.group}});
    return {eig,projected,explained:eig.map(e=>e.value/total),means,total};
  },
  cvResult(k=5){
    const pts=this.state.points.filter(p=>!p.missing&&!p.outlier).map(p=>({x:p.x,y:.7*p.x+.45*p.y+Math.sin(p.x)*.35}));const folds=Array.from({length:k},()=>[]);pts.forEach((p,i)=>folds[i%k].push(p));
    const scores=folds.map((test,i)=>{const train=pts.filter((p,j)=>j%k!==i);const mx=train.reduce((a,p)=>a+p.x,0)/train.length,my=train.reduce((a,p)=>a+p.y,0)/train.length;const slope=train.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/(train.reduce((a,p)=>a+(p.x-mx)**2,0)||1),b=my-slope*mx;const mse=test.reduce((a,p)=>a+(p.y-(slope*p.x+b))**2,0)/test.length;return {fold:i+1,rmse:Math.sqrt(mse),train:train.length,test:test.length};});return {scores,mean:scores.reduce((a,s)=>a+s.rmse,0)/k};
  },
  hierarchicalResult(){
    const points=this.state.points.filter((p,i)=>i%4===0&&!p.outlier).slice(0,24).map((p,i)=>({x:p.x,y:p.y,z:p.z,members:[i]}));let clusters=points.map(p=>({...p})),merges=[];
    while(clusters.length>1){let best=[0,1],bd=Infinity;for(let i=0;i<clusters.length;i++)for(let j=i+1;j<clusters.length;j++){let d=this.distance(clusters[i],clusters[j]);if(d<bd){bd=d;best=[i,j]}}let [i,j]=best,a=clusters[i],b=clusters[j],n=a.members.length+b.members.length;let m={x:(a.x*a.members.length+b.x*b.members.length)/n,y:(a.y*a.members.length+b.y*b.members.length)/n,z:(a.z*a.members.length+b.z*b.members.length)/n,members:[...a.members,...b.members]};merges.push({distance:bd,size:n});clusters=clusters.filter((_,idx)=>idx!==i&&idx!==j);clusters.push(m)}return {merges,initial:points.length,final:clusters.length};
  },
  fitResult(degree=3){
    const pts=this.state.points.filter(p=>!p.outlier&&!p.missing).map(p=>({x:p.x,y:.7*p.x+.45*p.y+Math.sin(p.x)*.35}));const train=pts.filter((p,i)=>i%5!==0),test=pts.filter((p,i)=>i%5===0);const basis=(x)=>Array.from({length:degree+1},(_,i)=>x**i);
    // Ridge-stabilized normal equations, solved by Gaussian elimination.
    const solve=(rows)=>{let m=degree+1,A=Array.from({length:m},(_,i)=>Array.from({length:m+1},(_,j)=>j===m?rows.reduce((a,p)=>a+p.y*p.x**i,0):rows.reduce((a,p)=>a+p.x**(i+j),0)+(i===j&&i>0?.02:0)));for(let i=0;i<m;i++){let pivot=A[i][i]||1e-9;for(let j=i;j<=m;j++)A[i][j]/=pivot;for(let r=0;r<m;r++)if(r!==i){let f=A[r][i];for(let j=i;j<=m;j++)A[r][j]-=f*A[i][j]}}return A.map(r=>r[m])};const coef=solve(train),pred=p=>coef.reduce((a,c,i)=>a+c*p.x**i,0),err=rows=>rows.reduce((a,p)=>a+(p.y-pred(p))**2,0)/rows.length;return {degree,trainMSE:err(train),testMSE:err(test),coef,points:pts,predict:pred};
  }
});

// Mode-specific visual overlays: nearest-neighbour links, PCA projection and a dendrogram.
const _baseSimDraw=Sim.draw.bind(Sim);
Sim.draw=function(canvas,mode){
  _baseSimDraw(canvas,mode);if(!canvas)return;const ctx=canvas.getContext('2d'),w=canvas.clientWidth||600,h=canvas.clientHeight||360,s=this.state;
  if(s.mode==='knn'||mode==='knn'){const q={x:+(document.getElementById('qx')?.value||0),y:0,z:0},r=this.knnResult(s.k,q),qp=this.project(q);ctx.save();ctx.strokeStyle='#d69a3c';ctx.setLineDash([4,4]);r.rows.forEach(p=>{const pp=this.project(p);ctx.beginPath();ctx.moveTo(qp.x,qp.y);ctx.lineTo(pp.x,pp.y);ctx.stroke()});ctx.setLineDash([]);ctx.fillStyle='#d69a3c';ctx.beginPath();ctx.arc(qp.x,qp.y,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.fillText('Q',qp.x-3,qp.y+3);ctx.restore()}
  if(s.mode==='pca'||mode==='pca'){const r=this.pcaResult();ctx.save();ctx.fillStyle='rgba(85,112,210,.10)';ctx.fillRect(12,28,Math.min(190,w-24),62);ctx.fillStyle='#65728a';ctx.font='11px sans-serif';ctx.fillText('PCA · variance captured',22,44);ctx.fillStyle='#5369d8';ctx.fillRect(22,53,Math.max(2,150*r.explained[0]),7);ctx.fillStyle='#36a68c';ctx.fillRect(22,65,Math.max(2,150*r.explained[1]),7);ctx.restore()}
  if(s.mode==='hier'||mode==='hier'){const r=this.hierarchicalResult(),x0=18,y0=h-28,ww=Math.min(w-36,360),hh=105;ctx.save();ctx.strokeStyle='#8b94a5';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y0-hh);ctx.lineTo(x0,y0);ctx.lineTo(x0+ww,y0);ctx.stroke();ctx.strokeStyle='#6d83d8';ctx.beginPath();let prev=x0; r.merges.slice(0,Math.min(18,r.merges.length)).forEach((m,i)=>{let x=x0+(i+1)*ww/19,y=y0-Math.min(1,m.distance/5)*hh;ctx.lineTo(x,y);prev=x});ctx.stroke();ctx.fillStyle='#7d8798';ctx.font='10px sans-serif';ctx.fillText('Merge distance →',x0+ww-95,y0+15);ctx.restore()}
  if(s.mode==='fit'||mode==='fit'){const r=this.fitResult(Math.min(6,Math.max(1,s.k)));ctx.save();ctx.strokeStyle='#36a68c';ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<=80;i++){let x=-3+i*6/80,y=r.coef.reduce((a,c,j)=>a+c*x**j,0),p=this.project({x,y,z:0});i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}ctx.stroke();ctx.restore()}
};
