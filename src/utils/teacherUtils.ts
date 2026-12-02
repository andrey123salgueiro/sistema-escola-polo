import { ConceptRating, CopiedReportAnswers, PreCouncilReport, User } from '../types';

const PLACEHOLDER_SUBJECTS = new Set([
  'a definir pelo professor',
  'selecionar materia',
  'componente curricular',
  'geral',
]);

export function normalizeTeacherText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeClassKey(value?: string | null): string {
  if (!value) return '';
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[°º˚]/g, 'o')
    .replace(/ª/g, 'a')
    .replace(/[^a-z0-9]/g, '');
}

export function isSameClassGroup(a?: string | null, b?: string | null): boolean {
  const keyA = normalizeClassKey(a);
  const keyB = normalizeClassKey(b);
  return keyA !== '' && keyA === keyB;
}

export function getTeacherSubjects(
  user?: Pick<User, 'subject' | 'subjects'> | null
): string[] {
  if (!user) return [];

  const collected: string[] = [];

  if (Array.isArray(user.subjects)) {
    user.subjects.forEach((item) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed && !PLACEHOLDER_SUBJECTS.has(normalizeTeacherText(trimmed))) {
          collected.push(trimmed);
        }
      }
    });
  }

  if (typeof user.subject === 'string' && user.subject.trim()) {
    user.subject
      .split(/[,;|\n]+/)
      .map((s) => s.trim())
      .filter((s) => s && !PLACEHOLDER_SUBJECTS.has(normalizeTeacherText(s)))
      .forEach((s) => collected.push(s));
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const item of collected) {
    const key = normalizeTeacherText(item);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }
  return unique;
}

export function getTeacherClasses(user?: Pick<User, 'classes'> | null): string[] {
  if (!user || !Array.isArray(user.classes)) return [];
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const cls of user.classes) {
    if (typeof cls === 'string') {
      const trimmed = cls.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        unique.push(trimmed);
      }
    }
  }
  return unique;
}

function getMappedSubjectsEntry(
  user?: Pick<User, 'classSubjects'> | null,
  classGroup?: string | null
): string[] | null {
  if (!user?.classSubjects || !classGroup) return null;

  const exact = user.classSubjects[classGroup];
  if (Array.isArray(exact) && exact.length > 0) {
    return exact;
  }

  for (const [key, list] of Object.entries(user.classSubjects)) {
    if (isSameClassGroup(key, classGroup) && Array.isArray(list) && list.length > 0) {
      return list;
    }
  }

  return null;
}

export function hasClassSubjectMappingForClass(
  user?: Pick<User, 'classSubjects'> | null,
  classGroup?: string | null
): boolean {
  return getMappedSubjectsEntry(user, classGroup) !== null;
}

export function getTeacherSubjectsForClass(
  user?: Pick<User, 'subject' | 'subjects' | 'classSubjects'> | null,
  classGroup?: string | null
): string[] {
  const allSubjects = getTeacherSubjects(user);
  const mapped = getMappedSubjectsEntry(user, classGroup);

  if (!mapped) {
    return allSubjects;
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const item of mapped) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      const key = normalizeTeacherText(trimmed);
      if (trimmed && !PLACEHOLDER_SUBJECTS.has(key) && !seen.has(key)) {
        seen.add(key);
        unique.push(trimmed);
      }
    }
  }

  return unique.length > 0 ? unique : allSubjects;
}

export function isUnassignedReportComponent(
  component?: string | null,
  knownSubjects: string[] = []
): boolean {
  if (!component || !component.trim()) return true;
  const trimmed = component.trim();
  const norm = normalizeTeacherText(trimmed);

  if (PLACEHOLDER_SUBJECTS.has(norm)) return true;

  // If it matches an exact known subject (even if that subject contains a comma), it is valid
  if (knownSubjects.some((s) => normalizeTeacherText(s) === norm)) {
    return false;
  }

  // Legacy multi-subject concatenated strings like "Matemática, Física"
  if (trimmed.includes(',') || trimmed.includes(';')) {
    return true;
  }

  return false;
}

export function teachesMultipleSubjectsInClass(
  user?: Pick<User, 'subject' | 'subjects' | 'classSubjects'> | null,
  classGroup?: string | null
): boolean {
  return getTeacherSubjectsForClass(user, classGroup).length > 1;
}

export function hasReportContent(
  report?: Partial<Pick<PreCouncilReport, 'answers' | 'dimensionRatings' | 'studentRatings'>> | null
): boolean {
  if (!report) return false;

  const hasTextAnswers = Object.values(report.answers || {}).some(
    (val) => typeof val === 'string' && val.trim().length > 0
  );
  if (hasTextAnswers) return true;

  const hasDimensionRatings = Object.keys(report.dimensionRatings || {}).length > 0;
  if (hasDimensionRatings) return true;

  const hasStudentRatings = Object.values(report.studentRatings || {}).some(
    (entry) => Boolean(entry?.rating) || Boolean(entry?.notes && entry.notes.trim().length > 0)
  );
  return hasStudentRatings;
}

