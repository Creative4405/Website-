// Optional decorative caption for the interactive Three.js stage. The website
// and the native 3D controls remain usable if this enhancement cannot load.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const labels = {
  engine: 'IT infrastructure', admin: 'Networking', storefront: 'Web & digital',
  cabinet: 'Security & CCTV', cashdesk: 'Cloud & VoIP'
};

function Caption({ host }) {
  const [state, setState] = useState({ active: false, label: 'Connected systems' });
  const reduced = useReducedMotion();
  useEffect(() => {
    const update = event => setState({ active: event.detail.active, label: event.detail.label || 'Connected systems' });
    host.addEventListener('fcg:stage-caption', update);
    if (host.dataset.stageCaption) update({ detail: JSON.parse(host.dataset.stageCaption) });
    return () => host.removeEventListener('fcg:stage-caption', update);
  }, [host]);
  return <AnimatePresence mode="wait">{state.active &&
    <motion.span key={state.label} className="fcg-stage-caption-inner"
      initial={reduced ? false : { opacity: .85, y: 5 }}
      animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -4 }}
      transition={{ duration: .22 }}>
      <span className="fcg-stage-caption-line" /> {state.label}
    </motion.span>
  }</AnimatePresence>;
}

window.FCGStageCaption = {
  mount(host) {
    if (!host || host.dataset.reactMounted) return;
    host.dataset.reactMounted = 'true';
    createRoot(host).render(<Caption host={host} />);
  },
  update(host, state) {
    if (!host) return;
    const detail = {
      active: Boolean(state?.active), label: state?.camera === 'station' ? labels[state.selected] : 'Connected systems'
    };
    host.dataset.stageCaption = JSON.stringify(detail);
    host.dispatchEvent(new CustomEvent('fcg:stage-caption', { detail }));
  }
};
