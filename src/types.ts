export type UserRole = 'diretora' | 'professor';
export type ConceptRating = 'otimo' | 'bom' | 'regular' | 'ruim';
export type AppTheme = 'natal' | 'natal-noite' | 'padrao';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string; // Telefone / WhatsApp com DDD
  username?: string;
  password?: string;
  role: UserRole;
  position?: string; // Cargo ou função administrativa (ex: Direção Geral, Secretário, Pedagogo)
  subject?: string; // Componente curricular principal ou lista separada por vírgula
  subjects?: string[]; // Múltiplos componentes curriculares lecionados
  classes?: string[]; // Turmas atribuídas
  classSubjects?: Record<string, string[]>; // Matérias lecionadas em cada turma específica
  createdAt: string;
}

export interface SchoolClass {
  id: string;
  name: string; // ex: '6º Ano A'
  shift?: 'Manhã' | 'Tarde' | 'Integral' | 'Noite';
  year?: string;
  description?: string;
}

export interface SchoolSubject {
  id: string;
  name: string; // ex: 'Matemática'
  area?: string; // ex: 'Ciências Exatas'
  createdAt?: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber?: string; // Número de chamada ou matrícula
  classGroup: string; // Turma correspondente
  status?: 'ativo' | 'transferido' | 'atencao';
  notes?: string;
  createdAt?: string;
}

export interface ClassDimension {
  id: string;
  name: string;
  description: string;
}

export interface QuestionSection {
  id: string;
  title: string;
  order: number;
}

export interface Question {
  id: string;
  sectionId: string;
  prompt: string;
  placeholder?: string;
  required: boolean;
  order: number;
}

export interface SignatureStatus {
  signed: boolean;
  signedBy?: string;
  signedAt?: string;
  notes?: string;
}

export interface PreCouncilReport {
  id: string;
  schoolName: string;
  schoolSubtitle: string;
  title: string;
  teacherId: string;
  teacherName: string;
  component: string; // Componente Curricular (ex: Matemática)
  classGroup: string; // Turma (ex: 6º Ano A)
  date: string; // Formato YYYY-MM-DD
  bimester: string; // 1º Trimestre, 2º Trimestre, 3º Trimestre
  answers: Record<string, string>; // questionId -> response
  // Formulário conceitual: Ruim, Regular, Bom, Ótimo
  dimensionRatings?: Record<string, ConceptRating>; // dimensionId -> rating
  studentRatings?: Record<string, { rating?: ConceptRating; notes?: string }>; // studentId -> { rating, notes }
  status: 'pendente' | 'rascunho' | 'enviado' | 'visto';
  createdAt: string;
  updatedAt: string;
  pedagogaSignature: SignatureStatus;
  diretoraSignature: SignatureStatus;
}

export interface CopiedReportAnswers {
  sourceReportId: string;
  teacherId: string;
  classGroup: string;
  component: string;
  bimester: string;
  answers: Record<string, string>;
  dimensionRatings: Record<string, ConceptRating>;
  studentRatings: Record<string, { rating?: ConceptRating; notes?: string }>;
  copiedAt: string;
}

