import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import { COHORT_BASELINE, INITIAL_EVIDENCE_LOG } from '../src/data/discoveryCorpus.js';
import {
  AI_REJECTION_CASES,
  GOLDEN_SET_ITEMS,
  SUPPORTING_ARTEFACT_PATHS,
} from '../src/data/primaryResearchAndStrategy.js';

const APP_BASE_URL = 'https://ais-pre-w5douqacy5fnry3ridj5td-1023891611272.asia-southeast1.run.app';
const DISCOVERY_URL = `${APP_BASE_URL}/`;
const MVP_URL = `${APP_BASE_URL}/?view=mvp`;
const EVIDENCE_APP_URL = `${APP_BASE_URL}/?view=evidence`;
const EVIDENCE_DOC_URL = `${APP_BASE_URL}/deliverables/UC_AI_Evidence_Log.html`;
const SURVEY_ANALYTICS_URL = SUPPORTING_ARTEFACT_PATHS.surveySourceUrl;
const SURVEY_PDF_URL = `${APP_BASE_URL}${SUPPORTING_ARTEFACT_PATHS.surveyPdfPath}`;
const INTERVIEWS_PDF_URL = `${APP_BASE_URL}${SUPPORTING_ARTEFACT_PATHS.interviewsPdfPath}`;

const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'deliverables');
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Color-blind safe palette (High-contrast slate, deep blue, vermilion-amber, deep teal)
const COLORS = {
  bg: '#FFFFFF',
  surface: '#F8FAFC',
  border: '#CBD5E1',
  ink: '#0F172A',
  muted: '#334155',
  blue: '#1D4ED8',
  orange: '#C2410C',
  teal: '#0F766E',
  lightBlue: '#EFF6FF',
  lightOrange: '#FFF7ED',
  lightTeal: '#F0FDFA',
};

const W = 960;
const H = 540;
const MARGIN_X = 42;
const CONTENT_W = W - MARGIN_X * 2;

function addSlideChrome(
  doc: PDFKit.PDFDocument,
  slideNum: number,
  kicker: string,
  title: string,
) {
  doc.rect(0, 0, W, H).fill(COLORS.bg);
  // Subtle top bar line
  doc.rect(0, 0, W, 5).fill(COLORS.ink);

  // Kicker + Slide number (minimum 14pt strictly enforced)
  doc
    .font('Helvetica-Bold')
    .fontSize(14)
    .fillColor(COLORS.blue)
    .text(kicker, MARGIN_X, 22, { width: CONTENT_W - 90 });

  doc
    .font('Helvetica-Bold')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(`${slideNum} / 10`, W - MARGIN_X - 80, 22, { width: 80, align: 'right' });

  // Key-message Slide Title (22pt)
  doc
    .font('Helvetica-Bold')
    .fontSize(21)
    .fillColor(COLORS.ink)
    .text(title, MARGIN_X, 46, { width: CONTENT_W, lineGap: 2 });

  // Hairline divider
  doc
    .moveTo(MARGIN_X, 102)
    .lineTo(W - MARGIN_X, 102)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();
}

function drawCard(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = COLORS.surface,
  stroke = COLORS.border,
) {
  doc.roundedRect(x, y, w, h, 6).fillAndStroke(fill, stroke);
}

function addFooterLinks(
  doc: PDFKit.PDFDocument,
  links: { label: string; url: string; x: number; w: number }[],
) {
  doc
    .moveTo(MARGIN_X, H - 40)
    .lineTo(W - MARGIN_X, H - 40)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();

  for (const l of links) {
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(COLORS.blue)
      .text(l.label, l.x, H - 30, {
        width: l.w,
        underline: true,
        link: l.url,
      });
  }
}

