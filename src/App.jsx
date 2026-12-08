import React,{useMemo,useState} from 'react';
import pptxgen from 'pptxgenjs';
import {Sparkles,Presentation,Plus,Trash2,Download,ChevronLeft,ChevronRight,FileText,LayoutTemplate,Settings2,Lightbulb,CheckCircle2,PanelLeftClose,PanelLeftOpen,Copy,RefreshCw,Info,AlignLeft,MonitorPlay} from 'lucide-react';
import {buildDeck,validateDeck} from './engine.js';

const themes={
  midnight:{label:'Midnight',bg:'101a35',panel:'172544',accent:'7c8cff',text:'f7f8ff',muted:'b6c0d8'},
  paper:{label:'Paper',bg:'f7f4ed',panel:'ffffff',accent:'315c83',text:'1b2633',muted:'657282'},
  forest:{label:'Forest',bg:'102b27',panel:'1b4038',accent:'83c5a2',text:'f2fff8',muted:'bdd8ca'},
  violet:{label:'Violet',bg:'24183c',panel:'352451',accent:'c5a2ff',text:'fffaff',muted:'d7c9e9'}
};
const starterTopic='The role of artificial intelligence in modern education';
function SlideCanvas({slide,theme,compact=false}) {
  const t=themes[theme]||themes.midnight;
  return <div className={'slide-canvas '+(compact?'compact':'')} style={{'--slide-bg':'#'+t.bg,'--slide-panel':'#'+t.panel,'--slide-accent':'#'+t.accent,'--slide-text':'#'+t.text,'--slide-muted':'#'+t.muted}}>
    <div className="slide-topline"><span>SLIDECRAFT / PRESENTATION</span><span>{String(slide.index||1).padStart(2,'0')}</span></div>
    <div className="slide-main">
      {slide.type==='cover'?<><div className="eyebrow">PRESENTATION</div><h1>{slide.title}</h1><p className="slide-subtitle">{slide.subtitle}</p><div className="cover-rule"/></>:
      slide.type==='closing'?<><div className="eyebrow">END OF PRESENTATION</div><h1>{slide.title}</h1><p className="slide-subtitle">{slide.subtitle}</p><div className="cover-rule"/></>:
      <><div className="eyebrow">{slide.type==='takeaways'?'SUMMARY':'KEY IDEAS'}</div><h2>{slide.title}</h2>{slide.bullets?.length>0&&<ul>{slide.bullets.map((b,i)=><li key={i}><span className="bullet-dot"/><span>{b}</span></li>)}</ul>}</>}
    </div>
    <div className="slide-footer"><span>Prepared with Slidecraft</span><span>{slide.index}</span></div>
  </div>
}
function makePptx(slides,themeKey,title){
 const pptx=new pptxgen(); pptx.layout='LAYOUT_WIDE'; pptx.author='Slidecraft'; pptx.subject='Generated presentation'; pptx.title=title; pptx.company='Slidecraft Studio'; pptx.lang='en-US';
 const t=themes[themeKey]||themes.midnight;
 pptx.theme={headFontFace:'Aptos Display',bodyFontFace:'Aptos',lang:'en-US'};
 slides.forEach((s)=>{
  const slide=pptx.addSlide(); slide.background={color:t.bg};
  slide.addText('SLIDECRAFT  /  PRESENTATION',{x:.55,y:.28,w:8,h:.2,fontFace:'Aptos',fontSize:8,bold:true,charSpacing:1.5,color:t.muted,margin:0});
  if(s.type==='cover'||s.type==='closing'){
   slide.addShape(pptx.ShapeType.rect,{x:.65,y:1.35,w:.09,h:3.4,fill:{color:t.accent},line:{color:t.accent}});
   slide.addText(s.type==='cover'?'PRESENTATION':'END OF PRESENTATION',{x:1.05,y:1.55,w:10,h:.3,fontSize:10,bold:true,charSpacing:2,color:t.accent,margin:0});
   slide.addText(s.title,{x:1.02,y:2.0,w:10.8,h:1.55,fontFace:'Aptos Display',fontSize:34,bold:true,color:t.text,breakLine:false,fit:'shrink',margin:0.02});
   if(s.subtitle) slide.addText(s.subtitle,{x:1.06,y:3.8,w:9.8,h:.7,fontSize:16,color:t.muted,fit:'shrink',margin:0});
  }else{
   slide.addText(s.type==='takeaways'?'SUMMARY':'KEY IDEAS',{x:.75,y:.78,w:10,h:.25,fontSize:9,bold:true,charSpacing:2,color:t.accent,margin:0});
   slide.addText(s.title,{x:.72,y:1.18,w:11.8,h:.75,fontFace:'Aptos Display',fontSize:27,bold:true,color:t.text,fit:'shrink',margin:0});
   const items=(s.bullets||[]).slice(0,7);
   items.forEach((b,i)=>{const y=2.25+i*.62; slide.addShape(pptx.ShapeType.ellipse,{x:.88,y:y+.1,w:.13,h:.13,fill:{color:t.accent},line:{color:t.accent}}); slide.addText(b,{x:1.2,y,w:10.8,h:.48,fontSize:16,color:t.text,breakLine:false,fit:'shrink',margin:0.02,valign:'mid'});});
  }
  slide.addShape(pptx.ShapeType.line,{x:.7,y:6.95,w:11.9,h:0,line:{color:t.panel,width:1}});
  slide.addText('Prepared with Slidecraft',{x:.75,y:7.05,w:5,h:.18,fontSize:8,color:t.muted,margin:0});
  slide.addText(String(s.index),{x:12.0,y:7.05,w:.5,h:.18,fontSize:8,color:t.muted,align:'right',margin:0});
  if(s.notes) slide.addNotes(s.notes);
 });
 return pptx;
}
export default function App(){
 const [topic,setTopic]=useState(starterTopic),[audience,setAudience]=useState('University students and educators'),[purpose,setPurpose]=useState('Inform and explain'),[slideCount,setSlideCount]=useState(10),[sourceText,setSourceText]=useState(''),[outline,setOutline]=useState(''),[tone,setTone]=useState('Professional'),[notesOn,setNotesOn]=useState(true);
 const [slides,setSlides]=useState(()=>buildDeck({topic:starterTopic,slideCount:10,audience:'University students and educators'})),[active,setActive]=useState(0),[theme,setTheme]=useState('midnight'),[busy,setBusy]=useState(false),[notice,setNotice]=useState('Your presentation is ready to edit.'),[showSource,setShowSource]=useState(false),[sidebar,setSidebar]=useState(true);
 const current=slides[active]||slides[0]; const validation=useMemo(()=>validateDeck(slides),[slides]);
 const update=(field,value)=>setSlides(old=>old.map((s,i)=>i===active?{...s,[field]:value}:s));
 const generate=()=>{setBusy(true);try{const deck=buildDeck({topic,audience,purpose,slideCount,sourceText,outline,tone,includeNotes:notesOn});setSlides(deck);setActive(0);setNotice('New presentation generated. Review claims and add sources before presenting.');}catch(e){setNotice(e.message||'Could not generate presentation.');}finally{setBusy(false)}};
 const addSlide=()=>{const s={id:String(Date.now()),index:slides.length+1,type:'content',title:'New slide',bullets:['Add your first point','Add supporting evidence'],notes:''};setSlides(old=>[...old,s]);setActive(slides.length)};
 const removeSlide=()=>{if(slides.length<=2){setNotice('A deck must contain at least two slides.');return;}setSlides(old=>old.filter((_,i)=>i!==active).map((s,i)=>({...s,index:i+1})));setActive(Math.max(0,active-1));};
 const exportPptx=async()=>{try{setBusy(true);const pptx=makePptx(slides,theme,topic);const safe=(topic||'presentation').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'presentation';await pptx.writeFile({fileName:safe+'.pptx'});setNotice('PowerPoint exported successfully.');}catch(e){console.error(e);setNotice('Export failed. Please try again or reduce slide content.');}finally{setBusy(false)}};
 const addBullet=()=>update('bullets',[...(current.bullets||[]),'New point']);
 const updateBullet=(i,v)=>update('bullets',(current.bullets||[]).map((b,j)=>i===j?v:b));
 const removeBullet=i=>update('bullets',(current.bullets||[]).filter((_,j)=>j!==i));
 const duplicate=()=>{const copy={...current,id:String(Date.now()),index:active+2,title:current.title+' (copy)',bullets:[...(current.bullets||[])]};setSlides(old=>[...old.slice(0,active+1),copy,...old.slice(active+1)].map((s,i)=>({...s,index:i+1})));setActive(active+1)};
 return <div className="app-shell">
  <header className="topbar"><div className="brand"><div className="brand-mark"><Presentation size={18}/></div><div><strong>slidecraft</strong><span>AI PRESENTATION STUDIO</span></div></div><div className="top-actions"><div className="save-state"><span className="live-dot"/>{validation.valid?'All changes local':'Check slide structure'}</div><button className="btn btn-primary" onClick={exportPptx} disabled={busy||!validation.valid}><Download size={16}/>{busy?'Working…':'Export PowerPoint'}</button></div></header>
  <main className={"workspace "+(!sidebar?"sidebar-collapsed":"")}>
   {sidebar&&<aside className="left-panel">
    <div className="panel-heading"><div><span className="eyebrow-small">WORKSPACE</span><h3>New presentation</h3></div><button className="icon-btn" title="Collapse sidebar" onClick={()=>setSidebar(false)}><PanelLeftClose size={17}/></button></div>
    <div className="field-group"><label>Presentation topic</label><textarea className="topic-input" rows="3" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="What should this presentation explain?"/></div>
    <div className="field-row"><div className="field-group"><label>Audience</label><input value={audience} onChange={e=>setAudience(e.target.value)} placeholder="Who is it for?"/></div></div>
    <div className="field-group"><label>Presentation goal</label><select value={purpose} onChange={e=>setPurpose(e.target.value)}><option>Inform and explain</option><option>Persuade and recommend</option><option>Teach and train</option><option>Pitch an idea</option><option>Report findings</option></select></div>
    <div className="field-row two"><div className="field-group"><label>Slides</label><select value={slideCount} onChange={e=>setSlideCount(Number(e.target.value))}>{[6,8,10,12,15,18,20].map(n=><option key={n} value={n}>{n} slides</option>)}</select></div><div className="field-group"><label>Writing style</label><select value={tone} onChange={e=>setTone(e.target.value)}><option>Professional</option><option>Academic</option><option>Executive</option><option>Conversational</option></select></div></div>
    <button className="source-toggle" onClick={()=>setShowSource(!showSource)}><FileText size={15}/><span>Add source material</span><span className="optional">Optional</span><span className="push">{showSource?'−':'+'}</span></button>
    {showSource&&<div className="source-area"><label>Paste notes, research or an outline</label><textarea rows="7" value={sourceText} onChange={e=>setSourceText(e.target.value)} placeholder="Paste source text here. The generator will distribute your sentences across relevant slides."/><label>Preferred slide outline (optional)</label><textarea rows="3" value={outline} onChange={e=>setOutline(e.target.value)} placeholder="One section per line"/></div>}
    <div className="generate-wrap"><button className="btn btn-generate" onClick={generate} disabled={busy||!topic.trim()}><Sparkles size={17}/>{busy?'Generating…':'Generate presentation'}<span>↗</span></button></div>
    
   </aside>}
   <section className="editor-area">
    <div className="editor-toolbar"><div className="crumb"><button className="icon-btn" onClick={()=>setSidebar(!sidebar)} title="Toggle sidebar">{sidebar?<PanelLeftClose size={17}/>:<PanelLeftOpen size={17}/>}</button><span>My presentations</span><span className="crumb-sep">/</span><b>{topic.slice(0,34)||'Untitled presentation'}{topic.length>34?'…':''}</b></div><div className="toolbar-actions"><button className="tool-btn" onClick={duplicate}><Copy size={14}/>Duplicate</button><button className="tool-btn" onClick={addSlide}><Plus size={14}/>Add slide</button><button className="tool-btn danger" onClick={removeSlide}><Trash2 size={14}/></button></div></div>
    <div className="editor-content">
     <div className="stage-heading"><div><span className="eyebrow-small">SLIDE EDITOR</span><h2>Build your story<span className="slide-count">{slides.length} slides</span></h2></div><div className="theme-select"><LayoutTemplate size={15}/><select value={theme} onChange={e=>setTheme(e.target.value)}>{Object.entries(themes).map(([k,t])=><option key={k} value={k}>{t.label} theme</option>)}</select></div></div>
     <div className="canvas-wrap"><div className="canvas-meta"><span>LIVE PREVIEW</span><span>16:9 · WIDESCREEN</span></div>{current&&<SlideCanvas slide={current} theme={theme}/>}<div className="canvas-nav"><button className="icon-btn" onClick={()=>setActive(Math.max(0,active-1))} disabled={active===0}><ChevronLeft size={18}/></button><span>{String(active+1).padStart(2,'0')} <i>/</i> {String(slides.length).padStart(2,'0')}</span><button className="icon-btn" onClick={()=>setActive(Math.min(slides.length-1,active+1))} disabled={active===slides.length-1}><ChevronRight size={18}/></button></div></div>
     <div className="edit-card"><div className="edit-card-head"><div><span className="eyebrow-small">EDIT CONTENT</span><h3>{current?.type==='cover'?'Title slide':current?.type==='takeaways'?'Key takeaways':'Slide '+(active+1)}</h3></div><span className="edit-hint"><Settings2 size={13}/> Changes update preview</span></div>
      <div className="field-group"><label>Slide title</label><input value={current?.title||''} onChange={e=>update('title',e.target.value)} /></div>
      {current?.subtitle!==undefined&&<div className="field-group"><label>Subtitle</label><input value={current.subtitle||''} onChange={e=>update('subtitle',e.target.value)}/></div>}
      {(current?.bullets||[]).length>0&&<div className="field-group"><div className="label-line"><label>Content points</label><span>{current.bullets.length}/7 recommended</span></div>{current.bullets.map((b,i)=><div className="bullet-edit" key={i}><span className="bullet-index">{String(i+1).padStart(2,'0')}</span><input value={b} onChange={e=>updateBullet(i,e.target.value)}/><button className="icon-btn tiny danger" onClick={()=>removeBullet(i)} title="Remove point"><Trash2 size={14}/></button></div>)}<button className="add-point" onClick={addBullet} disabled={current.bullets.length>=7}><Plus size={14}/> Add content point</button></div>}
      <div className="field-group"><label>Speaker notes</label><textarea rows="3" value={current?.notes||''} onChange={e=>update('notes',e.target.value)} placeholder="Add notes for the presenter…"/></div>
     </div>
     <div className="notice-line"><Lightbulb size={15}/><span>{notice}</span></div>
    </div>
   </section>
   <aside className="right-panel"><div className="right-head"><div><span className="eyebrow-small">DECK OVERVIEW</span><h3>Slides <span>{slides.length}</span></h3></div><button className="icon-btn" onClick={generate} title="Regenerate deck"><RefreshCw size={16}/></button></div><div className="thumb-list">{slides.map((s,i)=><button key={s.id} className={'thumb-item '+(i===active?'selected':'')} onClick={()=>setActive(i)}><div className="thumb-number">{String(i+1).padStart(2,'0')}</div><div className="thumb-preview"><SlideCanvas slide={s} theme={theme} compact/></div><div className="thumb-title">{s.title}</div></button>)}</div><div className="right-bottom"><div className="quality-title"><CheckCircle2 size={15}/> Deck checks</div><div className="quality-row"><span>Slide structure</span><b className={validation.valid?'ok':'warn'}>{validation.valid?'Passed':'Review'}</b></div><div className="quality-row"><span>Speaker notes</span><b>{slides.filter(s=>s.notes).length}/{slides.length}</b></div><div className="quality-row"><span>External sources</span><b>Not verified</b></div><p className="quality-note">Review all generated statements and add citations before sharing your deck.</p></div></aside>
  </main>
  <footer className="app-footer"><span>SLIDECRAFT STUDIO <i>·</i> BROWSER-BASED PRESENTATION BUILDER</span><span><MonitorPlay size={13}/> Designed for widescreen presentations</span></footer>
 </div>
}