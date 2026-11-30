import { AVAILABLE_REPORT_SECTION_CATALOG, DEFAULT_METADATA, TEMPLATE_PRESETS } from '../data/presets';
import { getReportLabels, translateBracketAppreciation } from '../data/reportI18n';
import {
  ComputedStats,
  ExamItemDefinition,
  MassarMetadata,
  PedagogicalContent,
  ReportLanguage,
  ReportSection,
  ReportTemplateSchema,
  SignatureSlot,
  StudentItemScores,
  StudentRecord,
} from '../types/report';
import { buildSmartLocalPedagogicalDiagnosis } from './pedagogicalAnalytics';

export interface TemplateLocalizationContext {
  metadata?: MassarMetadata;
  stats?: ComputedStats;
  students?: StudentRecord[];
  itemDefinitions?: ExamItemDefinition[];
  studentItemScores?: StudentItemScores;
}

const KNOWN_CYCLES: Record<ReportLanguage, string[]> = {
  ar: ['السلك الثانوي التأهيلي', 'السلك الثانوي الإعدادي', 'السلك الابتدائي'],
  fr: ['Cycle Secondaire Qualifiant', 'Cycle Secondaire Collégial', 'Cycle Primaire'],
  en: ['Upper Secondary Cycle', 'Lower Secondary Cycle', 'Primary Cycle'],
};

const KNOWN_SUBJECTS: Record<ReportLanguage, string[]> = {
  ar: ['الرياضيات', 'الفيزياء والكيمياء', 'علوم الحياة والأرض', 'المعلوميات', 'اللغة الفرنسية', 'اللغة العربية'],
  fr: ['Mathématiques', 'Physique-Chimie', 'Sciences de la Vie et de la Terre', 'Informatique', 'Français', 'Langue Arabe'],
  en: ['Mathematics', 'Physics & Chemistry', 'Life & Earth Sciences', 'Computer Science', 'French', 'Arabic'],
};

const KNOWN_SEMESTERS: Record<ReportLanguage, string[]> = {
  ar: ['الدورة الأولى', 'الدورة الثانية'],
  fr: ['1er Semestre', '2ème Semestre'],
  en: ['Semester 1', 'Semester 2'],
};

const KNOWN_EXAM_NUMBERS: Record<ReportLanguage, string[]> = {
  ar: [
    'الفرض المحروس رقم 1',
    'الفرض المحروس رقم 2',
    'الفرض المحروس رقم 3',
    'الفرض المحروس رقم 4',
  ],
  fr: [
    'Devoir Surveillé N° 1',
    'Devoir Surveillé N° 2',
    'Devoir Surveillé N° 3',
    'Devoir Surveillé N° 4',
  ],
  en: [
    'Supervised Exam No. 1',
    'Supervised Exam No. 2',
    'Supervised Exam No. 3',
    'Supervised Exam No. 4',
  ],
};

const KNOWN_EXAM_CRITERIA: Record<ReportLanguage, string> = {
  ar: DEFAULT_METADATA.examCriteria,
  fr: "30% restitution et application directe · 50% mobilisation des concepts en situations familières · 20% résolution de problèmes et situations complexes.",
  en: '30% direct recall & application · 50% conceptual application in familiar situations · 20% complex problem solving.',
};

const KNOWN_REMEDIATION_FORMAT: Record<ReportLanguage, string> = {
  ar: DEFAULT_METADATA.remediationFormat,
  fr: 'Séances de soutien ciblé, fiches de remédiation et travaux dirigés',
  en: 'Targeted support sessions, remediation cards & guided practice',
};

function mapKnownTuple(
  currentValue: string,
  tuples: Record<ReportLanguage, string[]>,
  targetLang: ReportLanguage
): string | undefined {
  const trimmed = (currentValue || '').trim();
  if (!trimmed) return undefined;
  const langs: ReportLanguage[] = ['ar', 'fr', 'en'];
  for (const srcLang of langs) {
    const idx = tuples[srcLang].findIndex((item) => item.trim() === trimmed);
    if (idx !== -1 && tuples[targetLang][idx]) {
      return tuples[targetLang][idx];
    }
  }
  return undefined;
}

