const stop = new Set("a an and are as at be by for from how in into is it of on or that the this to with your our their its can will".split(" "));
const clean = s => String(s || '').replace(/\s+/g,' ').trim();
const words = s => clean(s).split(' ').filter(Boolean);
const titleCase = s => clean(s).replace(/\b\w/g, c => c.toUpperCase());
function extractKeywords(text, limit=8) {
  const counts = new Map();
  for (const w of clean(text).toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) || []) {
    if (!stop.has(w)) counts.set(w,(counts.get(w)||0)+1);
  }
  return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,limit).map(x=>x[0]);
}
function sentenceChunks(text) {
  return clean(text).split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map(clean).filter(s=>s.length>25);
}
function trimBullet(s,max=150) {
  const t=clean(s).replace(/^[-*•\d.)\s]+/,'');
  if(t.length<=max) return t;
  const cut=t.slice(0,max-1); return cut.slice(0,cut.lastIndexOf(' '))+'…';
}
const domainFrames = [
  {match:/climate|energy|environment|sustainab/, lenses:['The scale of the challenge','Drivers and system pressures','Solutions and implementation','Measuring progress']},
  {match:/artificial intelligence|\bai\b|machine learning|automation|data/, lenses:['The opportunity and context','How the technology works','Applications and value','Risks, governance and trust']},
  {match:/business|market|startup|strategy|growth/, lenses:['Market context and opportunity','Customer needs and value proposition','Operating model and execution','Growth, risks and metrics']},
  {match:/education|learning|school|student/, lenses:['Learning context and unmet needs','Evidence and learning design','Delivery and inclusion','Outcomes and evaluation']},
  {match:/health|medical|patient|clinical/, lenses:['Problem and care context','Evidence and intervention','Implementation and safety','Outcomes and accountability']},
  {match:/cyber|security|privacy|threat/, lenses:['Threat landscape and assets','Attack paths and exposure','Controls and response','Assurance and resilience']}
];
export function buildDeck({topic, audience='General audience', purpose='Inform and explain', slideCount=10, tone='Professional', sourceText='', outline='', includeNotes=true}) {
  const subject=clean(topic);
  if(!subject) throw new Error('Enter a presentation topic first.');
  const n=Math.min(20,Math.max(4,Number(slideCount)||10));
  const material=[clean(sourceText),clean(outline)].filter(Boolean).join('\n');
  const sentences=sentenceChunks(material);
  const keywords=extractKeywords(subject+' '+material,10);
  const frame=domainFrames.find(x=>x.match.test(subject))?.lenses || ['The context and opportunity','Core concepts and evidence','Practical applications','Risks and considerations'];
  const shortTopic=subject.length>64?subject.slice(0,61)+'…':subject;
  const slides=[];
  slides.push({type:'cover',title:shortTopic,subtitle:purpose+' · Prepared for '+audience,bullets:[],notes:'Open by framing the topic, the audience, and the decision or understanding this presentation is designed to support.'});
  slides.push({type:'agenda',title:'What we will cover',bullets:[ 'The context and why the topic matters', 'The main ideas, evidence and practical implications', 'Actions, recommendations and key takeaways' ],notes:'Set expectations. Explain the route through the presentation and how each section connects to the stated purpose.'});
  const bodyCount=n-3;
  const available=sentences.length?sentences:[];
  for(let i=0;i<bodyCount;i++){
    const lens=frame[i%frame.length];
    const title=i===0?'Understanding '+shortTopic:lens;
    let chosen=[];
    if(available.length){
      const start=Math.floor(i*available.length/bodyCount);
      const end=Math.max(start+1,Math.floor((i+1)*available.length/bodyCount));
      chosen=available.slice(start,end).slice(0,4);
    }
    const fallback=[
      'Define the central idea and explain how it relates to '+subject+'.',
      'Identify the people, systems or conditions that shape the issue.',
      'Use relevant evidence to distinguish established findings from assumptions.',
      'Explain the practical implications for '+audience.toLowerCase()+'.',
      'Connect the analysis to a measurable outcome or decision.'
    ];
    let bullets=(chosen.length?chosen:fallback.slice(0,3)).map(x=>trimBullet(x));
    if(bullets.length<2) bullets.push('Consider the implications for '+audience.toLowerCase()+' and the intended outcome.');
    slides.push({type:'content',title,bullets,notes:includeNotes?('Explain '+title.toLowerCase()+' in the context of '+subject+'. '+(chosen.length?'Expand on the source material and clarify why each point matters.':'Add verified examples, current evidence and specific data before presenting.')):''});
  }
  slides.push({type:'takeaways',title:'Key takeaways',bullets:[ 'Keep the central objective and audience needs in focus.', 'Base important claims on clear, verifiable evidence.', 'Translate the analysis into practical next steps.' ],notes:'Summarise the three messages the audience should remember. Avoid introducing new evidence on the final slide.'});
  slides.push({type:'closing',title:'Thank you',subtitle:'Questions · Discussion · Next steps',bullets:[],notes:'Invite questions and identify the next action, owner or decision required.'});
  const result=slides.slice(0,n);
  return result.map((s,i)=>({...s,id:crypto.randomUUID?.()||String(Date.now()+i),index:i+1,keywords}));
}
export function buildOutline(topic, count=8) {
  return buildDeck({topic,slideCount:count}).map(s=>s.title);
}
export function validateDeck(slides) {
  if(!Array.isArray(slides)||slides.length<2) return {valid:false,message:'A presentation needs at least two slides.'};
  if(slides.some(s=>!clean(s.title))) return {valid:false,message:'Every slide needs a title.'};
  if(slides.some(s=>(s.bullets||[]).length>7)) return {valid:false,message:'Keep each slide to seven bullets or fewer.'};
  return {valid:true,message:'Presentation structure looks good.'};
}