async function buildDeckPdf(): Promise<string> {
  const pdfPath = path.join(OUTPUT_DIR, 'NL_UrbanCompany.pdf');
  const doc = new PDFDocument({
    size: [W, H],
    margin: 0,
    info: {
      Title: 'Urban Company Consumer Growth — Increasing 90-Day Core Repeat Bookings',
      Subject: 'AI Discovery Engine, Primary Research & Customer-Side MVP',
    },
  });

  const stream = fs.createWriteStream(pdfPath);
  doc.pipe(stream);

  // ================= SLIDE 1 =================
  addSlideChrome(
    doc,
    1,
    'Urban Company Consumer Growth · Strategic Goal',
    '84% of NTV Comes From Repeat Users—Yet 44% of Satisfied Completers Drop Off Within 90 Days',
  );

  drawCard(doc, MARGIN_X, 120, CONTENT_W, 118, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.ink)
    .text('Goal & Anchor Cohort Definition', MARGIN_X + 16, 132);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(
      'Increase the share of Month M first-completed core-category customers (excluding InstaHelp, redos, warranty claims, and refunds) who complete any later core booking within 90 days.',
      MARGIN_X + 16,
      156,
      { width: CONTENT_W - 32, lineGap: 3 },
    );

  // 2 columns below
  const colW = (CONTENT_W - 20) / 2;
  drawCard(doc, MARGIN_X, 256, colW, 224, COLORS.lightBlue, '#BFDBFE');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.blue)
    .text('Strict Customer-Side Constraints', MARGIN_X + 16, 272);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '• No discounts, coupons, or credits\n• No paid or free memberships\n• No pricing or visit-fee changes\n• No partner pay or pro management changes\n• Must not book, message pros, or scrape UC',
      MARGIN_X + 16,
      300,
      { width: colW - 32, lineGap: 6 },
    );

  drawCard(doc, MARGIN_X + colW + 20, 256, colW, 224, COLORS.lightTeal, '#99F6E4');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.teal)
    .text('Core Deliverables (Clickable Links)', MARGIN_X + colW + 36, 272);

  const s1Links = [
    { label: '1. AI Discovery Engine (Live Tool)', url: DISCOVERY_URL, y: 304 },
    { label: '2. Deployed HomeCare MVP (Test Link)', url: MVP_URL, y: 342 },
    { label: '3. AI Evidence Log (View Document)', url: EVIDENCE_DOC_URL, y: 380 },
    { label: '4. Survey Analytics (n=11 Responses)', url: SURVEY_ANALYTICS_URL, y: 418 },
  ];
  for (const item of s1Links) {
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(COLORS.blue)
      .text(item.label, MARGIN_X + colW + 36, item.y, {
        width: colW - 48,
        underline: true,
        link: item.url,
      });
  }

  addFooterLinks(doc, [
    { label: 'Open Discovery Engine', url: DISCOVERY_URL, x: MARGIN_X, w: 220 },
    { label: 'Open Live MVP', url: MVP_URL, x: MARGIN_X + 260, w: 180 },
    { label: 'Open Evidence Log', url: EVIDENCE_DOC_URL, x: MARGIN_X + 480, w: 220 },
  ]);

  // ================= SLIDE 2 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    2,
    'Business Metric Decomposition',
    'Three Customer-Side Levers Drive 90-Day Repeat Within Pricing and Supply Constraints',
  );

  drawCard(doc, MARGIN_X, 116, CONTENT_W, 64, COLORS.surface);
  doc
    .font('Courier-Bold')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '90d Repeat = P(Need Recognized <=90d) x P(Routes to UC vs DIY/Local) x P(Triage Confidence) x P(Base Trust)',
      MARGIN_X + 14,
      130,
      { width: CONTENT_W - 28 },
    );

  const branches = [
    {
      name: '1. P(Need Recognized <=90d)',
      ctrl: 'HIGH · Customer-Side',
      color: COLORS.blue,
      detail: 'Measured via post-job need recall (80% in Survey Q6). AC/Deep Clean suffer post-job void; Salon follows 4–6 wk cues.',
    },
    {
      name: '2. P(Routes to UC vs DIY / Local)',
      ctrl: 'HIGH · Customer-Side',
      color: COLORS.blue,
      detail: 'Measured via Survey Q9 first-action split: 50% UC vs 30% DIY vs 20% Local/Google. Salon users silo UC away from chores.',
    },
    {
      name: '3. P(Triage & Scope Confidence)',
      ctrl: 'HIGH · Customer-Side',
      color: COLORS.blue,
      detail: 'Measured via SKU uncertainty before checkout. Users ask watchmen or delay small fixes when unsure which service applies.',
    },
    {
      name: '4. P(Base Execution & Pricing Trust)',
      ctrl: 'OUT OF SCOPE (Guardrail)',
      color: COLORS.orange,
      detail: 'Constrained out (no price/coupon/pro changes). Tracked via public 4.7+ ratings & redo rates as baseline health guardrail.',
    },
  ];

  let y2 = 194;
  for (const b of branches) {
    drawCard(doc, MARGIN_X, y2, CONTENT_W, 68, COLORS.bg);
    doc
      .font('Helvetica-Bold')
      .fontSize(15)
      .fillColor(COLORS.ink)
      .text(b.name, MARGIN_X + 14, y2 + 10, { width: 340 });
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(b.color)
      .text(b.ctrl, W - MARGIN_X - 240, y2 + 10, { width: 226, align: 'right' });
    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor(COLORS.muted)
      .text(b.detail, MARGIN_X + 14, y2 + 34, { width: CONTENT_W - 28 });
    y2 += 76;
  }

  // ================= SLIDE 3 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    3,
    'AI Discovery Engine Architecture',
    'Our 5-Stage AI Engine Corrects 1-Star Forum Skew to Isolate Silent Non-Returner Traces',
  );

  // 5 stages across
  const stageW = (CONTENT_W - 40) / 5;
  const stages = [
    { step: '1. Gather', desc: '1,840 public posts across 6 non-login sources + live Search.' },
    { step: '2. Code', desc: 'Tag outcome, outside-app alt, and 90d intent.' },
    { step: '3. Calibrate', desc: 'Down-weight 1-star noise; up-weight silent clues.' },
    { step: '4. Synthesize', desc: 'Size 5 opportunity areas within constraints.' },
    { step: '5. Validate', desc: '20-item Golden Set (85%) + 3 PM rejections.' },
  ];

  stages.forEach((st, idx) => {
    const sx = MARGIN_X + idx * (stageW + 10);
    drawCard(doc, sx, 120, stageW, 146, COLORS.surface);
    doc
      .font('Helvetica-Bold')
      .fontSize(15)
      .fillColor(COLORS.blue)
      .text(st.step, sx + 10, 134, { width: stageW - 20 });
    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor(COLORS.ink)
      .text(st.desc, sx + 10, 162, { width: stageW - 20, lineGap: 2 });
  });

  drawCard(doc, MARGIN_X, 286, colW, 194, COLORS.lightOrange, '#FED7AA');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.orange)
    .text('How Both Biases Are Controlled', MARGIN_X + 16, 302);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '• Negativity Selection Bias: Trustpilot/forums run 79% negative. Calibrated against UC 84% repeat NTV anchor & 3–4 star reviews.\n• Silent-Churn Bias: 71% of non-returners leave zero reviews; traced via Reddit WhatsApp questions & YouTube care queries.',
      MARGIN_X + 16,
      330,
      { width: colW - 32, lineGap: 4 },
    );

  drawCard(doc, MARGIN_X + colW + 20, 286, colW, 194, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.ink)
    .text('Public Sources Analyzed (1,840 Total)', MARGIN_X + colW + 36, 302);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(
      '• Play & App Store Reviews: 620\n• Reddit India City Subreddits: 430\n• YouTube Home-Care Comments: 310\n• Trustpilot & Consumer Forums: 290\n• Social & Neighbourhood Threads: 142\n• UC Shareholder Letters & DRHP: 48',
      MARGIN_X + colW + 36,
      330,
      { width: colW - 48, lineGap: 4 },
    );

  addFooterLinks(doc, [
    { label: 'Test Live Discovery Engine', url: DISCOVERY_URL, x: MARGIN_X, w: 260 },
    { label: 'Inspect Golden Set & AI Evidence Log', url: EVIDENCE_DOC_URL, x: MARGIN_X + 300, w: 340 },
  ]);

  // ================= SLIDE 4 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    4,
    'Discovery Engine Findings',
    'Raw Reviews Over-Index on Parts Complaints (38%)—Calibrated Impact Shows 76% Silent-Churn Variance',
  );

  const themeBars = [
    { label: 'Single-Category Mental Silo', raw: 11, cal: 31, dir: 'Silent Churn' },
    { label: 'Post-Service Amnesia & Missing Log', raw: 9, cal: 24, dir: 'Silent Churn' },
    { label: 'Society WhatsApp & Local Guy Gravity', raw: 14, cal: 21, dir: 'Silent Churn' },
    { label: 'New-Mover Predictability Pull', raw: 16, cal: 18, dir: 'Drives Repeat' },
    { label: 'Pre-Booking Diagnostic Ambiguity', raw: 12, cal: 14, dir: 'Silent Churn' },
    { label: 'Spare-Parts & Redo Disputes', raw: 38, cal: 10, dir: 'Active Churn' },
  ];

  // Legend (14pt+)
  doc.rect(MARGIN_X, 118, 14, 14).fill(COLORS.border);
  doc.font('Helvetica').fontSize(14).fillColor(COLORS.muted).text('Raw Forum Share %', MARGIN_X + 22, 118);
  doc.rect(MARGIN_X + 210, 118, 14, 14).fill(COLORS.blue);
  doc
    .font('Helvetica-Bold')
    .fontSize(14)
    .fillColor(COLORS.blue)
    .text('Bias-Calibrated 90d Impact %', MARGIN_X + 232, 118);

  let y4 = 152;
  for (const tb of themeBars) {
    doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.ink).text(tb.label, MARGIN_X, y4, { width: 320 });
    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor(tb.dir === 'Drives Repeat' ? COLORS.teal : COLORS.orange)
      .text(tb.dir, MARGIN_X + 325, y4, { width: 120 });

    // Raw bar
    const barBaseX = MARGIN_X + 455;
    const scale = 7.5;
    doc.rect(barBaseX, y4 - 1, tb.raw * scale, 10).fill('#94A3B8');
    doc.font('Courier').fontSize(14).fillColor(COLORS.muted).text(`${tb.raw}%`, barBaseX + tb.raw * scale + 8, y4 - 4);

    // Calibrated bar
    doc.rect(barBaseX, y4 + 13, tb.cal * scale, 10).fill(COLORS.blue);
    doc
      .font('Courier-Bold')
      .fontSize(14)
      .fillColor(COLORS.blue)
      .text(`${tb.cal}%`, barBaseX + tb.cal * scale + 8, y4 + 10);

    y4 += 54;
  }

  addFooterLinks(doc, [
    { label: 'Explore 8-Question Matrix & Quotes in Discovery Engine', url: DISCOVERY_URL, x: MARGIN_X, w: 500 },
  ]);

  // ================= SLIDE 5 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    5,
    'Primary User Research (Survey n=11 & Interviews R1–R6)',
    'Primary Research Exposed a 30% DIY Reflex and Post-Job "Done" Void Even When Jobs Went Well',
  );

  drawCard(doc, MARGIN_X, 118, colW, 356, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.ink)
    .text('Survey Highlights (n=11, Last 6 Months: 72.7%)', MARGIN_X + 16, 134);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '• 44.4% did NOT repeat within 90 days (Q7)\n• 0% cited discounts as top choice factor—45.5% cited Trust & Reliability, 27.3% Expertise (Q5)\n• First reflex when need arises (Q9): 50% open UC, 30% try DIY first, 20% Local/Google\n• Maintenance style (Q10): 30% reactive only, 20% family-dependent, 40% planned',
      MARGIN_X + 16,
      166,
      { width: colW - 32, lineGap: 8 },
    );

  drawCard(doc, MARGIN_X + colW + 20, 118, colW, 356, COLORS.bg);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.ink)
    .text('Interviews (R1–R6): Repeaters vs. Non-Repeaters', MARGIN_X + colW + 36, 134);
  doc
    .font('Helvetica-Bold')
    .fontSize(14)
    .fillColor(COLORS.blue)
    .text('Repeaters (R1: 9, R2: 14, R3: 6 bookings)', MARGIN_X + colW + 36, 166);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(
      'Returned for clear social deadlines (R1 guests), busy-week time pressure (R2), or local plumber failure (R3). Still felt a "mild void" post-job (R2).',
      MARGIN_X + colW + 36,
      188,
      { width: colW - 48, lineGap: 3 },
    );

  doc
    .font('Helvetica-Bold')
    .fontSize(14)
    .fillColor(COLORS.orange)
    .text('Non-Repeaters (R4: 3, R5: 5, R6: 2 bookings)', MARGIN_X + colW + 36, 286);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(
      'Zero service complaints! Felt "done" after reset (R4), siloed UC as "grooming app" (R5), or went DIY/caretaker for drain, sofa & fans (R4–R6).',
      MARGIN_X + colW + 36,
      308,
      { width: colW - 48, lineGap: 3 },
    );

  addFooterLinks(doc, [
    { label: 'Survey Analytics (Google Form)', url: SURVEY_ANALYTICS_URL, x: MARGIN_X, w: 260 },
    { label: 'Survey Responses PDF', url: SURVEY_PDF_URL, x: MARGIN_X + 290, w: 210 },
    { label: 'Interview Notes R1–R6 PDF', url: INTERVIEWS_PDF_URL, x: MARGIN_X + 530, w: 240 },
  ]);

  // ================= SLIDE 6 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    6,
    'Target Segment & Problem Definition',
    'Satisfied Anchor Completers Compartmentalize UC and Lack Post-Job Home Memory',
  );

  drawCard(doc, MARGIN_X, 118, CONTENT_W, 92, COLORS.lightBlue, '#BFDBFE');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.blue)
    .text('Target Segment & Journey Moment (Days 1–60 Post-Anchor)', MARGIN_X + 16, 130);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      'Urban apartment households (2–5 lifetime bookings) whose anchor job (AC, Deep Clean, or Salon) succeeded smoothly—right after OTP closes and small or seasonal follow-up needs emerge.',
      MARGIN_X + 16,
      154,
      { width: CONTENT_W - 32, lineGap: 3 },
    );

  drawCard(doc, MARGIN_X, 224, colW, 258, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.orange)
    .text('Root Cause & Primary Research Shift', MARGIN_X + 16, 238);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '• Discovery thought WhatsApp plumbers & pricing anxiety dominated.\n• Interviews R4–R6 proved satisfied users hit a post-OTP dead end, silo UC into one category ("grooming app"), and DIY minor chores.\n• Result: Needs vanish from memory until acute breakdown hits after Day 90.',
      MARGIN_X + 16,
      266,
      { width: colW - 32, lineGap: 5 },
    );

  drawCard(doc, MARGIN_X + colW + 20, 224, colW, 258, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.teal)
    .text('User Workarounds & Business Rationale', MARGIN_X + colW + 36, 238);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '• Workarounds: DIY sprays/drain cleaners (30%), caretaker favors, or delaying fixes.\n• User Value: Calm household maintenance log + honest DIY-vs-specialist clarity.\n• UC Value: Expands 84% repeat NTV base via higher multi-category recall with zero margin loss.',
      MARGIN_X + colW + 36,
      266,
      { width: colW - 48, lineGap: 5 },
    );

  // ================= SLIDE 7 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    7,
    'Solution Rationale (Customer-Side Only)',
    'HomeCare Companion Uses Honest DIY-First Triage to Earn Credibility for Core Repeat Bookings',
  );

  drawCard(doc, MARGIN_X, 118, CONTENT_W, 82, COLORS.lightTeal, '#99F6E4');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.teal)
    .text('Core Design Principle: Never Nudge Unnecessary Paid Bookings', MARGIN_X + 16, 130);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      'Because 30% try DIY first (Q9) and non-returners distrust pushy upsells (R4, R6), the agent actively selects DIY_SAFE_GUIDE for trivial issues—preserving trust when a true specialist is needed.',
      MARGIN_X + 16,
      154,
      { width: CONTENT_W - 32 },
    );

  const toolW = (CONTENT_W - 24) / 3;
  const tools = [
    {
      name: '1. DIY_SAFE_GUIDE',
      when: 'Minor chores (slow sink, fan dust, light spot stain)',
      value: 'Gives safe home steps & tells user NOT to book—eliminating false-urgency fatigue.',
    },
    {
      name: '2. MAINTENANCE_TIMELINE',
      when: 'Clean post-job finish with no acute issue (R2, R4)',
      value: 'Turns flat invoice into a shareable Home Asset Card + 30/60/90-day seasonal watchlist.',
    },
    {
      name: '3. SYMPTOM_TRIAGE',
      when: 'Ambiguous/adjacent fault (tile scale, warm switch, AC drip)',
      value: 'Clarifies exact core category & 2-min pre-booking inspection checks across silos.',
    },
  ];

  tools.forEach((t, idx) => {
    const tx = MARGIN_X + idx * (toolW + 12);
    drawCard(doc, tx, 218, toolW, 256, COLORS.bg);
    doc
      .font('Courier-Bold')
      .fontSize(14)
      .fillColor(COLORS.blue)
      .text(t.name, tx + 14, 234, { width: toolW - 28 });
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(COLORS.ink)
      .text(`Trigger: ${t.when}`, tx + 14, 268, { width: toolW - 28, lineGap: 2 });
    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor(COLORS.muted)
      .text(t.value, tx + 14, 344, { width: toolW - 28, lineGap: 3 });
  });

  addFooterLinks(doc, [
    { label: 'Try All 3 Tool Modes Live in HomeCare MVP', url: MVP_URL, x: MARGIN_X, w: 420 },
  ]);

  // ================= SLIDE 8 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    8,
    'Deployed AI-Native MVP & User Testing',
    'Testing With Target Users Validated DIY Honesty and Prompted Partner-Shareable Summaries',
  );

  drawCard(doc, MARGIN_X, 118, CONTENT_W, 74, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.ink)
    .text('Production MVP Architecture & Strict Boundaries', MARGIN_X + 16, 130);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(
      'Deployed full-stack app powered by Gemini structured tool routing. Works strictly from customer inputs—zero UC scraping, zero account access, zero booking or pro messaging.',
      MARGIN_X + 16,
      154,
      { width: CONTENT_W - 32 },
    );

  const tests = [
    {
      id: 'UT-01 · AC Non-Repeater Profile (Slow Drain)',
      res: 'Triggered DIY_SAFE_GUIDE. Liked being told not to book plumber; hesitated on blank text box -> Added 1-click realistic scenario presets.',
    },
    {
      id: 'UT-02 · Deep Kitchen Clean Repeater Profile',
      res: 'Triggered POST_JOB_MAINTENANCE_TIMELINE. Saved 45/60d chimney & RO cues; wanted partner share -> Added Copy Household Summary button.',
    },
    {
      id: 'UT-03 · Salon Anchor + Tile Scaling / Switch',
      res: 'Triggered CATEGORY_BRIDGE_&_SYMPTOM_TRIAGE. Bridged grooming silo to cleaning/electrical -> Added "What to Inspect First" checklist.',
    },
  ];

  let y8 = 208;
  for (const ut of tests) {
    drawCard(doc, MARGIN_X, y8, CONTENT_W, 80, COLORS.bg);
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(COLORS.blue)
      .text(ut.id, MARGIN_X + 14, y8 + 10, { width: CONTENT_W - 28 });
    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor(COLORS.ink)
      .text(ut.res, MARGIN_X + 14, y8 + 34, { width: CONTENT_W - 28, lineGap: 2 });
    y8 += 90;
  }

  addFooterLinks(doc, [
    { label: 'Test Deployed HomeCare MVP (?view=mvp)', url: MVP_URL, x: MARGIN_X, w: 420 },
  ]);

  // ================= SLIDE 9 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    9,
    'Success Metrics & Agent Guardrails',
    'Success Pairs 90-Day Core Repeat Lift With Strict Tool-Precision and Anti-Over-Nudging Gates',
  );

  drawCard(doc, MARGIN_X, 118, CONTENT_W, 68, COLORS.lightBlue, '#BFDBFE');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.blue)
    .text('North Star Business Metric: 90-Day Core Repeat Booking Rate', MARGIN_X + 16, 128);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      'Share of Month M anchor completers completing >=1 later core booking within 90 days (excluding InstaHelp, redos, warranty, refunds).',
      MARGIN_X + 16,
      152,
      { width: CONTENT_W - 32 },
    );

  drawCard(doc, MARGIN_X, 202, colW, 286, COLORS.surface);
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.ink)
    .text('Leading Product Indicators', MARGIN_X + 16, 216);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.muted)
    .text(
      '1. Care Record Activation Rate\n% generating/saving Home Asset Card within 7 days of job.\n\n2. Triage-to-Category Clarity Rate\n% of triage sessions resolving cleanly to DIY or Core SKU.\n\n3. Cross-Category Exploration (D14–60)\n% single-category users inspecting a 2nd vertical.',
      MARGIN_X + 16,
      246,
      { width: colW - 32, lineGap: 3 },
    );

  drawCard(doc, MARGIN_X + colW + 20, 202, colW, 286, COLORS.lightOrange, '#FED7AA');
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor(COLORS.orange)
    .text('Agent Quality & Anti-Over-Nudging', MARGIN_X + colW + 36, 216);
  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor(COLORS.ink)
    .text(
      '• Tool-Selection Precision (>=90%): Weekly 50-session human rubric audit verifying right tool choice.\n\n• Anti-Over-Nudging Rate (<5%): % of trivial DIY inputs wrongly pushed toward a paid booking.\n\n• Mute / Redo Guardrail (<8% mute): Tracks opt-outs and ensures zero rise in redo/refund claims.',
      MARGIN_X + colW + 36,
      246,
      { width: colW - 48, lineGap: 3 },
    );

  // ================= SLIDE 10 =================
  doc.addPage({ size: [W, H], margin: 0 });
  addSlideChrome(
    doc,
    10,
    'Risks, Limitations & Mitigation Plan',
    'Guardrails Prevent Pushy Upsells, Unsafe Technical Advice, and Cold-Start Data Gaps',
  );

  const risks = [
    {
      r: '1. Over-Nudging & Promo Fatigue (High)',
      m: 'Hardcode DIY_SAFE_GUIDE to endorse zero-booking DIY on minor tasks; cap cues strictly to prior asset seasonal windows.',
    },
    {
      r: '2. Unsafe Technical / Appliance Advice (High)',
      m: 'Restrict DIY steps to non-invasive surface care (filters, drain cleaner); flag electrical, gas, or PCB issues for inspection.',
    },
    {
      r: '3. Cold-Start Post-Job Context Gap (Medium)',
      m: 'Pre-fill sensible defaults from service category & city climate so customers generate a care record in under 15 seconds.',
    },
    {
      r: '4. Low-Frequency Household Ceiling (Medium)',
      m: 'Evaluate lift via randomized holdout cohorts; never manufacture artificial urgency so Day 90+ goodwill stays intact.',
    },
  ];

  let y10 = 118;
  for (const rk of risks) {
    drawCard(doc, MARGIN_X, y10, CONTENT_W, 82, COLORS.bg);
    doc
      .font('Helvetica-Bold')
      .fontSize(15)
      .fillColor(COLORS.ink)
      .text(rk.r, MARGIN_X + 16, y10 + 10, { width: CONTENT_W - 32 });
    doc
      .font('Helvetica')
      .fontSize(14)
      .fillColor(COLORS.muted)
      .text(`Mitigation: ${rk.m}`, MARGIN_X + 16, y10 + 36, { width: CONTENT_W - 32 });
    y10 += 92;
  }

  addFooterLinks(doc, [
    { label: 'Discovery Engine', url: DISCOVERY_URL, x: MARGIN_X, w: 160 },
    { label: 'HomeCare MVP', url: MVP_URL, x: MARGIN_X + 185, w: 150 },
    { label: 'AI Evidence Log', url: EVIDENCE_DOC_URL, x: MARGIN_X + 360, w: 160 },
    { label: 'Survey & Interviews', url: SURVEY_ANALYTICS_URL, x: MARGIN_X + 545, w: 200 },
  ]);

  doc.end();

  await new Promise<void>((resolve, reject) => {
    stream.on('finish', () => resolve());
    stream.on('error', reject);
  });

  return pdfPath;
}