export function localizeMetadataForReportLanguage(
  prev: MassarMetadata,
  nextLang: ReportLanguage
): Partial<MassarMetadata> {
  const patch: Partial<MassarMetadata> = {};

  const mappedCycle = mapKnownTuple(prev.cycle, KNOWN_CYCLES, nextLang);
  if (mappedCycle) patch.cycle = mappedCycle;

  const mappedSubject = mapKnownTuple(prev.subject, KNOWN_SUBJECTS, nextLang);
  if (mappedSubject) patch.subject = mappedSubject;

  const mappedSemester = mapKnownTuple(prev.semester, KNOWN_SEMESTERS, nextLang);
  if (mappedSemester) patch.semester = mappedSemester;

  const mappedExam = mapKnownTuple(prev.examNumber, KNOWN_EXAM_NUMBERS, nextLang);
  if (mappedExam) patch.examNumber = mappedExam;

  const trimmedCriteria = (prev.examCriteria || '').trim();
  if (
    !trimmedCriteria ||
    Object.values(KNOWN_EXAM_CRITERIA).some((c) => c.trim() === trimmedCriteria)
  ) {
    patch.examCriteria = KNOWN_EXAM_CRITERIA[nextLang];
  }

  const trimmedRemFormat = (prev.remediationFormat || '').trim();
  if (
    !trimmedRemFormat ||
    Object.values(KNOWN_REMEDIATION_FORMAT).some((r) => r.trim() === trimmedRemFormat)
  ) {
    patch.remediationFormat = KNOWN_REMEDIATION_FORMAT[nextLang];
  }

  return patch;
}

const CUSTOM_TEXT_DEFAULT_BODY: Record<ReportLanguage, string> = {
  ar:
    AVAILABLE_REPORT_SECTION_CATALOG.find((c) => c.type === 'custom_text')?.defaultBodyText ||
    '• تعزيز التتبع الفردي للمتعلمين الحاصلين على نقطة دون عتبة التحكم (10/20) عبر أنشطة استدراكية موجهة.',
  fr:
    '• Renforcer le suivi individuel des apprenants situés en dessous du seuil de maîtrise (10/20) via des fiches d’exercices progressives.\n• Développer le tutorat par les pairs en associant les élèves performants aux groupes de consolidation.',
  en:
    '• Strengthen individual follow-up for students scoring below the mastery threshold (10/20) through targeted remediation tasks.\n• Leverage peer tutoring by pairing high-achieving students with consolidation groups.',
};

const CUSTOM_TABLE_DEFAULT_COLUMNS: Record<ReportLanguage, string[]> = {
  ar: ['المجموعة / المحور', 'الإجراء التربوي المبرمج', 'مؤشر التحقق والتتبع'],
  fr: ['Groupe / Axe', 'Action pédagogique programmée', 'Indicateur de suivi'],
  en: ['Group / Focus', 'Planned Pedagogical Action', 'Tracking Indicator'],
};

const CUSTOM_TABLE_DEFAULT_ROWS: Record<ReportLanguage, string[][]> = {
  ar: [
    ['مجموعة الدعم الأساس (< 08/20)', 'بطاقات تصحيح ذاتي + تمارين تطبيقية مباشرة', 'تحسن النقطة في روائز التتبع القصيرة'],
    ['مجموعة التثبيت (08 إلى 12)', 'تدريب على صياغة البرهان الرياضي والتعليل', 'جودة التحرير في دفتر البحث والواجبات'],
  ],
  fr: [
    ['Groupe de soutien (< 08/20)', 'Fiches d’autocorrection + exercices d’application directe', 'Progression lors des évaluations diagnostiques courtes'],
    ['Groupe de consolidation (08 à 12)', 'Entraînement à la rédaction et à la justification rigoureuse', 'Qualité des productions écrites en classe'],
  ],
  en: [
    ['Foundational Support (< 08/20)', 'Self-correction cards + direct practice drills', 'Score gain in short follow-up quizzes'],
    ['Consolidation Group (08 to 12)', 'Structured mathematical proof & justification drills', 'Quality of written classwork solutions'],
  ],
};

