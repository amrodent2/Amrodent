import {useEffect, useRef, useState} from 'react';
import {Play, Pause, Volume2, VolumeX, Maximize, X, ChevronLeft, ChevronRight, Calendar} from 'lucide-react';
import {useSiteLanguage} from '../siteLanguage';

const films = [
  ['implants','השתלות שיניים','Dental implants',18],
  ['rehab','שיקום הפה','Restorative care',20],
  ['clinic','הכירו את ד״ר עמרו','Meet Dr. Amro',18],
  ['aligners','יישור שיניים שקוף','Clear aligners',16],
  ['scan','סריקה דיגיטלית','Digital scans',18],
  ['calm','חשש מטיפול','Dental anxiety',18],
  ['veneers','ציפויי חרסינה','Porcelain veneers',19],
  ['visit','ביקור ראשון','Your first visit',18],
  ['opinion','חוות דעת שנייה','A second opinion',18],
  ['plan','מה כלול במחיר ההשתלה?','What’s in an implant quote?',19],
] as const;
const folder = '/media/maya/';
const at = (i:number) => (i + films.length) % films.length;
const clip = (i:number) => folder + films[i][0];
const still = (i:number) => clip(i) + '-thumb.webp';

export function ShortsLink() {
  const {t} = useSiteLanguage();
  return <a href="#clinic-shorts" className="ad-reels-jump" onClick={e=>{
    const target=document.getElementById('clinic-shorts');
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    target.focus({preventScroll:true});
  }}>
    <span className="ad-reels-ring"><img src={still(0)} width="52" height="52" alt="" decoding="async" fetchPriority="low"/><Play size={16} fill="currentColor" aria-hidden="true"/></span>
    <span>{t('סרטונים קצרים','Short videos')}<small>{films.length} {t('סרטונים מהמרפאה','clips in Hebrew')}</small></span>
  </a>;
}

