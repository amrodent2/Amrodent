// Local portrait finish. Work only inside the face outline and protect features.
// No resampling of the portrait, landmark movement or generative replacement.
const clamp=v=>Math.min(1,Math.max(0,v));
function ramp(a,b,x){
  const u=clamp((x-a)/(b-a));
  return u*u*(3-2*u);
}
function geometry(face){
  const {points:p,dense}=face;
  const chain=indices=>indices.map(i=>p[i]);
  if(dense){
    return {
      oval:chain([10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]),
      features:[
        chain([70,63,105,66,107,55,133,153,145,144,7,33,46]),
        chain([336,296,334,293,300,276,263,249,373,374,380,362,285]),
        chain([61,40,37,0,267,270,291,321,314,17,84,91]),
        chain([98,97,2,326,327,294,278,4,48,64])
      ]
    };
  }
  const up=[(p[27][0]-p[33][0])*.61,(p[27][1]-p[33][1])*.61];
  const top=chain([26,25,24,23,22,21,20,19,18,17]).map(([x,y])=>[x+up[0],y+up[1]]);
  return {
    oval:p.slice(0,17).concat(top),
    features:[
      chain([17,18,19,20,21,39,40,41,36]),chain([22,23,24,25,26,45,46,47,42]),
      p.slice(48,60),chain([31,32,33,34,35,30])
    ]
  };
}
// Linear-time moving averages. Two passes soften the mask and remove hard edges.
function average(values,w,h,r){
  const tmp=new Float32Array(w*h),d=2*r+1;
  for(let y=0;y<h;y++){
    const k=y*w;
    let s=0;
    for(let x=-r;x<=r;x++)s+=values[k+Math.min(w-1,Math.max(0,x))];
    for(let x=0;x<w;x++){
      tmp[k+x]=s/d;
      s+=values[k+Math.min(w-1,x+r+1)]-values[k+Math.max(0,x-r)];
    }
  }
  for(let x=0;x<w;x++){
    let s=0;
    for(let y=-r;y<=r;y++)s+=tmp[x+w*Math.min(h-1,Math.max(0,y))];
    for(let y=0;y<h;y++){
      values[y*w+x]=s/d;
      s+=tmp[x+w*Math.min(h-1,y+r+1)]-tmp[x+w*Math.max(0,y-r)];
    }
  }
}
export function portrait(canvas,face){
  const {oval,features}=geometry(face);
  const xs=oval.map(p=>p[0]),ys=oval.map(p=>p[1]);
  const x0=Math.max(0,Math.floor(Math.min(...xs))),y0=Math.max(0,Math.floor(Math.min(...ys)));
  const w=Math.min(canvas.width,Math.ceil(Math.max(...xs)))-x0;
  const h=Math.min(canvas.height,Math.ceil(Math.max(...ys)))-y0;
  if(!(w>50&&h>50))return null;
  const matte=document.createElement('canvas');
  matte.width=w;matte.height=h;
  const m=matte.getContext('2d',{willReadFrequently:true});
  m.lineJoin='round';
  const path=points=>{
    m.beginPath();
    for(const [x,y] of points)m.lineTo(x-x0,y-y0);
    m.closePath();
  };
  path(oval);m.fill();
  m.globalCompositeOperation='destination-out';
  m.lineWidth=Math.max(4,w*.064);m.stroke();
  for(const shape of features){
    path(shape);m.fill();m.lineWidth=Math.max(5,w*.055);m.stroke();
  }
  const mask=m.getImageData(0,0,w,h).data;
  matte.width=matte.height=0;
  const pixels=canvas.getContext('2d').getImageData(x0,y0,w,h),data=pixels.data;
  const n=w*h,blend=new Float32Array(n),luma=new Float32Array(n);
  const radius=Math.max(2,Math.round(w*.008));
  for(let i=0;i<n;i++){
    let k=i*4;
    blend[i]=mask[k+3]/255;
    luma[i]=.213*data[k]+.715*data[k+1]+.072*data[k+2];
  }
  average(blend,w,h,2*radius);
  average(blend,w,h,2*radius);
  average(luma,w,h,radius);
  average(luma,w,h,radius);
  for(let i=0;i<n;i++){
    const k=i*4;
    if(!mask[k+3]||!blend[i])continue;
    const red=data[k],green=data[k+1],blue=data[k+2];
    const light=.213*red+.715*green+.072*blue;
    const delta=luma[i]-light;
    const edge=1-ramp(9,32,Math.abs(delta));
    // Protect stubble, specular reflections, hair and heavily saturated colours.
    const mid=ramp(24,72,light)*(1-ramp(205,248,light));
    const chroma=(Math.max(red,green,blue)-Math.min(red,green,blue))/Math.max(1,light);
    const alpha=blend[i]*edge*mid*(1-ramp(.86,1.36,chroma));
    const lift=alpha*(.32*delta+4.8*(1-ramp(145,220,light)));
    const scale=lift/Math.max(1,255-light);
    for(let j=k;j<k+3;j++)data[j]+=Math.min(11,Math.max(-8,scale*(255-data[j])));
  }
  return {pixels,x:x0,y:y0};
}

// Balance uneven enamel in midtones, leaving dark seams and natural highlights.
export function enamel(data,weights,w,h,span,peak){
  const r=Math.max(1,Math.round(span*.009)),n=w*h;
  const lum=new Float32Array(n),mass=weights.slice();
  for(let i=0;i<n;i++){
    const k=4*i;
    lum[i]=weights[i]*(.213*data[k]+.715*data[k+1]+.072*data[k+2]);
  }
  average(lum,w,h,r);average(mass,w,h,r);
  for(let i=0;i<n;i++){
    if(!weights[i]||!mass[i])continue;
    const k=i*4;
    const light=.213*data[k]+.715*data[k+1]+.072*data[k+2];
    const near=lum[i]/mass[i]-light;
    const a=weights[i]*ramp(.50,.82,light/peak)*(1-ramp(226,250,light));
    const lift=Math.min(11,Math.max(0,peak-light)*.20)+Math.min(4,(255-light)*.08);
    const balance=lift+.23*near*(1-ramp(8,22,Math.abs(near)));
    data[k]+=a*(balance+.13*(light+3-data[k]));
    data[k+1]+=a*(balance+.13*(light-data[k+1]));
    data[k+2]+=a*(balance+.13*(light-4-data[k+2]));
  }
}