export function cloneReportResponses(report: {
  answers?: Record<string, string>;
  dimensionRatings?: Record<string, ConceptRating>;
  studentRatings?: Record<string, { rating?: ConceptRating; notes?: string }>;
}): {
  answers: Record<string, string>;
  dimensionRatings: Record<string, ConceptRating>;
  studentRatings: Record<string, { rating?: ConceptRating; notes?: string }>;
} {
  const clonedStudentRatings: Record<string, { rating?: ConceptRating; notes?: string }> = {};
  for (const [stdId, entry] of Object.entries(report.studentRatings || {})) {
    if (entry) {
      clonedStudentRatings[stdId] = {
        ...(entry.rating ? { rating: entry.rating } : {}),
        ...(entry.notes !== undefined ? { notes: entry.notes } : {}),
      };
    }
  }

  return {
    answers: { ...(report.answers || {}) },
    dimensionRatings: { ...(report.dimensionRatings || {}) },
    studentRatings: clonedStudentRatings,
  };
}

export function canPasteCopiedAnswers(
  user: Pick<User, 'id' | 'role' | 'subject' | 'subjects' | 'classSubjects'> | null | undefined,
  copied: CopiedReportAnswers | null | undefined,
  targetClassGroup: string,
  targetComponent: string,
  knownSubjects: string[] = []
): boolean {
  if (!user || user.role !== 'professor' || !copied) return false;
  if (copied.teacherId !== user.id) return false;
  if (!teachesMultipleSubjectsInClass(user, targetClassGroup)) return false;
  if (!isSameClassGroup(copied.classGroup, targetClassGroup)) return false;
  if (isUnassignedReportComponent(targetComponent, knownSubjects)) return false;
  if (isUnassignedReportComponent(copied.component, knownSubjects)) return false;

  return normalizeTeacherText(copied.component) !== normalizeTeacherText(targetComponent);
}

export function extractDigits(value?: string | null): string {
  return (value || '').replace(/\D/g, '');
}

export function formatPhoneInput(value?: string | null): string {
  let digits = extractDigits(value);
  if (!digits) return '';

  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    digits = digits.slice(2);
  }
  digits = digits.slice(0, 11);

  if (digits.length <= 2) {
    return `(${digits}`;
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function getWhatsAppDigits(phone?: string | null): string | null {
  let digits = extractDigits(phone);
  if (!digits) return null;

  if (digits.startsWith('0') && digits.length >= 11) {
    digits = digits.slice(1);
  }

  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }

  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    return digits;
  }

  if (digits.length >= 10 && digits.length <= 15) {
    return digits;
  }

  return null;
}

export function buildWhatsAppReminderUrl(params: {
  phone?: string | null;
  teacherName: string;
  report?: PreCouncilReport;
  pendingReports?: PreCouncilReport[];
  senderName?: string;
}): string | null {
  const waDigits = getWhatsAppDigits(params.phone);
  if (!waDigits) return null;

  const lines: string[] = [`Olá, Prof. ${params.teacherName}! Tudo bem?`];

  if (params.report) {
    const statusLabel =
      params.report.status === 'rascunho'
        ? 'em rascunho (aguardando envio final)'
        : 'pendente de preenchimento';
    lines.push(
      `Lembramos gentilmente que a ficha de Pré-Conselho da turma *${params.report.classGroup}* (${params.report.component} - ${params.report.bimester}) está ${statusLabel}.`
    );
  } else if (params.pendingReports && params.pendingReports.length > 0) {
    const previewItems = params.pendingReports
      .slice(0, 5)
      .map((r) => `• ${r.classGroup} (${r.component} - ${r.bimester})`);
    if (params.pendingReports.length > 5) {
      previewItems.push(`• ...e mais ${params.pendingReports.length - 5} ficha(s)`);
    }
    lines.push(
      `Lembramos gentilmente que você possui ${params.pendingReports.length} ${
        params.pendingReports.length === 1
          ? 'ficha de Pré-Conselho pendente'
          : 'fichas de Pré-Conselho pendentes'
      } no sistema:`
    );
    lines.push(...previewItems);
  } else {
    lines.push(
      'Lembramos gentilmente de verificar suas fichas de Pré-Conselho pendentes no sistema da escola.'
    );
  }

  lines.push(
    'Poderia preencher e enviar assim que possível para a organização do Conselho de Classe? Muito obrigado(a)!'
  );

  if (params.senderName) {
    lines.push(`Atenciosamente,\n${params.senderName} - Direção/Coordenação`);
  }

  return `https://wa.me/${waDigits}?text=${encodeURIComponent(lines.join('\n\n'))}`;
}