export function ClinicShorts({onBookClick}:{onBookClick:()=>void}) {
  const {en,t}=useSiteLanguage();
  const [index,setIndex]=useState(0);
  const [near,setNear]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [muted,setMuted]=useState(true);
  const [failed,setFailed]=useState(false);
  const video=useRef<HTMLVideoElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const enlarged=useRef<HTMLVideoElement>(null);
  const rail=useRef<HTMLDivElement>(null);
  const bar=useRef<HTMLSpanElement>(null);
  const intent=useRef<'auto'|'play'|'pause'>('auto');
  const touched=useRef<Touch | null>(null);
  const name=(n:number)=>films[n][en?2:1];

  // Leave the MP4 off the initial page request, even for browsers ignoring preload.
  function start(i:number, user=false) {
    const v=video.current;
    if(!v || document.hidden || dialog.current?.open)return;
    if(user)intent.current='play';
    const path=clip(i)+'.mp4';
    if(v.getAttribute('src')!==path || v.error) {
      v.poster=clip(i)+'.webp';
      v.src=path;
      setFailed(false);
      if(bar.current)bar.current.style.transform='scaleX(0)';
    }
    v.play().catch(()=>{if(v.paused)setPlaying(false)});
  }
  function select(n:number,user=true) {
    const i=at(n);
    if (i===index && video.current) video.current.currentTime=0;
    if (i!==index && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.current?.animate?.([{opacity:.65,transform:'scale(1.022)'},{opacity:1,transform:'scale(1)'}],{duration:300,easing:'ease-out'});
    }
    setIndex(i);
    start(i,user);
  }
  function quietOthers() {
    document.querySelectorAll('video').forEach(v=>{
      if(v!==video.current && v!==enlarged.current && !v.paused)v.pause();
    });
  }
  function toggle() {
    const v=video.current;
    if(!v)return;
    if(v.paused) start(index,true);
    else {intent.current='pause';v.pause()}
  }
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    },{rootMargin:'250px'});
    observer.observe(video.current!);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const v=video.current!;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const saver=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
    let visible=false;
    function sync() {
      if(!visible || document.hidden || dialog.current?.open) {
        v.pause();
        if(document.hidden)enlarged.current?.pause();
      } else if(intent.current==='play'||(intent.current==='auto'&&!reduced.matches&&!saver)){
        start(index);
      }
    }
    function another(e:Event) {
      if(e.target instanceof HTMLVideoElement && e.target!==v && e.target!==enlarged.current){
        v.pause();enlarged.current?.pause();intent.current='pause';
      }
    }
    const watcher=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.46;sync()},{threshold:[0,.46]});
    watcher.observe(v);
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('play',another,true);
    const list=rail.current!;
    const b=list.children[index] as HTMLElement;
    if(list.scrollHeight>list.clientHeight)list.scrollTop=b.offsetTop-(list.clientHeight-b.offsetHeight)/2;
    return ()=>{watcher.disconnect();document.removeEventListener('visibilitychange',sync);document.removeEventListener('play',another,true)};
  },[index]);

  function expand(){
    const v=video.current!, big=enlarged.current!;
    intent.current='pause';
    v.pause();
    dialog.current!.showModal();
    quietOthers();
    big.poster=clip(index)+'.webp';
    big.src=clip(index)+'.mp4';
    big.currentTime=v.ended?0:v.currentTime;
    big.muted=v.muted;
    big.play().catch(()=>{});
  }
  function dismiss() {
    const big=enlarged.current!,v=video.current!;
    big.pause();
    if(v.readyState && big.readyState)v.currentTime=big.currentTime;
    v.muted=big.muted;setMuted(big.muted);
    big.removeAttribute('src');big.load();
  }
  const previous=t('הסרטון הקודם','Previous video');
  const next=t('הסרטון הבא','Next video');
  const sound=muted?t('הפעלת קול','Unmute'):t('השתקה','Mute');
  const playback=playing?t('השהיה','Pause'):t('ניגון','Play');
  return <section id="clinic-shorts" aria-labelledby="shorts-title" className="ad-reels" tabIndex={-1}>
    <div className="ad-reels-grid">
      <header dir={en?'ltr':'rtl'}>
        <p className="ad-reels-kicker">AMRODENT <span/> {t('ירושלים','JERUSALEM')}</p>
        <h2 className="font-display" id="shorts-title">{t('רגעים מהמרפאה','Inside the clinic')}</h2>
        <p>{t('בחרו נושא וצפו בסרטון קצר עם ד״ר עמרו.','Choose a topic to watch a short video in Hebrew.')}</p>
      </header>
      <div className="ad-reels-stage" dir="ltr"
        onTouchStart={e=>{touched.current=e.touches.length===1?e.nativeEvent.touches[0]:null}}
        onTouchEnd={e=>{
          if(touched.current===null)return;
          const delta=e.changedTouches[0].clientX-touched.current.clientX;
          const dy=e.changedTouches[0].clientY-touched.current.clientY;
          if(Math.abs(delta)>60 && Math.abs(delta)>Math.abs(dy))select(index+(delta<0?1:-1));
          touched.current=null;
        }}>
        <video key="short" ref={video} playsInline muted={muted} preload="none" poster={near ? clip(index)+'.webp' : undefined}
          className="ad-reels-video" aria-label={name(index)} onClick={toggle}
          onPlay={()=>{if(!video.current?.muted)quietOthers();setPlaying(true)}} onPause={()=>setPlaying(false)}
          onError={()=>{setFailed(true);setPlaying(false)}}
          onTimeUpdate={e=>{const v=e.currentTarget;if(bar.current&&v.duration)bar.current.style.transform='scaleX('+(v.currentTime/v.duration)+')'}}
          onEnded={()=>{
            if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || intent.current==='pause' ||
               (navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData || index===films.length-1){
              intent.current='pause';setPlaying(false);return;
            }
            select(index+1,false);
          }}/>
        <div className="ad-reels-progress" aria-hidden="true">
          {films.map(([slug],n)=><i key={slug} className={n<index?'complete':''}>{n===index&&<span ref={bar}/>}</i>)}
        </div>
        {!playing && <button type="button" className="ad-reels-center" onClick={toggle} aria-label={playback+' · '+name(index)}>
          <Play size={27} fill="currentColor" aria-hidden="true"/>
        </button>}
        {failed&&<p className="ad-reels-alert">{t('הסרטון לא נטען. לחצו לניסיון נוסף.','Video unavailable. Press play to retry.')}</p>}
        <div className="ad-reels-controls">
          <button type="button" aria-label={playback} onClick={toggle}>{playing?<Pause size={19} fill="currentColor"/>:<Play size={19} fill="currentColor"/>}</button>
          <button type="button" onClick={()=>{
            const v=video.current!;
            v.muted=!v.muted;
            setMuted(v.muted);
            if(!v.muted)quietOthers();
            if(!v.muted&&v.paused)start(index,true);
          }} aria-label={sound} title={sound}>{muted?<VolumeX size={22}/>:<Volume2 size={22}/>}</button>
          <button type="button" onClick={expand} aria-label={t('הגדלת הסרטון','Expand video')}><Maximize size={20}/></button>
        </div>
      </div>
      <div className="ad-reels-list" ref={rail} dir={en?'ltr':'rtl'} role="group" aria-label={t('בחירת סרטון','Choose a video')}>
        {films.map(([slug,,,duration],n)=><button key={slug} type="button" onClick={()=>select(n)} aria-pressed={n===index} aria-label={name(n)} title={name(n)}>
          <img src={still(n)} width="48" height="48" alt="" loading="lazy" decoding="async" fetchPriority="low"/>
          <span>{name(n)}<small dir="ltr">0:{duration}</small></span>
          {n===index&&<Play size={14} fill="currentColor" aria-hidden="true"/>}
        </button>)}
      </div>
      <div className="ad-reels-nav" dir="ltr">
        <button type="button" aria-label={previous} onClick={()=>select(index-1)}><ChevronLeft/></button>
        <span><b dir={en?'ltr':'rtl'}>{name(index)}</b><small>{index+1} / {films.length}</small></span>
        <button type="button" aria-label={next} onClick={()=>select(index+1)}><ChevronRight/></button>
      </div>
      <button type="button" className="ad-reels-book" dir={en?'ltr':'rtl'} onClick={()=>{intent.current='pause';video.current?.pause();onBookClick()}}>
        <Calendar size={18} aria-hidden="true"/>{t('לתיאום פגישת ייעוץ','Request a consultation')}
      </button>
    </div>
    <dialog className="ad-reels-dialog" ref={dialog} onClose={dismiss} aria-label={name(index)}
      onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <button type="button" aria-label={t('סגירה','Close')} onClick={()=>dialog.current?.close()}><X/></button>
      <video ref={enlarged} controls playsInline preload="none" aria-label={name(index)} />
    </dialog>
  </section>;
}
