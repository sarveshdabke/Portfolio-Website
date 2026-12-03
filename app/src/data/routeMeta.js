import { projects, siteConfig } from './content';
import devProjects from './devProjects.json';

/**
 * Single authoritative route metadata table for both Design and Dev sides (§Z5).
 * Ensures every route (and portal transition start) sets document.title and meta description immediately.
 */
export function getRouteMeta(pathname = '/') {
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (path === '/') {
    return {
      title: `${siteConfig.owner} — Brand Identity, Typography & Web Interfaces`,
      description:
        'Portfolio of Sarvesh Dabke: graphic design, brand identity systems, poster series, and web interfaces.',
    };
  }
  if (path === '/work') {
    return {
      title: `Selected Work — ${siteConfig.owner}`,
      description: 'Six design projects across brand identity, posters, typography, logomarks, and web interfaces.',
    };
  }
  if (path.startsWith('/work/')) {
    const slug = path.replace('/work/', '');
    const found = projects.find((p) => p.slug === slug);
    if (found) {
      return {
        title: `${found.title} — 6-Stage Case Study | ${siteConfig.owner}`,
        description: found.summary || `${found.title} design case study by ${siteConfig.owner}.`,
      };
    }
    return {
      title: `Plate Not Found — ${siteConfig.owner}`,
      description: 'Requested design project was not found.',
    };
  }
  if (path === '/about') {
    return {
      title: `About — ${siteConfig.owner} | Designer & Frontend Developer`,
      description: `${siteConfig.owner} — B.Sc. Computer Science undergraduate and designer based in ${siteConfig.location}.`,
    };
  }
  if (path === '/contact') {
    return {
      title: `Contact — ${siteConfig.owner}`,
      description: `Reach ${siteConfig.owner} (${siteConfig.email}) for brand identity, typography, and frontend web projects.`,
    };
  }
  if (path === '/site-map') {
    return {
      title: `Site Map — ${siteConfig.owner}`,
      description: 'Visual map linking every page on the Design and Developer sides of the portfolio.',
    };
  }

  // Developer Side routes
  if (path === '/dev') {
    return {
      title: `Dev Side — ${siteConfig.owner} | Software & Automation Projects`,
      description: 'Six developer projects built with React, Python, Node.js, and FastAPI/Flask by Sarvesh Dabke.',
    };
  }
  if (path === '/dev/about') {
    return {
      title: `about.md — ${siteConfig.owner} | Dev Side`,
      description: 'Developer profile, education, internships, and technical tools for Sarvesh Dabke.',
    };
  }
  if (path === '/dev/contact') {
    return {
      title: `contact.md — ${siteConfig.owner} | Dev Side`,
      description: `Contact channels for ${siteConfig.owner}: email, GitHub, LinkedIn, and design Instagram.`,
    };
  }
  if (path.startsWith('/dev/')) {
    const slug = path.replace('/dev/', '');
    const devProj = devProjects.find((p) => p.slug === slug);
    if (devProj) {
      return {
        title: `${devProj.name} — Dev Side | ${siteConfig.owner}`,
        description: devProj.shortDescription || devProj.oneLiner || `${devProj.name} project notes.`,
      };
    }
    return {
      title: `404 — Dev File Not Found | ${siteConfig.owner}`,
      description: 'Requested developer file was not found.',
    };
  }

  return {
    title: `404 — Page Not Found | ${siteConfig.owner}`,
    description: 'Requested page was not found.',
  };
}

export function applyRouteMeta(pathname) {
  if (typeof document === 'undefined') return;
  const meta = getRouteMeta(pathname);
  document.title = meta.title;
  const descTag = document.querySelector('meta[name="description"]');
  if (descTag && meta.description) {
    descTag.setAttribute('content', meta.description);
  }
}