function getLocalizedSectionDefaultTitle(
  sec: ReportSection,
  targetLang: ReportLanguage,
  presetId?: string
): string {
  const labels = getReportLabels(targetLang);

  if (targetLang === 'ar') {
    if (presetId) {
      const preset = TEMPLATE_PRESETS.find((p) => p.id === presetId);
      const presetSec = preset?.sections.find((s) => s.id === sec.id || s.type === sec.type);
      if (presetSec?.title) return presetSec.title;
    }
    const cat = AVAILABLE_REPORT_SECTION_CATALOG.find((c) => c.type === sec.type);
    if (cat?.defaultTitle) return cat.defaultTitle;
  }

  switch (sec.type) {
    case 'metadata_grid':
      return labels.secMetadataGridTitle;
    case 'exam_content_box':
      return labels.examContentSectionTitle;
    case 'kpi_summary':
      return labels.kpiSectionTitle;
    case 'brackets_table':
    case 'brackets_and_donut_split':
      return labels.bracketsSectionTitle;
    case 'chart_distribution':
      return labels.chartSectionTitle;
    case 'gauss_curve_chart':
      return labels.secGaussTitle;
    case 'top_and_struggling':
      return labels.topStrugglingTitle;
    case 'pedagogical_diagnosis':
      return labels.diagnosisSectionTitle;
    case 'remediation_plan':
      return labels.remediationPlanTitle;
    case 'dual_roster_merit':
      return labels.secDualRosterTitle;
    case 'remediation_roster':
      return labels.secRemediationRosterTitle;
    case 'full_students_table':
      return labels.secFullStudentsTitle;
    case 'signatures':
      return labels.secSignaturesTitle;
    case 'custom_text':
      return labels.secCustomTextTitle;
    case 'custom_table':
      return labels.secCustomTableTitle;
    default:
      return sec.title;
  }
}

function isKnownSectionTitle(title: string): boolean {
  const trimmed = (title || '').trim();
  if (!trimmed) return true;

  const langs: ReportLanguage[] = ['ar', 'fr', 'en'];
  for (const l of langs) {
    const lbl = getReportLabels(l);
    const pool = [
      lbl.secMetadataGridTitle,
      lbl.examContentSectionTitle,
      lbl.kpiSectionTitle,
      lbl.bracketsSectionTitle,
      lbl.chartSectionTitle,
      lbl.secGaussTitle,
      lbl.topStrugglingTitle,
      lbl.diagnosisSectionTitle,
      lbl.remediationPlanTitle,
      lbl.secDualRosterTitle,
      lbl.secRemediationRosterTitle,
      lbl.secFullStudentsTitle,
      lbl.secSignaturesTitle,
      lbl.secCustomTextTitle,
      lbl.secCustomTableTitle,
    ];
    if (pool.some((item) => item.trim() === trimmed)) return true;
  }

  for (const cat of AVAILABLE_REPORT_SECTION_CATALOG) {
    if (cat.defaultTitle.trim() === trimmed) return true;
  }

  for (const preset of TEMPLATE_PRESETS) {
    if (preset.sections.some((s) => s.title.trim() === trimmed)) return true;
  }

  return false;
}

function containsArabicScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function containsLatinLetters(text: string): boolean {
  return /[A-Za-zÀ-ÖØ-öø-ÿ]{3,}/.test(text);
}