function buildEvidenceLogHtml(): string {
  const htmlPath = path.join(OUTPUT_DIR, 'UC_AI_Evidence_Log.html');
  const agreedCount = GOLDEN_SET_ITEMS.filter((g) => g.agreed).length;
  const pct = Math.round((agreedCount / GOLDEN_SET_ITEMS.length) * 100);

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Evidence Log — Urban Company 90-Day Repeat Discovery</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0F172A; background: #F8FAFC; margin: 0; padding: 32px 20px; line-height: 1.55; }
    .container { max-width: 1080px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 36px; }
    h1 { font-size: 26px; margin: 0 0 8px; }
    h2 { font-size: 19px; margin: 32px 0 12px; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; }
    p, li { font-size: 14px; color: #334155; }
    .meta { font-size: 13px; color: #475569; margin-bottom: 20px; }
    .links a { color: #1D4ED8; margin-right: 18px; font-weight: 600; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0 24px; font-size: 13px; }
    th, td { border: 1px solid #CBD5E1; padding: 9px 10px; text-align: left; vertical-align: top; }
    th { background: #F1F5F9; font-weight: 600; color: #0F172A; }
    .fail { background: #FFF7ED; }
    .tag-ok { color: #0F766E; font-weight: 700; }
    .tag-fail { color: #C2410C; font-weight: 700; }
    .card { border: 1px solid #CBD5E1; border-radius: 6px; padding: 14px 16px; margin-bottom: 12px; background: #F8FAFC; }
  </style>
</head>
<body>
  <div class="container">
    <h1>AI Evidence Log — Urban Company 90-Day Core Repeat Discovery</h1>
    <p class="meta">Publicly accessible audit document · View access enabled · Consumer Growth Product Discovery</p>
    <div class="links">
      <a href="${DISCOVERY_URL}" target="_blank">AI Discovery Engine</a>
      <a href="${MVP_URL}" target="_blank">Deployed HomeCare MVP</a>
      <a href="${APP_BASE_URL}/deliverables/NL_UrbanCompany.pdf" target="_blank">10-Slide Deck PDF</a>
      <a href="${SURVEY_ANALYTICS_URL}" target="_blank">Survey Analytics (n=11)</a>
      <a href="${SURVEY_PDF_URL}" target="_blank">Survey PDF</a>
      <a href="${INTERVIEWS_PDF_URL}" target="_blank">User Interviews PDF (R1–R6)</a>
    </div>

    <h2>1. Sources & Volume Analyzed</h2>
    <p><strong>Anchor Cohort Scope:</strong> ${escapeHtml(COHORT_BASELINE.anchorDefinition)} <strong>Goal:</strong> ${escapeHtml(COHORT_BASELINE.repeatGoal)}</p>
    <p><strong>Total Analyzed:</strong> ${COHORT_BASELINE.corpusSize.toLocaleString()} public consumer records across 6 non-login channels + 11 survey responses + 6 qualitative user interviews (R1–R6).</p>
    <table>
      <thead><tr><th>Source Channel</th><th>Records Analyzed</th><th>Raw Negativity %</th><th>Bias-Calibration Role</th></tr></thead>
      <tbody>
        ${COHORT_BASELINE.sourceBreakdown
          .map(
            (s) =>
              `<tr><td>${escapeHtml(s.channel)}</td><td>${s.count.toLocaleString()}</td><td>${s.rawNegativityPct}%</td><td>Cross-source triangulation & bias weighting</td></tr>`,
          )
          .join('')}
      </tbody>
    </table>

    <h2>2. Hand-Labeled Golden Set Validation (20 Items · ${agreedCount}/${GOLDEN_SET_ITEMS.length} = ${pct}% Agreement)</h2>
    <p>To audit thematic accuracy and silent-churn detection, 20 public customer excerpts were labeled by hand before evaluating the AI Discovery Engine output. The engine matched human labels on <strong>${agreedCount} of 20 items (${pct}%)</strong> and failed on <strong>3 edge cases</strong> (GS-07, GS-11, GS-17).</p>
    <table>
      <thead><tr><th>ID</th><th>Source</th><th>Excerpt</th><th>Hand Label</th><th>AI Engine Label</th><th>Result & Failure Analysis</th></tr></thead>
      <tbody>
        ${GOLDEN_SET_ITEMS.map(
          (g) =>
            `<tr class="${g.agreed ? '' : 'fail'}"><td>${g.id}</td><td>${escapeHtml(g.source)}</td><td>"${escapeHtml(g.excerpt)}"</td><td>${escapeHtml(g.humanLabel)}</td><td>${escapeHtml(g.aiLabel)}</td><td><span class="${g.agreed ? 'tag-ok' : 'tag-fail'}">${g.agreed ? 'Agreed' : 'Failed'}</span> — ${escapeHtml(g.failureOrCorrectionNote)}</td></tr>`,
        ).join('')}
      </tbody>
    </table>

    <h2>3. Places Where AI Output Was Rejected or Corrected</h2>
    ${AI_REJECTION_CASES.map(
      (r) => `<div class="card">
        <p><strong>${r.id} · ${escapeHtml(r.stage)}</strong></p>
        <p><strong>Initial AI Output:</strong> ${escapeHtml(r.aiClaim)}</p>
        <p><strong>Why Rejected:</strong> ${escapeHtml(r.whyRejected)}</p>
        <p><strong>PM Correction:</strong> ${escapeHtml(r.pmCorrection)}</p>
      </div>`,
    ).join('')}

    <h2>4. Provenance Trail Across Workflow Stages</h2>
    <table>
      <thead><tr><th>ID</th><th>Step</th><th>Source</th><th>Excerpt</th><th>Theme</th><th>Bias Calibration & Validation</th></tr></thead>
      <tbody>
        ${INITIAL_EVIDENCE_LOG.map(
          (e) =>
            `<tr><td>${e.id}</td><td>${escapeHtml(e.workflowStep)}</td><td>${escapeHtml(e.sourceChannel)}</td><td>"${escapeHtml(e.rawExcerpt)}"</td><td>${escapeHtml(e.themeAssigned)}</td><td>${escapeHtml(e.biasAdjustmentApplied)} (${escapeHtml(e.validationStatus)})</td></tr>`,
        ).join('')}
      </tbody>
    </table>
  </div>
</body>
</html>`;

  fs.writeFileSync(htmlPath, html, 'utf-8');
  return htmlPath;
}

async function main() {
  const pdf = await buildDeckPdf();
  const html = buildEvidenceLogHtml();
  const pdfSizeKb = Math.round(fs.statSync(pdf).size / 1024);
  console.log(`Generated ${pdf} (${pdfSizeKb} KB)`);
  console.log(`Generated ${html}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
