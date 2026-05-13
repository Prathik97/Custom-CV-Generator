import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  UnderlineType,
  ExternalHyperlink,
  convertInchesToTwip
} from 'docx';
import { saveAs } from 'file-saver';

const COLORS = {
  name: '1A1A1A',
  accent: '2B5CE6',
  sectionHeading: '1A1A1A',
  divider: 'CCCCCC',
  body: '333333',
  muted: '666666'
};

const FONTS = {
  heading: 'Calibri',
  body: 'Calibri'
};

const dividerParagraph = () =>
  new Paragraph({
    border: { bottom: { color: COLORS.divider, style: BorderStyle.SINGLE, size: 6 } },
    spacing: { before: 40, after: 80 }
  });

const sectionHeading = (text) =>
  new Paragraph({
    children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 22, font: FONTS.heading, color: COLORS.sectionHeading })],
    spacing: { before: 240, after: 80 },
    border: { bottom: { color: COLORS.divider, style: BorderStyle.SINGLE, size: 4 } }
  });

const bulletParagraph = (text) =>
  new Paragraph({
    children: [new TextRun({ text, size: 20, font: FONTS.body, color: COLORS.body })],
    bullet: { level: 0 },
    spacing: { before: 40, after: 40 }
  });

export const generateDocx = async (cv) => {
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '');
  const safeTitle = (cv.metadata?.jdTitle || 'Role').replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
  const fileName = `Prathik_Kumar_CV_${safeTitle}_${dateStr}.docx`;

  const children = [];

  // ── NAME ──────────────────────────────────────────────────────────────────
  children.push(
    new Paragraph({
      children: [new TextRun({ text: cv.name, bold: true, size: 36, font: FONTS.heading, color: COLORS.name })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 60 }
    })
  );

  // ── CONTACT LINE ──────────────────────────────────────────────────────────
  const contactParts = [
    cv.contact.email,
    cv.contact.phone,
    'LinkedIn',
    'Portfolio'
  ];
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: cv.contact.email, size: 18, font: FONTS.body, color: COLORS.muted }),
        new TextRun({ text: '  |  ', size: 18, color: COLORS.muted }),
        new TextRun({ text: cv.contact.phone, size: 18, font: FONTS.body, color: COLORS.muted }),
        new TextRun({ text: '  |  ', size: 18, color: COLORS.muted }),
        new ExternalHyperlink({
          link: cv.contact.linkedin,
          children: [new TextRun({ text: 'LinkedIn', size: 18, font: FONTS.body, color: COLORS.accent, underline: { type: UnderlineType.SINGLE } })]
        }),
        new TextRun({ text: '  |  ', size: 18, color: COLORS.muted }),
        new ExternalHyperlink({
          link: cv.contact.portfolio,
          children: [new TextRun({ text: 'Portfolio', size: 18, font: FONTS.body, color: COLORS.accent, underline: { type: UnderlineType.SINGLE } })]
        })
      ],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 120 }
    })
  );

  // ── SUMMARY ───────────────────────────────────────────────────────────────
  children.push(sectionHeading('Summary'));
  children.push(
    new Paragraph({
      children: [new TextRun({ text: cv.summary, size: 20, font: FONTS.body, color: COLORS.body })],
      spacing: { before: 80, after: 80 }
    })
  );

  // ── KEY IMPACT ────────────────────────────────────────────────────────────
  if (cv.keyImpact && cv.keyImpact.length > 0) {
    children.push(sectionHeading('Key Impact'));
    cv.keyImpact.forEach(item => children.push(bulletParagraph(item)));
  }

  // ── WORK EXPERIENCE ───────────────────────────────────────────────────────
  children.push(sectionHeading('Work Experience'));

  cv.experience.forEach(job => {
    // Company + duration row
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: job.company, bold: true, size: 22, font: FONTS.heading, color: COLORS.sectionHeading }),
          new TextRun({ text: `  (${job.duration})`, size: 20, font: FONTS.body, color: COLORS.muted, italics: true })
        ],
        spacing: { before: 160, after: 20 }
      })
    );

    // Role + location
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: job.role, bold: true, size: 20, font: FONTS.body, color: COLORS.body }),
          job.location ? new TextRun({ text: `   ${job.location}`, size: 18, font: FONTS.body, color: COLORS.muted }) : new TextRun({ text: '' })
        ],
        spacing: { before: 0, after: 60 }
      })
    );

    // Bullets
    job.bullets.forEach(b => children.push(bulletParagraph(b)));
  });

  // ── SKILLS ────────────────────────────────────────────────────────────────
  children.push(sectionHeading('Skills & Tools'));

  const skillGroups = [
    { label: 'Product', skills: cv.skills.slice(0, 6) },
    { label: 'Growth', skills: cv.skills.slice(6, 11) },
    { label: 'Leadership', skills: cv.skills.slice(11, 14) },
    { label: 'Tools', skills: cv.skills.slice(14) }
  ].filter(g => g.skills.length > 0);

  skillGroups.forEach(group => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${group.label}: `, bold: true, size: 20, font: FONTS.body, color: COLORS.body }),
          new TextRun({ text: group.skills.join(', '), size: 20, font: FONTS.body, color: COLORS.body })
        ],
        spacing: { before: 40, after: 40 }
      })
    );
  });

  // ── EDUCATION ─────────────────────────────────────────────────────────────
  children.push(sectionHeading('Education'));

  cv.education.forEach(edu => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: edu.institution, bold: true, size: 20, font: FONTS.body, color: COLORS.body }),
          new TextRun({ text: `  (${edu.year})`, size: 18, font: FONTS.body, color: COLORS.muted, italics: true })
        ],
        spacing: { before: 80, after: 20 }
      })
    );
    children.push(
      new Paragraph({
        children: [new TextRun({ text: edu.degree, size: 20, font: FONTS.body, color: COLORS.body })],
        spacing: { before: 0, after: 40 }
      })
    );
  });

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(0.75),
            bottom: convertInchesToTwip(0.75),
            left: convertInchesToTwip(0.9),
            right: convertInchesToTwip(0.9)
          }
        }
      },
      children
    }]
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, fileName);
  return fileName;
};
