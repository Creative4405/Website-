// The existing approved three-stage homepage process, moved intact from
// homepage2.mjs. This is explanatory content, not a live project tracker.
export const processSteps=Object.freeze([
 Object.freeze({number:'01',title:'Understand',description:'We discuss your requirements and assess your project, systems or site.'}),
 Object.freeze({number:'02',title:'Plan',description:'We prepare a suitable solution, clear scope and quotation.'}),
 Object.freeze({number:'03',title:'Deliver',description:'We implement, test and provide the agreed handover and support.'}),
]);
const icons=[
 '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5h5m-2.5-2.5v5"/>',
 '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 10h6m-6 4h6m-6 4h3"/>',
 '<path d="m4 13 5 5L20 6"/><path d="M20 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8"/>',
];
const icon=index=>`<span class="hp-timeline-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[index]}</svg></span>`;

export function renderProcessTimeline({button,arrow}){
 const stages=processSteps.map((step,index)=>`<li class="hp-timeline-step" data-step="${step.number}"><span class="hp-timeline-marker" aria-hidden="true">${step.number}</span><div class="hp-timeline-entry"><h3>${icon(index)}<span><span class="hp-sr-only">Step ${index+1}: </span><span class="hp-timeline-title">${step.title}</span></span></h3><p>${step.description}</p></div></li>`).join('');
 return `<!-- HOW_WE_WORK_TIMELINE:START --><section id="process" class="hp-process hp2-process hp-timeline" aria-labelledby="process-heading"><div class="hp-container"><div class="hp-section-head"><div><p class="hp-kicker">How we work</p><h2 id="process-heading">From your vision.<br><span>To a working solution.</span></h2></div><div class="hp-timeline-intro"><p>A clear approach to understanding, planning and delivering your project.</p><a class="hp-learn" href="/about/#process">Our approach ${arrow}</a></div></div><ol class="hp-steps hp-timeline-steps" role="list" aria-label="Our three-stage approach">${stages}</ol><div class="hp-timeline-footer"><p>Depending on the service and agreed project scope.</p><div class="hp-actions">${button('#quote-form','Start Your Project')}${button('/book-consultation/','Book a Consultation',true)}</div></div></div></section><!-- HOW_WE_WORK_TIMELINE:END -->`;
}
