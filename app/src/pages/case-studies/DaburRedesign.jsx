import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import manifest from '../../data/manifest.json';
import { projects } from '../../data/content';
import Plate from '../../components/ui/Plate';
import CropMarks from '../../components/ui/CropMarks';
import PaletteBlock from '../../components/sections/blocks/PaletteBlock';
import SpecimenBlock from '../../components/sections/blocks/SpecimenBlock';
import BeforeAfter from '../../components/sections/blocks/BeforeAfter';
import NextProject from '../../components/sections/blocks/NextProject';
import Lightbox from '../../components/ui/Lightbox';
import ItemNotesPanel from '../../components/ui/ItemNotesPanel';
import DesignProcessSection from '../../components/article/DesignProcessSection';

export default function DaburRedesign() {
  const project = projects.find((p) => p.slug === 'dabur-redesign');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [notesItemId, setNotesItemId] = useState(null);

  const allSlides = Array.from({ length: 12 })
    .map((_, i) => manifest[`dabur-redesign-${i + 1}`])
    .filter(Boolean);

  const colors = [
    { name: 'Forest Green', hex: '#1C5D48', note: 'Signifies Ayurvedic wisdom, herbal vitality, and clinical natural science.' },
    { name: 'Radiant Gold', hex: '#E5C478', note: 'Embodies 135+ years of trusted heritage, prestige, and holistic wellness.' },
    { name: 'Slate Grey', hex: '#83898E', note: 'Provides modern neutral balance across digital UI and packaging systems.' },
  ];

  const objectives = [
    { title: 'Simplify', desc: 'Eliminate cluttered micro-details to ensure iconic brand recognition at small digital icon sizes.' },
    { title: 'Modernize', desc: 'Craft clean circular bio-geometric curves that integrate effortlessly into contemporary lifestyle design.' },
    { title: 'Versatility', desc: 'Enable seamless reproduction across mobile apps, metallic foil seals, and product packaging.' },
    { title: 'Heritage', desc: 'Preserve the sacred banyan tree essence cultivated across more than a century of consumer trust.' },
  ];

  const openDeck = (idx = 0) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const stageSlots = {
    discovery: (
      <div id="heritage" className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 border border-white/20 bg-black/15 relative">
          <CropMarks size={12} className="absolute inset-2" color="#E5C478" />
          <div className="text-4xl md:text-6xl font-bold font-mono text-[#E5C478]">135+</div>
          <div className="text-xs uppercase tracking-wider mt-2 mb-3 text-[#E5C478] font-semibold">
            Years of trusted Ayurveda (Slide 2)
          </div>
          <p className="text-sm leading-relaxed opacity-85">
            Dabur is one of India&apos;s most iconic natural wellness pioneers. Over generations, its brand mark became an emblem of natural healing.
          </p>
        </div>

        <div className="p-6 border border-white/20 bg-black/15 relative">
          <CropMarks size={12} className="absolute inset-2" color="#E5C478" />
          <div className="text-4xl md:text-6xl font-bold font-mono text-[#E5C478]">16×16</div>
          <div className="text-xs uppercase tracking-wider mt-2 mb-3 text-[#E5C478] font-semibold">
            Digital scalability target (Slides 3 &amp; 9)
          </div>
          <p className="text-sm leading-relaxed opacity-85">
            The redesign study addresses dense hand-drawn details and fine color transitions that break up in mobile app icons and compact digital interfaces.
          </p>
        </div>
      </div>
    ),

    strategy: (
      <div id="objectives" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {objectives.map((obj, i) => (
          <div
            key={i}
            className="p-6 border border-white/20 bg-black/15 hover:border-[#E5C478] transition-colors group relative"
          >
            <CropMarks size={10} className="absolute inset-1" color="#E5C478" />
            <div className="font-mono text-xs text-[#E5C478] font-bold mb-2">0{i + 1}</div>
            <h3 className="text-xl font-black uppercase tracking-tight group-hover:text-[#E5C478] transition-colors font-display">
              {obj.title}
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed opacity-85">
              {obj.desc}
            </p>
          </div>
        ))}
      </div>
    ),

    iteration: (
      <div id="comparison" className="space-y-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#E5C478] font-bold">
          <span>Old vs. new interactive drag comparison (Slides 8 &amp; 5)</span>
          <span className="opacity-75 text-[#F4EFE6] hidden sm:inline-block">Drag slider or use arrow keys</span>
        </div>
        {manifest['dabur-redesign-8'] && (
          <BeforeAfter
            beforeSrc={manifest['dabur-redesign-8'].src}
            afterSrc={manifest['dabur-redesign-5']?.src || manifest['dabur-redesign-8'].src}
            beforeLabel="Slide 8 · Legacy comparison"
            afterLabel="Slide 5 · Bio-geometric mark"
            aspectRatio={16 / 9}
          />
        )}
      </div>
    ),

    execution: (
      <div className="space-y-10">
        <div id="construction" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div
            onClick={() => openDeck(4)}
            data-cursor="View"
            className="lg:col-span-8 relative border border-white/20 p-4 bg-black/20 group cursor-pointer"
          >
            <CropMarks size={16} className="absolute inset-4" color="#E5C478" />
            <div className="overflow-hidden flex items-center justify-center p-2">
              <img
                src={manifest['dabur-redesign-5']?.src}
                srcSet={manifest['dabur-redesign-5']?.srcset}
                alt="Dabur Bio-Geometric Tree circular grid construction"
                className="max-h-[55vh] w-auto object-contain group-hover:scale-[1.01] transition-transform duration-500"
              />
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4">
            <h3 className="text-2xl font-black uppercase tracking-tight font-display">
              Bio-Geometric Banyan Grid
            </h3>
            <p className="text-sm leading-relaxed opacity-90">
              Slide 5 places the symmetric banyan crown inside an 8-column construction lattice with vertical trunks and roots framed by lateral grey arcs.
            </p>
            <div className="p-4 border border-[#E5C478]/40 bg-black/20 text-xs text-[#E5C478] space-y-1">
              <div>• Circular grid presentation layer</div>
              <div>• Mirrored leaf lobes with open negative interiors</div>
              <div>• Preserved banyan trunk and fanned roots</div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { id: 'dabur-redesign-1', label: 'Slide 01' },
                { id: 'dabur-redesign-5', label: 'Slide 05' },
                { id: 'dabur-redesign-7', label: 'Slide 07' },
                { id: 'dabur-redesign-8', label: 'Slide 08' },
                { id: 'dabur-redesign-10', label: 'Slide 10' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setNotesItemId(s.id)}
                  className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-[#E5C478] text-[#E5C478] hover:bg-[#E5C478] hover:text-[#123328] transition-colors cursor-pointer"
                >
                  Design notes · {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          id="applications"
          onClick={() => openDeck(9)}
          data-cursor="View"
          className="border border-white/20 p-4 md:p-6 bg-black/25 relative group cursor-pointer"
        >
          <CropMarks size={16} className="absolute inset-4" color="#E5C478" />
          <div className="overflow-hidden flex items-center justify-center p-2">
            <img
              src={manifest['dabur-redesign-10']?.src}
              srcSet={manifest['dabur-redesign-10']?.srcset}
              alt="Dabur identity mockups on packaging, app icon, apparel"
              className="max-h-[55vh] w-auto object-contain group-hover:scale-[1.01] transition-transform duration-500"
            />
          </div>
          <div className="mt-3 text-xs uppercase tracking-wider text-center text-[#E5C478] font-medium">
            Slide 10 Application Mockups (App Icon, Product Pack, Lab Coat) — Click to open deck
          </div>
        </div>
      </div>
    ),

    handoff: (
      <div className="space-y-8">
        <div id="palette">
          <PaletteBlock colors={colors} />
        </div>
        <div id="typography">
          <SpecimenBlock
            fontFamily="'Poppins', sans-serif"
            fontName="Poppins"
            weights={['600 SemiBold']}
          />
        </div>
      </div>
    ),
  };

  return (
    <article
      style={{
        '--color-bg': '#1C5D48',
        '--color-ink': '#F4EFE6',
        '--color-muted': 'rgba(244, 239, 230, 0.78)',
        '--color-hairline': 'rgba(244, 239, 230, 0.22)',
        '--dropcap-color': '#F0DFB8',
      }}
      className="max-w-[1920px] mx-auto px-4 md:px-8 py-10 bg-[#1C5D48] text-[#F4EFE6] min-h-screen"
    >
      <ItemNotesPanel
        itemId={notesItemId}
        isOpen={Boolean(notesItemId)}
        onClose={() => setNotesItemId(null)}
      />
      <Lightbox
        images={allSlides}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(i) => setLightboxIndex(i)}
      />

      {/* Breadcrumb Header Bar */}
      <div className="flex items-center justify-between pb-6 border-b border-white/20 text-xs">
        <div className="flex items-center gap-3">
          <Link to="/work" className="hover:text-[#E5C478] font-semibold flex items-center gap-1.5">
            <span>← All work</span>
          </Link>
          <span className="opacity-40">/</span>
          <span>Dabur logo redesign</span>
        </div>
        <div className="flex items-center gap-4">
          <Plate n="02" total="06" />
          <button
            type="button"
            onClick={() => openDeck(0)}
            className="text-xs px-3 py-1 border border-[#E5C478] text-[#E5C478] hover:bg-[#E5C478] hover:text-[#123328] transition-colors font-semibold cursor-pointer"
          >
            View original slides (12)
          </button>
        </div>
      </div>

      {/* Unofficial concept disclaimer banner (§B & §Y7) */}
      <div className="mt-6 p-3 border border-[#E5C478]/40 bg-[#E5C478]/10 text-xs text-[#E5C478] text-center font-medium">
        {project?.disclaimer}
      </div>

      {/* 01. Cover & Hero */}
      <section id="intro" className="py-16 md:py-24 max-w-5xl">
        <div className="text-xs uppercase tracking-wider text-[#E5C478] mb-4 font-bold">
          Concept &amp; design by Sarvesh Dabke
        </div>
        <h1 className="text-5xl sm:text-7xl md:text-9xl font-black uppercase tracking-tight leading-[0.88] font-display">
          DABUR<br />
          <span className="text-[#E5C478]">REDESIGN</span>
        </h1>
        <p className="mt-8 text-base md:text-xl text-[#F4EFE6]/90 max-w-2xl leading-relaxed">
          Blending Ayurvedic Wisdom with Modern Science. A structural bio-geometric concept study for a 135-year heritage brand.
        </p>
      </section>

      <DesignProcessSection slug="dabur-redesign" project={project} stageSlots={stageSlots} />

      {/* Next/Prev Navigation */}
      <NextProject currentSlug="dabur-redesign" />
    </article>
  );
}