function localizeSection(
  sec: ReportSection,
  targetLang: ReportLanguage,
  presetId?: string
): ReportSection {
  const trimmedTitle = (sec.title || '').trim();
  const shouldTranslateTitle =
    isKnownSectionTitle(trimmedTitle) ||
    (targetLang !== 'ar' && containsArabicScript(trimmedTitle)) ||
    (targetLang === 'ar' && !containsArabicScript(trimmedTitle) && containsLatinLetters(trimmedTitle));

  const nextSec: ReportSection = {
    ...sec,
    title: shouldTranslateTitle ? getLocalizedSectionDefaultTitle(sec, targetLang, presetId) : sec.title,
  };

  if (sec.type === 'custom_text' && sec.bodyText !== undefined) {
    const trimmedBody = sec.bodyText.trim();
    const isDefaultBody =
      !trimmedBody ||
      Object.values(CUSTOM_TEXT_DEFAULT_BODY).some((b) => b.trim() === trimmedBody);
    if (isDefaultBody) {
      nextSec.bodyText = CUSTOM_TEXT_DEFAULT_BODY[targetLang];
    }
  }

  if (sec.type === 'custom_table') {
    const colsJoined = (sec.columns || []).join('|').trim();
    const isDefaultCols = Object.values(CUSTOM_TABLE_DEFAULT_COLUMNS).some(
      (cols) => cols.join('|').trim() === colsJoined
    );
    if (isDefaultCols) {
      nextSec.columns = [...CUSTOM_TABLE_DEFAULT_COLUMNS[targetLang]];
    }
    const rowsJoined = JSON.stringify(sec.rows || []);
    const isDefaultRows = Object.values(CUSTOM_TABLE_DEFAULT_ROWS).some(
      (r) => JSON.stringify(r) === rowsJoined
    );
    if (isDefaultRows) {
      nextSec.rows = CUSTOM_TABLE_DEFAULT_ROWS[targetLang].map((row) => [...row]);
    }
  }

  return nextSec;
}

function localizeSignatureSlot(
  sig: SignatureSlot,
  idx: number,
  targetLang: ReportLanguage,
  presetId?: string
): SignatureSlot {
  const labels = getReportLabels(targetLang);

  // Restore exact Arabic preset signature if switching back to Arabic
  if (targetLang === 'ar' && presetId) {
    const preset = TEMPLATE_PRESETS.find((p) => p.id === presetId);
    const presetSig = preset?.signatures.find((s) => s.id === sig.id) || preset?.signatures[idx];
    if (presetSig) {
      return { ...presetSig };
    }
  }

  const slotRole = (() => {
    const combined = `${sig.id} ${sig.label} ${sig.sublabel || ''}`;
    if (/sig-1|أستاذ|enseignant|teacher/i.test(combined)) return 'teacher' as const;
    if (/مفتش|inspect/i.test(combined)) return 'inspector' as const;
    if (/رئيس|مدير|إدارة|chef|principal|admin/i.test(combined)) return 'principal' as const;
    if (idx === 0) return 'teacher' as const;
    if (idx === 1) return 'inspector' as const;
    return 'principal' as const;
  })();

  if (slotRole === 'teacher') {
    return {
      ...sig,
      label: labels.sigTeacherLabel,
      sublabel: labels.sigTeacherSub,
      page2Sublabel: sig.page2Sublabel !== undefined ? labels.sigTeacherPage2Sub : undefined,
    };
  }
  if (slotRole === 'inspector') {
    return {
      ...sig,
      label: labels.sigInspectorLabel,
      sublabel: labels.sigInspectorSub,
      page2Sublabel: sig.page2Sublabel !== undefined ? labels.sigInspectorPage2Sub : undefined,
      page2Footer: sig.page2Footer !== undefined ? labels.sigInspectorFooter : undefined,
    };
  }
  return {
    ...sig,
    label: labels.sigPrincipalLabel,
    sublabel: labels.sigPrincipalSub,
    page2Sublabel: sig.page2Sublabel !== undefined ? labels.sigPrincipalPage2Sub : undefined,
  };
}

