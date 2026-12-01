// Static homepage presentation. All customer-facing service copy/destinations
// remain owned by homepage-services.json.
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Short labels summarize details already present in the service descriptions.
const serviceLabels={
 'website-development':['Websites','E-commerce'],
 'it-support':['Support','Maintenance'],
 'security':['CCTV','Access control'],
 'networking':['Wi-Fi','Structured cabling'],
 'cloud-hosting':['Hosting','Business email'],
 'voip':['Business calling','Switchboards']
};
export function renderServicesBento(services,icon){
 const cards=services.slice(0,6).map((s,i)=>{
  const id='service-'+s.slug,description=s.homepageDescription||s.description;
  return `<article class="hp-service" data-service="${esc(s.slug)}"><a class="hp-learn hp-bento-link" href="/services/${esc(s.slug)}/" aria-labelledby="${id}-title" aria-describedby="${id}-description"><span class="hp-bento-head"><span class="hp-bento-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span></span><div class="hp-bento-copy"><h3 id="${id}-title">${esc(s.title)}</h3><p id="${id}-description">${esc(description)}</p></div><span class="hp-service-labels" aria-hidden="true">${(serviceLabels[s.slug]||[]).map(label=>`<span>${esc(label)}</span>`).join('')}</span><span class="hp-bento-action"><span>Learn More</span><span class="hp-bento-arrow" aria-hidden="true">↗</span></span></a></article>`;
 }).join('');
 return `<!-- CORE_SERVICES_BENTO:START --><section id="services" class="hp-core hp2-core" aria-labelledby="services-heading"><div class="hp-container"><div class="hp-section-head"><div><p class="hp-kicker">Our Expertise</p><h2 id="services-heading">Integrated technology.<br><span>Built around your business.</span></h2></div><div class="hp-bento-intro"><p>From your network to your online presence, explore six connected ways we can help.</p><a class="hp-learn" href="/services/">Explore All Services <span aria-hidden="true">↗</span></a></div></div><div class="hp-services-grid hp-bento-grid">${cards}</div><div class="hp2-section-foot"><p>A consistent brand matters, too.</p><a class="hp-learn" href="/services/branding-digital/">Branding &amp; digital marketing <span aria-hidden="true">↗</span></a></div></div></section><!-- CORE_SERVICES_BENTO:END -->`;
}
