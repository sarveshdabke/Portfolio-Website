import { useState, useEffect } from 'react';
import { siteConfig } from './content';

const lazyProcessModules = import.meta.glob('../../../content/process/*.json');

const PROCESS_IMPORTERS = {
  'slice-society': () => import('../../../content/process/slice-society.json'),
  'dabur-redesign': () => import('../../../content/process/dabur-redesign.json'),
  logos: () => import('../../../content/process/logos.json'),
  'typography-series': () => import('../../../content/process/typography-series.json'),
  posters: () => import('../../../content/process/posters.json'),
  'undefined-streetwear': () => import('../../../content/process/undefined-streetwear.json'),
};

export const PROVENANCE_META = {
  design: {
    key: 'design',
    label: 'From the design',
    description: 'Directly visible or written inside the original artwork or presentation slide.',
  },
  measured: {
    key: 'measured',
    label: 'Measured',
    description: 'Computed or read directly from pixel geometry, sampled colours, source files, or GitHub metadata.',
  },
  derived: {
    key: 'derived',
    label: 'Derived',
    description: 'Structural observation deduced from comparing artwork composition against grids or code modules.',
  },
  owner: {
    key: 'owner',
    label: 'In my words',
    description: 'Written or confirmed directly by Sarvesh Dabke.',
  },
};

export const DESIGN_STAGES = [
  { key: 'discovery', number: '01', title: '1 Discovery & Problem Framing (The Why)' },
  { key: 'strategy', number: '02', title: '2 Strategy & Information Architecture (The Structure)' },
  { key: 'iteration', number: '03', title: '3 Iteration & Concept Exploration (The Mess)' },
  { key: 'execution', number: '04', title: '4 Execution & Visual Design (The Solution)' },
  { key: 'validation', number: '05', title: '5 Validation, Metrics & Impact (The Proof)' },
  { key: 'handoff', number: '06', title: '6 Developer Handoff & Specs (The Blueprint)' },
];

export const DEV_STAGES = [
  { key: 'hook', number: '01', title: 'The Hook' },
  { key: 'visuals', number: '02', title: 'Visuals & Action Links' },
  { key: 'problem', number: '03', title: 'The Problem & Goal' },
  { key: 'architecture', number: '04', title: 'Tech Stack & Architecture' },
  { key: 'challenges', number: '05', title: 'Key Challenges & Solutions' },
  { key: 'results', number: '06', title: 'Results & Future Improvements' },
];

const VISIBLE_DRAFT_RE = new RegExp(`\\b(TODO|${['TODO', 'CONFIRM'].join('_')}|DRAFT|${['DRAFT', 'OWNER', 'TO', 'REWRITE'].join('_')}|PLACEHOLDER|TBD)\\b`);

export function getDefaultDropCapMode() {
  return siteConfig.dropCapMode || 'all';
}

export function isCleanOwnerNote(text) {
  if (typeof text !== 'string') return false;
  const trimmed = text.trim();
  if (!trimmed) return false;
  return !VISIBLE_DRAFT_RE.test(trimmed);
}

export function isDisplayableMetaValue(val) {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return Boolean(trimmed) && !VISIBLE_DRAFT_RE.test(trimmed);
}

export async function loadProcessArticle(slug) {
  if (!slug) return null;
  if (PROCESS_IMPORTERS[slug]) {
    const mod = await PROCESS_IMPORTERS[slug]();
    return mod?.default || mod;
  }
  for (const [filePath, loader] of Object.entries(lazyProcessModules)) {
    const fileName = filePath.split('/').pop();
    if (fileName === `${slug}.json`) {
      const mod = await loader();
      return mod?.default || mod;
    }
  }
  return null;
}

export function useProcessArticle(slug) {
  const [article, setArticle] = useState(null);

  useEffect(() => {
    let active = true;
    setArticle(null);
    loadProcessArticle(slug)
      .then((res) => {
        if (active) setArticle(res);
      })
      .catch(() => {
        if (active) setArticle(null);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return article;
}

export async function loadAllItemProcessNotes() {
  try {
    const mod = await import('../../../content/process/items.json');
    const raw = mod?.default || mod;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === 'object') {
      return Object.entries(raw).map(([id, val]) => ({ id, ...val }));
    }
  } catch {
    for (const [filePath, loader] of Object.entries(lazyProcessModules)) {
      const fileName = filePath.split('/').pop();
      if (fileName === 'items.json') {
        const mod = await loader();
        const raw = mod?.default || mod;
        if (Array.isArray(raw)) return raw;
        if (raw && typeof raw === 'object') {
          return Object.entries(raw).map(([id, val]) => ({ id, ...val }));
        }
      }
    }
  }
  return [];
}

export function useItemProcessNote(itemId) {
  const items = useAllItemProcessNotes();
  if (!itemId) return null;
  return items.find((it) => it.id === itemId || it.itemId === itemId) || null;
}

export function useAllItemProcessNotes() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;
    loadAllItemProcessNotes()
      .then((res) => {
        if (active) setItems(res);
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return items;
}