function localizeBracketLabel(label: string, targetLang: ReportLanguage): string {
  const trimmed = (label || '').trim();
  const rows: Array<[RegExp, string, string, string]> = [
    [/^أقل من 05$|^<\s*0?5$|^Below 05$/i, 'أقل من 05', '< 05', 'Below 05'],
    [
      /^من 05 إلى أقل من 10$|^\[0?5\s*-\s*9\.99\]$|^\[0?5\s*-\s*10\[$/i,
      'من 05 إلى أقل من 10',
      '[05 - 9.99]',
      '[05 - 9.99]',
    ],
    [
      /^من 10 إلى أقل من 12$|^\[10\s*-\s*11\.99\]$|^\[10\s*-\s*12\[$/i,
      'من 10 إلى أقل من 12',
      '[10 - 11.99]',
      '[10 - 11.99]',
    ],
    [
      /^من 12 إلى أقل من 14$|^\[12\s*-\s*13\.99\]$|^\[12\s*-\s*14\[$/i,
      'من 12 إلى أقل من 14',
      '[12 - 13.99]',
      '[12 - 13.99]',
    ],
    [
      /^من 14 إلى أقل من 16$|^\[14\s*-\s*15\.99\]$|^\[14\s*-\s*16\[$/i,
      'من 14 إلى أقل من 16',
      '[14 - 15.99]',
      '[14 - 15.99]',
    ],
    [/^من 16 إلى 20$|^\[16\s*-\s*20\]$/i, 'من 16 إلى 20', '[16 - 20]', '[16 - 20]'],
  ];
  for (const [regex, arLbl, frLbl, enLbl] of rows) {
    if (regex.test(trimmed)) {
      return targetLang === 'fr' ? frLbl : targetLang === 'en' ? enLbl : arLbl;
    }
  }
  return label;
}

const FALLBACK_PEDAGOGY: Record<ReportLanguage, PedagogicalContent> = {
  ar: TEMPLATE_PRESETS[0].pedagogicalContent,
  fr: {
    generalObservation:
      "Les résultats de l'évaluation mettent en évidence une disparité naturelle entre un groupe d'élèves maîtrisant les compétences visées et un groupe nécessitant une remédiation ciblée sur les prérequis fondamentaux.",
    strengths: [
      'Maîtrise satisfaisante des définitions de base et des applications directes du cours chez les élèves performants.',
      'Respect global des consignes de présentation et structuration progressive des démarches.',
    ],
    weaknesses: [
      'Difficulté à mobiliser les propriétés du cours dans des situations complexes ou non familières.',
      'Fragilités méthodologiques dans la rédaction des justifications et la gestion des calculs.',
    ],
    programmedRemediationBullets: [
      'Consacrer la séance de correction à l’analyse collective des erreurs récurrentes observées.',
      'Distribuer des fiches d’exercices graduées selon les groupes de besoin identifiés.',
      'Programmer de courts rappels diagnostiques en début des séances suivantes.',
    ],
    remediationNotes:
      'Assurer un suivi régulier des fiches individuelles de soutien et favoriser le tutorat par les pairs.',
    remediationActions: [
      {
        targetGroup: 'Groupe de remédiation (< 10/20)',
        competencies: 'Consolidation des prérequis de base et techniques de calcul',
        activity: 'Séances de soutien ciblé et fiches progressives guidées',
        timeframe: 'Séance de correction + semaine suivante',
      },
      {
        targetGroup: 'Groupe de consolidation (10 à 14)',
        competencies: 'Perfectionnement de la rédaction et du raisonnement déductif',
        activity: 'Exercices d’application dirigés et correction participative',
        timeframe: 'Pendant les séances ordinaires',
      },
    ],
  },
  en: {
    generalObservation:
      'Assessment results show a clear distinction between students who have mastered the core competencies and a group requiring targeted remediation on foundational prerequisites.',
    strengths: [
      'Solid grasp of foundational definitions and direct course applications among high-achieving students.',
      'Consistent adherence to presentation guidelines and structured step-by-step solutions.',
    ],
    weaknesses: [
      'Difficulty transferring core concepts to multi-step or unfamiliar problem-solving contexts.',
      'Methodological gaps in written justification and multi-stage algebraic/procedural accuracy.',
    ],
    programmedRemediationBullets: [
      'Dedicate the correction session to analyzing common errors collaboratively.',
      'Assign tiered remediation worksheets tailored to each identified need group.',
      'Integrate brief diagnostic warm-ups at the start of upcoming lessons.',
    ],
    remediationNotes:
      'Monitor individual remediation cards closely and leverage peer tutoring during guided practice.',
    remediationActions: [
      {
        targetGroup: 'Remediation Group (< 10/20)',
        competencies: 'Foundational prerequisite recovery & core procedural fluency',
        activity: 'Guided support sessions with progressive practice cards',
        timeframe: 'Correction session & following week',
      },
      {
        targetGroup: 'Consolidation Group (10 to 14)',
        competencies: 'Structured reasoning & written proof precision',
        activity: 'Directed practice exercises & collaborative board review',
        timeframe: 'During regular class sessions',
      },
    ],
  },
};

function shouldLocalizePedagogicalContent(
  content: PedagogicalContent,
  targetLang: ReportLanguage
): boolean {
  const sample = [
    content.generalObservation,
    ...content.strengths,
    ...content.weaknesses,
  ]
    .filter(Boolean)
    .join(' ');

  if (!sample.trim()) return true;
  if (targetLang === 'ar') {
    // Switch back to Arabic if text currently lacks Arabic letters (i.e. written in FR/EN)
    return !containsArabicScript(sample) && containsLatinLetters(sample);
  }
  // Switch to FR/EN if text currently contains Arabic script
  if (containsArabicScript(sample)) return true;

  // Or if text matches the other Latin language fallback
  const otherLang: ReportLanguage = targetLang === 'fr' ? 'en' : 'fr';
  return content.generalObservation.trim() === FALLBACK_PEDAGOGY[otherLang].generalObservation.trim();
}

export function applyReportLanguageToTemplate(
  prev: ReportTemplateSchema,
  nextLang: ReportLanguage,
  context?: TemplateLocalizationContext
): ReportTemplateSchema {
  const prevLang = prev.headerConfig.reportLanguage || 'ar';
  const prevLabels = getReportLabels(prevLang);
  const nextLabels = getReportLabels(nextLang);
  const hc = prev.headerConfig;

  const isDefaultTitle =
    !hc.reportTitle ||
    hc.reportTitle === prevLabels.defaultReportTitle ||
    ['ar', 'fr', 'en'].some(
      (l) => getReportLabels(l as ReportLanguage).defaultReportTitle === hc.reportTitle
    ) ||
    TEMPLATE_PRESETS.some((p) => p.headerConfig.reportTitle === hc.reportTitle);

  const isDefaultMinistry =
    !hc.ministryLine ||
    ['ar', 'fr', 'en'].some(
      (l) => getReportLabels(l as ReportLanguage).ministryLine === hc.ministryLine
    ) ||
    hc.ministryLine === 'وزارة التربية الوطنية';

  const isDefaultCountry =
    !hc.countryLine ||
    ['ar', 'fr', 'en'].some(
      (l) => getReportLabels(l as ReportLanguage).countryLine === hc.countryLine
    );

  const isDefaultSubtitle =
    !hc.reportSubtitle ||
    ['ar', 'fr', 'en'].some(
      (l) => getReportLabels(l as ReportLanguage).defaultReportSubtitle === hc.reportSubtitle
    ) ||
    TEMPLATE_PRESETS.some((p) => p.headerConfig.reportSubtitle === hc.reportSubtitle);

  const isDefaultAppendix =
    !hc.appendixTitle ||
    ['ar', 'fr', 'en'].some(
      (l) => getReportLabels(l as ReportLanguage).defaultAppendixTitle === hc.appendixTitle
    ) ||
    TEMPLATE_PRESETS.some((p) => p.headerConfig.appendixTitle === hc.appendixTitle);

  const matchedPreset = TEMPLATE_PRESETS.find((p) => p.id === prev.id);

  let nextTitle = hc.reportTitle;
  if (isDefaultTitle) {
    nextTitle =
      nextLang === 'ar' && matchedPreset
        ? matchedPreset.headerConfig.reportTitle
        : nextLabels.defaultReportTitle;
  }

  let nextSubtitle = hc.reportSubtitle;
  if (isDefaultSubtitle) {
    nextSubtitle =
      nextLang === 'ar' && matchedPreset
        ? matchedPreset.headerConfig.reportSubtitle
        : nextLabels.defaultReportSubtitle;
  }

  let nextAppendixTitle = hc.appendixTitle;
  if (isDefaultAppendix) {
    nextAppendixTitle =
      nextLang === 'ar' && matchedPreset?.headerConfig.appendixTitle
        ? matchedPreset.headerConfig.appendixTitle
        : nextLabels.defaultAppendixTitle;
  }

  let nextTeacherSignatureText = hc.teacherSignatureText;
  if (nextTeacherSignatureText && nextTeacherSignatureText.trim()) {
    const trimmedSig = nextTeacherSignatureText.trim();
    if (nextLang === 'fr' && /^إمضاء:\s*(?:ذ\.\s*)?/.test(trimmedSig)) {
      nextTeacherSignatureText = trimmedSig.replace(/^إمضاء:\s*(?:ذ\.\s*)?/, 'Signature : Prof. ');
    } else if (nextLang === 'en' && /^إمضاء:\s*(?:ذ\.\s*)?/.test(trimmedSig)) {
      nextTeacherSignatureText = trimmedSig.replace(/^إمضاء:\s*(?:ذ\.\s*)?/, 'Signature: Prof. ');
    } else if (nextLang === 'ar' && /^Signature\s*:?\s*(?:Prof\.\s*)?/i.test(trimmedSig)) {
      nextTeacherSignatureText = trimmedSig.replace(/^Signature\s*:?\s*(?:Prof\.\s*)?/i, 'إمضاء: ذ. ');
    }
  }

  const nextSections = prev.sections.map((s) => localizeSection(s, nextLang, prev.id));
  const nextSignatures = prev.signatures.map((sig, idx) =>
    localizeSignatureSlot(sig, idx, nextLang, prev.id)
  );
  const nextBrackets = prev.brackets.map((b) => ({
    ...b,
    label: localizeBracketLabel(b.label, nextLang),
    appreciation: translateBracketAppreciation(b.appreciation, nextLang),
  }));

  let nextRemediationCardsConfig = prev.remediationCardsConfig;
  if (nextRemediationCardsConfig) {
    const curTask = (nextRemediationCardsConfig.defaultExerciseTask || '').trim();
    const isDefaultTask =
      !curTask ||
      ['ar', 'fr', 'en'].some(
        (l) => getReportLabels(l as ReportLanguage).defaultRemediationExerciseTask === curTask
      );
    if (isDefaultTask) {
      nextRemediationCardsConfig = {
        ...nextRemediationCardsConfig,
        defaultExerciseTask: nextLabels.defaultRemediationExerciseTask,
      };
    }
  }

  let nextPedagogicalContent = prev.pedagogicalContent;
  if (shouldLocalizePedagogicalContent(prev.pedagogicalContent, nextLang)) {
    if (context?.students && context.students.length > 0 && context.stats && context.metadata) {
      const localizedMeta = {
        ...context.metadata,
        ...localizeMetadataForReportLanguage(context.metadata, nextLang),
      };
      nextPedagogicalContent = buildSmartLocalPedagogicalDiagnosis({
        metadata: localizedMeta,
        stats: context.stats,
        students: context.students,
        passThreshold: prev.passThreshold,
        excellenceThreshold: prev.excellenceThreshold,
        language: nextLang,
        itemDefinitions: context.itemDefinitions,
        studentItemScores: context.studentItemScores,
      });
    } else if (nextLang === 'ar' && matchedPreset) {
      nextPedagogicalContent = matchedPreset.pedagogicalContent;
    } else {
      nextPedagogicalContent = FALLBACK_PEDAGOGY[nextLang];
    }
  }

  return {
    ...prev,
    headerConfig: {
      ...hc,
      reportLanguage: nextLang,
      includeFrenchHeader: nextLang === 'fr' ? true : hc.includeFrenchHeader,
      countryLine: isDefaultCountry ? nextLabels.countryLine : hc.countryLine,
      ministryLine: isDefaultMinistry ? nextLabels.ministryLine : hc.ministryLine,
      reportTitle: nextTitle,
      reportSubtitle: nextSubtitle,
      appendixTitle: nextAppendixTitle,
      teacherSignatureText: nextTeacherSignatureText,
    },
    sections: nextSections,
    signatures: nextSignatures,
    brackets: nextBrackets,
    remediationCardsConfig: nextRemediationCardsConfig,
    pedagogicalContent: nextPedagogicalContent,
  };
}
