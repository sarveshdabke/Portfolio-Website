import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const sourceDir = path.join(ROOT_DIR, 'source-assets/github-images');
const outputDir = path.join(ROOT_DIR, 'app/public/dev');
const manifestPath = path.join(ROOT_DIR, 'app/src/data/dev-manifest.json');

const TARGET_WIDTHS = [480, 960, 1600];

const ALT_MAP = {
  // PhishGuard AI
  'phishguard-ai/LightThemeDashboard.png': 'PhishGuard AI investigation dashboard in Light Theme showing risk stats and recent scans.',
  'phishguard-ai/DarkThemeDashboard.png': 'PhishGuard AI investigation dashboard in Dark Theme for low-glare email inspection.',
  'phishguard-ai/CyberThemeDashboard.png': 'PhishGuard AI Cyberpunk HUD dashboard theme with dark panels and grid styling.',
  'phishguard-ai/OverallEmailScan.png': 'PhishGuard AI risk score overview showing weighted 0 to 100 risk gauge and scan counts.',
  'phishguard-ai/HeadersReport.png': 'PhishGuard AI SPF, DKIM, and DMARC sender header authentication analysis report.',
  'phishguard-ai/UrlsReport.png': 'PhishGuard AI URL risk analysis table listing extracted links and risk flags.',
  'phishguard-ai/AttachmentsReport.png': 'PhishGuard AI email attachment metadata and SHA-256 hash safety report.',
  'phishguard-ai/IOCsReport.png': 'PhishGuard AI IOC extraction view listing domains, IP addresses, and hashes.',
  'phishguard-ai/IOCsreportV2.png': 'PhishGuard AI IOC report with live VirusTotal, AbuseIPDB, URLhaus, and OTX verdict badges.',
  'phishguard-ai/MITREAttachReport.png': 'PhishGuard AI MITRE ATT&CK technique mapping table linking findings to framework IDs.',
  'phishguard-ai/AIVerdict.png': 'PhishGuard AI Groq verdict panel explaining detected email indicators in plain English.',
  // Astra AI
  'astra-ai/Screenshot (246).png': 'Astra AI split-screen authentication and guest developer sandbox entry view.',
  'astra-ai/Screenshot (247).png': 'Astra AI Google OAuth 2.0 sign-in screen.',
  'astra-ai/Screenshot (248).png': 'Astra AI 1-on-1 developer assistant workspace with voice controls and markdown output.',
  'astra-ai/Screenshot (249).png': 'Astra AI collaborative topic channel room showing live presence and @ai bot response.',
  'astra-ai/Screenshot (250).png': 'Astra AI community prompt marketplace with search and forkable developer prompts.',
  'astra-ai/Screenshot (251).png': 'Astra AI contextual memory cards vault storing stack and developer preferences.',
  'astra-ai/Screenshot (252).png': 'Astra AI in-browser sandboxed code playground with console output and AI code audit.',
  'astra-ai/Screenshot (253).png': 'Astra AI personalized learning roadmap view with structured 5-phase milestones.',
  'astra-ai/Screenshot (254).png': 'Astra AI channel coding challenges list with starter templates and timers.',
  'astra-ai/Screenshot (255).png': 'Astra AI automated code evaluation scorecard showing pass/fail feedback.',
  // Website Scanner
  'website-scanner/Img1.png': 'Website Scanner home screen with URL input bar and recent scan score badges.',
  'website-scanner/Img2.png': 'Website Scanner live scan progress stream displaying stage status via Server-Sent Events.',
  'website-scanner/Img3.png': 'Website Scanner audit report overview showing overall score gauge and category breakdowns.',
  'website-scanner/Img4.png': 'Website Scanner SEO, performance, and security comparison bar and donut charts.',
  'website-scanner/Img5.png': 'Website Scanner SEO breakdown showing title, metadata, headings, and detected issues.',
  'website-scanner/Img6.png': 'Website Scanner performance cards displaying Core Web Vitals (FCP, LCP, TBT, CLS, Speed Index).',
  'website-scanner/Img7.png': 'Website Scanner HTTP security headers inspection checklist with pass and fail badges.',
  'website-scanner/Img8.png': 'Website Scanner AI recommendations panel with prioritized code fix suggestions.',
  'website-scanner/Img9.png': 'Website Scanner downloadable client-side PDF scan audit summary report.',
  // ApplyPulse
  'applypulse/ApplyPulse Automation.png': 'ApplyPulse n8n workflow canvas showing Email Classifier, Auto Follow-up, and Weekly Digest flows.',
  // Arogyalink
  'arogyalink/Splash_Screen.jpg': 'Arogyalink Flutter app splash screen.',
  'arogyalink/Patient_Dashboard.jpg': 'Arogyalink patient dashboard showing appointments and health records navigation.',
  'arogyalink/Book_opd_Appointment.jpg': 'Arogyalink screen to book OPD hospital appointments and generate a queue token.',
  'arogyalink/View_Appointment.jpg': 'Arogyalink patient screen showing upcoming and completed appointment details.',
  'arogyalink/Pay_Bills.jpg': 'Arogyalink digital bill payment screen after doctor consultation.',
  'arogyalink/Map_view.jpg': 'Arogyalink Google Maps screen locating registered hospitals nearby.',
  'arogyalink/Hospital_admin_Dashboard.jpg': 'Arogyalink hospital administrator dashboard showing ward beds, doctors, and appointments.',
  'arogyalink/Doctor_Dashboard.jpg': 'Arogyalink doctor dashboard for managing OPD slots, prescriptions, and billing.',
};

async function run() {
  console.log('--- Optimizing Dev Repo Images into WebP Manifest ---');
  fs.mkdirSync(outputDir, { recursive: true });

  const manifest = {};
  if (!fs.existsSync(sourceDir)) {
    console.log('[images:dev] Private source-assets/github-images folder is not present in this repository.');
    console.log('[images:dev] Pre-optimized dev screenshots are already committed under app/public/dev/. Skipping.');
    return;
  }

  const slugs = fs.readdirSync(sourceDir).filter((d) => fs.statSync(path.join(sourceDir, d)).isDirectory());

  for (const slug of slugs) {
    const srcSlugDir = path.join(sourceDir, slug);
    const destSlugDir = path.join(outputDir, slug);
    fs.mkdirSync(destSlugDir, { recursive: true });

    const files = fs.readdirSync(srcSlugDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));

    for (const file of files) {
      const filePath = path.join(srcSlugDir, file);
      const ext = path.extname(file);
      const baseName = path.basename(file, ext);
      const safeBase = baseName.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

      const img = sharp(filePath);
      const meta = await img.metadata();
      const origWidth = meta.width;
      const origHeight = meta.height;
      const aspectRatio = origWidth / origHeight;

      const { dominant } = await img.stats();
      const dominantHex = `#${((1 << 24) + (dominant.r << 16) + (dominant.g << 8) + dominant.b).toString(16).slice(1)}`;

      const placeholderBuffer = await sharp(filePath)
        .resize(24, Math.max(1, Math.round(24 / aspectRatio)), { fit: 'inside' })
        .webp({ quality: 20 })
        .toBuffer();
      const placeholder = `data:image/webp;base64,${placeholderBuffer.toString('base64')}`;

      const availableWidths = TARGET_WIDTHS.filter((w) => w <= origWidth);
      if (availableWidths.length === 0 || !availableWidths.includes(origWidth)) {
        availableWidths.push(origWidth);
      }
      availableWidths.sort((a, b) => a - b);

      const widthMap = {};
      for (const w of availableWidths) {
        const targetHeight = Math.max(1, Math.round(w / aspectRatio));
        const outFileName = `${safeBase}-${w}w.webp`;
        const outPath = path.join(destSlugDir, outFileName);
        await sharp(filePath)
          .resize(w, targetHeight, { fit: 'inside' })
          .webp({ quality: 82, effort: 4 })
          .toFile(outPath);
        widthMap[w] = `/dev/${slug}/${outFileName}`;
      }

      const defaultSrc = widthMap[availableWidths[availableWidths.length - 1]];
      const srcset = availableWidths.map((w) => `${widthMap[w]} ${w}w`).join(', ');
      const id = `dev-${slug}-${safeBase}`;
      const relKey = `${slug}/${file}`;

      manifest[id] = {
        id,
        project: slug,
        src: defaultSrc,
        srcset,
        widthMap,
        availableWidths,
        width: origWidth,
        height: origHeight,
        aspectRatio: Number(aspectRatio.toFixed(4)),
        dominantColor: dominantHex,
        placeholder,
        alt: ALT_MAP[relKey] || `${slug} application screen capture`,
      };
      console.log(`  [Dev WebP] ${relKey} -> ${availableWidths.join('/')}w (${origWidth}x${origHeight})`);
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`\nDev manifest written to ${manifestPath} (${Object.keys(manifest).length} images).`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
