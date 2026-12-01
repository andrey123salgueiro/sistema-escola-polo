import React, { useState, useEffect } from 'react';
import {
  User,
  Question,
  QuestionSection,
  PreCouncilReport,
  Student,
  SchoolClass,
  SchoolSubject,
  ConceptRating,
  CopiedReportAnswers,
} from '../types';
import {
  AVAILABLE_CLASSES,
  AVAILABLE_SUBJECTS,
  SCHOOL_NAME,
  SCHOOL_SUBTITLE,
  REPORT_TITLE,
  EVALUATION_DIMENSIONS,
} from '../data/initialData';
import {
  canPasteCopiedAnswers,
  cloneReportResponses,
  getTeacherClasses,
  getTeacherSubjects,
  getTeacherSubjectsForClass,
  hasReportContent,
  isSameClassGroup,
  isUnassignedReportComponent,
  normalizeTeacherText,
  teachesMultipleSubjectsInClass,
} from '../utils/teacherUtils';
import {
  Save,
  Send,
  CheckCircle2,
  Calendar,
  BookOpen,
  Users2,
  AlertCircle,
  FileCheck,
  Printer,
  Layers,
  ArrowLeft,
  Lock,
  Star,
  Users,
  Copy,
  ClipboardPaste,
  Check,
} from 'lucide-react';

interface ReportFormProps {
  currentUser: User;
  questions: Question[];
  sections: QuestionSection[];
  existingReport?: PreCouncilReport | null;
  editingReport?: PreCouncilReport | null;
  allReports?: PreCouncilReport[];
  copiedAnswers?: CopiedReportAnswers | null;
  onCopyAnswers?: (copied: CopiedReportAnswers) => void;
  autoPasteSource?: CopiedReportAnswers | null;
  onAutoPasteApplied?: () => void;
  students?: Student[];
  classes?: SchoolClass[];
  subjects?: SchoolSubject[];
  onSaveReport: (report: PreCouncilReport) => void;
  onCancel?: () => void;
  onPreview?: (report: PreCouncilReport) => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({
  currentUser,
  questions,
  sections,
  existingReport,
  editingReport,
  allReports = [],
  copiedAnswers = null,
  onCopyAnswers,
  autoPasteSource = null,
  onAutoPasteApplied,
  students = [],
  classes = [],
  subjects = [],
  onSaveReport,
  onCancel,
  onPreview,
}) => {
  const activeReport = existingReport || editingReport;
  const allSchoolSubjectNames =
    subjects.length > 0 ? subjects.map((s) => s.name) : AVAILABLE_SUBJECTS;
  const teacherSubjects = getTeacherSubjects(currentUser);
  const teacherClasses = getTeacherClasses(currentUser);

  const initialClassGroup =
    activeReport?.classGroup ||
    teacherClasses[0] ||
    (classes.length > 0 ? classes[0].name : AVAILABLE_CLASSES[0]);

  const resolveInitialComponent = (
    reportComp?: string,
    targetClassGroup: string = initialClassGroup
  ): string => {
    if (
      reportComp &&
      !isUnassignedReportComponent(reportComp, allSchoolSubjectNames)
    ) {
      return reportComp;
    }
    const scopedSubjects =
      currentUser.role === 'professor'
        ? getTeacherSubjectsForClass(currentUser, targetClassGroup)
        : teacherSubjects;
    if (currentUser.role === 'professor') {
      if (scopedSubjects.length === 1) return scopedSubjects[0];
      if (scopedSubjects.length > 1) return '';
    }
    return scopedSubjects[0] || allSchoolSubjectNames[0] || 'Matemática';
  };

  // Form fields
  const [component, setComponent] = useState<string>(() =>
    resolveInitialComponent(activeReport?.component, initialClassGroup)
  );
  const [classGroup, setClassGroup] = useState(initialClassGroup);
  const [date, setDate] = useState(
    activeReport?.date || new Date().toISOString().split('T')[0]
  );
  const [bimester, setBimester] = useState(
    activeReport?.bimester || '3º Trimestre'
  );
  const [answers, setAnswers] = useState<Record<string, string>>(
    activeReport?.answers || {}
  );
  const [dimensionRatings, setDimensionRatings] = useState<Record<string, ConceptRating>>(
    activeReport?.dimensionRatings || {}
  );
  const [studentRatings, setStudentRatings] = useState<
    Record<string, { rating?: ConceptRating; notes?: string }>
  >(activeReport?.studentRatings || {});

  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [pasteFeedbackMsg, setPasteFeedbackMsg] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [selectedSourceReportId, setSelectedSourceReportId] = useState<string>('');
  const [pendingPasteOverwrite, setPendingPasteOverwrite] = useState<{
    sourceLabel: string;
    answers: Record<string, string>;
    dimensionRatings: Record<string, ConceptRating>;
    studentRatings: Record<string, { rating?: ConceptRating; notes?: string }>;
  } | null>(null);

  useEffect(() => {
    if (activeReport) {
      setComponent(
        resolveInitialComponent(activeReport.component, activeReport.classGroup)
      );
      setClassGroup(activeReport.classGroup);
      setDate(activeReport.date || new Date().toISOString().split('T')[0]);
      setBimester(activeReport.bimester);
      setAnswers(activeReport.answers || {});
      setDimensionRatings(activeReport.dimensionRatings || {});
      setStudentRatings(activeReport.studentRatings || {});
    }
  }, [activeReport]);

  useEffect(() => {
    if (!autoPasteSource) return;
    const targetClass = activeReport?.classGroup || classGroup;
    const targetComp =
      activeReport && !isUnassignedReportComponent(activeReport.component, allSchoolSubjectNames)
        ? activeReport.component
        : component;

    if (
      canPasteCopiedAnswers(
        currentUser,
        autoPasteSource,
        targetClass,
        targetComp,
        allSchoolSubjectNames
      )
    ) {
      const cloned = cloneReportResponses(autoPasteSource);
      setAnswers(cloned.answers);
      setDimensionRatings(cloned.dimensionRatings);
      setStudentRatings(cloned.studentRatings);
      setPasteFeedbackMsg(
        `Respostas de "${autoPasteSource.component}" (${autoPasteSource.classGroup}) coladas! Ajuste apenas o que for diferente nesta matéria e salve ou envie.`
      );
      onAutoPasteApplied?.();
    }
  }, [autoPasteSource]);

  const classSpecificSubjects =
    currentUser.role === 'professor'
      ? getTeacherSubjectsForClass(currentUser, classGroup)
      : teacherSubjects;

  const hasMultipleSubjectsInClass =
    currentUser.role === 'professor' &&
    teachesMultipleSubjectsInClass(currentUser, classGroup);

  const currentFormHasContent = hasReportContent({
    answers,
    dimensionRatings,
    studentRatings,
  });

  const canCopyCurrentForm =
    Boolean(onCopyAnswers) &&
    hasMultipleSubjectsInClass &&
    currentFormHasContent &&
    !isUnassignedReportComponent(component, allSchoolSubjectNames);

  const isCurrentCopiedSource =
    Boolean(activeReport?.id) && copiedAnswers?.sourceReportId === activeReport?.id;

  const sameClassOtherSubjectReports = hasMultipleSubjectsInClass
    ? allReports
        .filter((r) => {
          if (r.teacherId !== currentUser.id) return false;
          if (activeReport?.id && r.id === activeReport.id) return false;
          if (!isSameClassGroup(r.classGroup, classGroup)) return false;
          if (isUnassignedReportComponent(r.component, allSchoolSubjectNames)) return false;
          if (!hasReportContent(r)) return false;
          if (
            !isUnassignedReportComponent(component, allSchoolSubjectNames) &&
            normalizeTeacherText(r.component) === normalizeTeacherText(component)
          ) {
            return false;
          }
          return true;
        })
        .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    : [];

  useEffect(() => {
    if (
      sameClassOtherSubjectReports.length > 0 &&
      !sameClassOtherSubjectReports.some((r) => r.id === selectedSourceReportId)
    ) {
      setSelectedSourceReportId(sameClassOtherSubjectReports[0].id);
    } else if (sameClassOtherSubjectReports.length === 0 && selectedSourceReportId) {
      setSelectedSourceReportId('');
    }
  }, [sameClassOtherSubjectReports, selectedSourceReportId]);

  // Students of current classGroup (normalized for ° vs º, spacing, casing differences) sorted by rollNumber/name
  const currentClassStudents = students
    .filter((s) => isSameClassGroup(s.classGroup, classGroup))
    .sort((a, b) => {
      const numA = parseInt(a.rollNumber || '', 10);
      const numB = parseInt(b.rollNumber || '', 10);
      if (!isNaN(numA) && !isNaN(numB) && numA !== numB) {
        return numA - numB;
      }
      return (a.name || '').localeCompare(b.name || '', 'pt-BR');
    });

  // Calculate completion percentage
  const totalQuestions = questions.length;
  const answeredCount = questions.filter(
    (q) => answers[q.id] && answers[q.id].trim().length > 0
  ).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const handleAnswerChange = (questionId: string, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: val,
    }));
  };

  const handleDimensionRatingChange = (dimId: string, rating: ConceptRating) => {
    setDimensionRatings((prev) => ({
      ...prev,
      [dimId]: rating,
    }));
  };

  const handleStudentRatingChange = (
    stdId: string,
    rating?: ConceptRating,
    notes?: string
  ) => {
    setStudentRatings((prev) => ({
      ...prev,
      [stdId]: {
        rating,
        notes: notes !== undefined ? notes : prev[stdId]?.notes,
      },
    }));
  };

  const handleCopyCurrentForm = () => {
    if (!onCopyAnswers || !canCopyCurrentForm) return;
    const cloned = cloneReportResponses({
      answers,
      dimensionRatings,
      studentRatings,
    });
    onCopyAnswers({
      sourceReportId: activeReport?.id || `draft-${Date.now()}`,
      teacherId: currentUser.id,
      classGroup,
      component,
      bimester,
      answers: cloned.answers,
      dimensionRatings: cloned.dimensionRatings,
      studentRatings: cloned.studentRatings,
      copiedAt: new Date().toISOString(),
    });
    setPasteFeedbackMsg(
      `Respostas de "${component}" (${classGroup}) copiadas! Agora abra a ficha de outra matéria desta turma para colar.`
    );
    setTimeout(() => setPasteFeedbackMsg(null), 5000);
  };

  const applyPastedResponses = (
    sourceLabel: string,
    cloned: ReturnType<typeof cloneReportResponses>
  ) => {
    setAnswers(cloned.answers);
    setDimensionRatings(cloned.dimensionRatings);
    setStudentRatings(cloned.studentRatings);
    setPendingPasteOverwrite(null);
    setPasteFeedbackMsg(
      `Respostas copiadas de "${sourceLabel}" coladas com sucesso! Revise e ajuste apenas o que for diferente em ${component}.`
    );
  };

  const handleRequestPasteFromCopied = () => {
    if (
      !copiedAnswers ||
      !canPasteCopiedAnswers(
        currentUser,
        copiedAnswers,
        classGroup,
        component,
        allSchoolSubjectNames
      )
    ) {
      return;
    }
    const cloned = cloneReportResponses(copiedAnswers);
    if (currentFormHasContent) {
      setPendingPasteOverwrite({
        sourceLabel: copiedAnswers.component,
        ...cloned,
      });
    } else {
      applyPastedResponses(copiedAnswers.component, cloned);
    }
  };

  const handleRequestPasteFromReport = () => {
    const sourceReport = sameClassOtherSubjectReports.find(
      (r) => r.id === selectedSourceReportId
    );
    if (!sourceReport) return;
    if (
      isUnassignedReportComponent(component, allSchoolSubjectNames) ||
      normalizeTeacherText(sourceReport.component) === normalizeTeacherText(component)
    ) {
      return;
    }
    const cloned = cloneReportResponses(sourceReport);
    const label = `${sourceReport.component} (${sourceReport.bimester})`;
    if (currentFormHasContent) {
      setPendingPasteOverwrite({
        sourceLabel: label,
        ...cloned,
      });
    } else {
      applyPastedResponses(label, cloned);
    }
  };

  const handleQuickDraftSave = () => {
    const reportToSave: PreCouncilReport = {
      id: activeReport?.id || `rep-${Date.now()}`,
      schoolName: SCHOOL_NAME,
      schoolSubtitle: SCHOOL_SUBTITLE,
      title: REPORT_TITLE,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      component: component || 'A definir pelo professor',
      classGroup,
      date,
      bimester,
      answers,
      dimensionRatings,
      studentRatings,
      status: 'rascunho',
      createdAt: activeReport?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pedagogaSignature: activeReport?.pedagogaSignature || { signed: false },
      diretoraSignature: activeReport?.diretoraSignature || { signed: false },
    };

    onSaveReport(reportToSave);
    setSaveSuccessMsg('Rascunho salvo com sucesso! Você pode continuar preenchendo quando quiser.');
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  const handleSubmitFinal = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (
      !component.trim() ||
      isUnassignedReportComponent(component, allSchoolSubjectNames)
    ) {
      errors.push('Selecione a matéria / componente curricular desta turma antes de enviar.');
    }

    // Verify required questions
    questions.forEach((q) => {
      if (q.required && (!answers[q.id] || answers[q.id].trim().length === 0)) {
        errors.push(`A pergunta "${q.prompt.slice(0, 50)}..." é obrigatória.`);
      }
    });

    if (errors.length > 0) {
      setValidationErrors(errors);
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }

    setValidationErrors([]);

    const reportToSave: PreCouncilReport = {
      id: activeReport?.id || `rep-${Date.now()}`,
      schoolName: SCHOOL_NAME,
      schoolSubtitle: SCHOOL_SUBTITLE,
      title: REPORT_TITLE,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      component,
      classGroup,
      date,
      bimester,
      answers,
      dimensionRatings,
      studentRatings,
      status: 'enviado',
      createdAt: activeReport?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pedagogaSignature: activeReport?.pedagogaSignature || { signed: false },
      diretoraSignature: activeReport?.diretoraSignature || { signed: false },
    };

    onSaveReport(reportToSave);
  };

  // Sort sections and questions
  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  // Map each question to a continuous number (Questão 1, Questão 2, ...)
  const questionNumberMap = new Map<string, number>();
  let runningIndex = 1;
  sortedSections.forEach((sec) => {
    const secQuestions = questions
      .filter((q) => q.sectionId === sec.id)
      .sort((a, b) => a.order - b.order);
    secQuestions.forEach((q) => {
      questionNumberMap.set(q.id, runningIndex++);
    });
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Back to list navigation */}
      <div className="mb-4 flex items-center justify-between">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-100 border border-stone-200 px-3.5 py-2 rounded-xl transition-colors shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para Minhas Fichas</span>
          </button>
        )}

        {activeReport && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-semibold">
            <Lock className="w-3.5 h-3.5 text-amber-700" />
            <span>
              Ficha autorizada pela Direção: {classGroup} • {bimester} •{' '}
              {component || 'Selecione a matéria'}
            </span>
          </div>
        )}
      </div>

      {/* Top Banner Alert for teacher */}
      <div className="mb-6 bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-center gap-2.5 text-xs text-amber-900 shadow-xs">
        <FileCheck className="w-5 h-5 text-amber-700 shrink-0" />
        <div>
          <span className="font-bold">Formulário Digital Oficial:</span> Preencha
          diretamente no computador ou celular. Seus dados são salvos
          automaticamente e arquivados no painel da diretora.
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2 animate-fade-in shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {validationErrors.length > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-xs shadow-xs">
          <div className="flex items-center gap-2 font-bold mb-1 text-red-900">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>Por favor, preencha os campos obrigatórios antes de enviar:</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-stone-700 pl-1">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Official Document Sheet Paper */}
      <form onSubmit={handleSubmitFinal} className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
        {/* Paper Document Header (Matches physical sheet layout) */}
        <div className="p-6 sm:p-8 bg-stone-50 border-b border-stone-200 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-200/60 rounded-full text-[11px] font-semibold text-stone-700 mb-3 uppercase tracking-wider">
            Documento Pedagógico Oficial
          </div>

          <h2 className="text-base sm:text-lg font-extrabold text-stone-900 tracking-wide uppercase font-serif">
            {SCHOOL_NAME}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-stone-600 tracking-wider uppercase mt-0.5">
            {SCHOOL_SUBTITLE}
          </p>

          <div className="my-3 mx-auto w-24 h-0.5 bg-amber-600/40 rounded-full" />

          <h3 className="text-sm sm:text-base font-bold text-stone-900 uppercase tracking-widest text-amber-800">
            {REPORT_TITLE}
          </h3>

          {/* Header Metadata Grid */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left pt-4 border-t border-stone-200/80">
            {/* Componente Curricular */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                <span>Matéria / Componente *:</span>
              </label>
              <select
                value={component}
                onChange={(e) => setComponent(e.target.value)}
                required
                className={`w-full bg-white border rounded-lg px-3 py-2 text-xs text-stone-900 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 font-semibold ${
                  !component
                    ? 'border-amber-500 ring-2 ring-amber-200 bg-amber-50/40'
                    : 'border-stone-300'
                }`}
              >
                {(classSpecificSubjects.length > 1 || !component) && (
                  <option value="">-- Selecione a matéria da turma --</option>
                )}
                {Array.from(
                  new Set([
                    ...(currentUser.role === 'professor' && classSpecificSubjects.length > 0
                      ? classSpecificSubjects
                      : allSchoolSubjectNames),
                    ...(component &&
                    !isUnassignedReportComponent(component, allSchoolSubjectNames)
                      ? [component]
                      : []),
                  ])
                ).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Professor(a) */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                <Users2 className="w-3.5 h-3.5 text-stone-500" />
                Professor(a):
              </label>
              <input
                type="text"
                value={currentUser.name}
                readOnly
                className="w-full bg-stone-100 border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-800 font-medium cursor-not-allowed"
              />
            </div>

            {/* Turma */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-stone-500" />
                {activeReport ? 'Turma Definida:' : 'Turma:'}
              </label>
              {activeReport ? (
                <div className="relative">
                  <input
                    type="text"
                    value={classGroup}
                    readOnly
                    title="Turma autorizada e fixada pela Direção Escolar"
                    className="w-full bg-stone-100 border border-stone-300 rounded-lg px-3 py-2 pr-14 text-xs text-stone-800 font-bold cursor-not-allowed select-none"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[10px] font-semibold text-stone-500 bg-stone-200/90 px-1.5 py-0.5 rounded">
                    <Lock className="w-2.5 h-2.5" /> Fixo
                  </span>
                </div>
              ) : (
                <select
                  value={classGroup}
                  onChange={(e) => setClassGroup(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 font-semibold focus:ring-2 focus:ring-amber-500"
                >
                  {(currentUser.role === 'professor' && teacherClasses.length > 0
                    ? teacherClasses
                    : classes.length > 0
                    ? classes.map((c) => c.name)
                    : AVAILABLE_CLASSES
                  ).map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Data & Trimestre */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-stone-500" />
                Data & Trimestre:
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-lg px-2 py-2 text-xs text-stone-900 focus:ring-2 focus:ring-amber-500"
                />
                <div className="relative shrink-0 w-32">
                  <input
                    type="text"
                    value={bimester}
                    readOnly
                    title="Trimestre autorizado e fixado pela Direção Escolar"
                    className="w-full bg-stone-100 border border-stone-300 rounded-lg px-2 py-2 pr-12 text-xs text-stone-800 font-bold cursor-not-allowed select-none text-center"
                  />
                  <span className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-0.5 text-[9px] font-semibold text-stone-500 bg-stone-200/90 px-1 py-0.5 rounded">
                    <Lock className="w-2 h-2" /> Fixo
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 pt-3 border-t border-stone-200/80 flex items-center justify-between text-xs text-stone-500">
            <span>
              Progresso do preenchimento: <strong>{answeredCount}</strong> de{' '}
              <strong>{totalQuestions}</strong> questões respondidas
            </span>
            <div className="w-32 bg-stone-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Copy / Paste Responses across different subjects of the same class */}
          {hasMultipleSubjectsInClass && (
            <div className="mt-4 pt-3 border-t border-stone-200/80 text-left space-y-2.5">
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 flex flex-col gap-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-stone-900">
                      Reaproveitar Respostas da Turma ({classGroup})
                    </p>
                    <p className="text-[11px] text-stone-600">
                      Disponível porque você leciona mais de uma matéria nesta turma. Copie e cole as respostas entre matérias diferentes e edite apenas o necessário.
                    </p>
                  </div>

                  {onCopyAnswers && (
                    <button
                      type="button"
                      id="btn-copy-form-answers"
                      onClick={handleCopyCurrentForm}
                      disabled={!canCopyCurrentForm}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 ${
                        canCopyCurrentForm
                          ? isCurrentCopiedSource
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 cursor-pointer'
                            : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-300 cursor-pointer'
                          : 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                      }`}
                      title={
                        canCopyCurrentForm
                          ? 'Copiar respostas desta ficha para colar em outra matéria desta turma'
                          : 'Selecione a matéria e preencha ao menos uma resposta para copiar'
                      }
                    >
                      {isCurrentCopiedSource ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Respostas Copiadas</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-700" />
                          <span>Copiar Respostas desta Ficha</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Option A: Paste from Clipboard (copiedAnswers) */}
                {copiedAnswers &&
                  copiedAnswers.teacherId === currentUser.id &&
                  isSameClassGroup(copiedAnswers.classGroup, classGroup) && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-amber-200 rounded-lg px-3 py-2">
                      {canPasteCopiedAnswers(
                        currentUser,
                        copiedAnswers,
                        classGroup,
                        component,
                        allSchoolSubjectNames
                      ) ? (
                        <>
                          <span className="text-xs text-stone-700">
                            Na área de transferência: respostas de{' '}
                            <strong className="text-stone-900">{copiedAnswers.component}</strong> ({copiedAnswers.bimester})
                          </span>
                          <button
                            type="button"
                            id="btn-paste-copied-answers"
                            onClick={handleRequestPasteFromCopied}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                          >
                            <ClipboardPaste className="w-3.5 h-3.5" />
                            <span>Colar Respostas de {copiedAnswers.component}</span>
                          </button>
                        </>
                      ) : isUnassignedReportComponent(component, allSchoolSubjectNames) ? (
                        <span className="text-[11px] text-amber-900">
                          Você copiou respostas de <strong>{copiedAnswers.component}</strong>. Selecione uma matéria diferente acima para liberar o botão Colar.
                        </span>
                      ) : (
                        <span className="text-[11px] text-stone-600">
                          As respostas copiadas são da mesma matéria (<strong>{copiedAnswers.component}</strong>). A colagem só é permitida em outra matéria desta turma.
                        </span>
                      )}
                    </div>
                  )}

                {/* Option B: Direct Copy & Paste from any other filled report of this class */}
                {sameClassOtherSubjectReports.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white border border-stone-200 rounded-lg px-3 py-2">
                    <label
                      htmlFor="select-paste-source-report"
                      className="text-[11px] font-semibold text-stone-700 shrink-0"
                    >
                      Copiar direto de outra ficha desta turma:
                    </label>
                    <select
                      id="select-paste-source-report"
                      value={selectedSourceReportId}
                      onChange={(e) => setSelectedSourceReportId(e.target.value)}
                      className="flex-1 bg-stone-50 border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs text-stone-900 font-medium focus:bg-white focus:ring-2 focus:ring-amber-500"
                    >
                      {sameClassOtherSubjectReports.map((rep) => (
                        <option key={rep.id} value={rep.id}>
                          {rep.component} — {rep.bimester} (
                          {rep.status === 'rascunho' ? 'Rascunho' : 'Enviada'})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      id="btn-paste-from-class-report"
                      disabled={isUnassignedReportComponent(component, allSchoolSubjectNames)}
                      onClick={handleRequestPasteFromReport}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                        isUnassignedReportComponent(component, allSchoolSubjectNames)
                          ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer'
                      }`}
                      title={
                        isUnassignedReportComponent(component, allSchoolSubjectNames)
                          ? 'Selecione a matéria desta ficha antes de colar'
                          : 'Colar respostas da ficha selecionada'
                      }
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" />
                      <span>Colar Respostas</span>
                    </button>
                  </div>
                )}

                {/* Overwrite confirmation */}
                {pendingPasteOverwrite && (
                  <div className="bg-amber-100/80 border border-amber-300 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
                    <span>
                      Esta ficha já tem respostas preenchidas. Substituir pelas respostas de{' '}
                      <strong>{pendingPasteOverwrite.sourceLabel}</strong>?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPendingPasteOverwrite(null)}
                        className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 rounded-lg font-semibold cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          applyPastedResponses(pendingPasteOverwrite.sourceLabel, {
                            answers: pendingPasteOverwrite.answers,
                            dimensionRatings: pendingPasteOverwrite.dimensionRatings,
                            studentRatings: pendingPasteOverwrite.studentRatings,
                          })
                        }
                        className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-bold cursor-pointer"
                      >
                        Confirmar e Colar
                      </button>
                    </div>
                  </div>
                )}

                {pasteFeedbackMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{pasteFeedbackMsg}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Sections and Questions */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* SECTION: AVALIAÇÃO CONCEITUAL (RUIM, REGULAR, BOM, ÓTIMO) */}
          <div className="bg-gradient-to-br from-amber-50/50 to-stone-50 rounded-2xl border-2 border-amber-300/80 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-amber-200">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-600" />
                <h4 className="text-sm sm:text-base font-extrabold text-stone-900 tracking-wide uppercase font-serif">
                  Avaliação Conceitual da Turma por Critérios Pedagógicos
                </h4>
              </div>
              <span className="text-[11px] font-semibold text-amber-900 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-300">
                Critérios Oficiais
              </span>
            </div>

            <p className="text-xs text-stone-600 mb-5 leading-relaxed">
              Avalie o desempenho global da turma <strong>{classGroup}</strong> no componente <strong>{component}</strong> selecionando o conceito correspondente em cada critério abaixo:
            </p>

            {/* Dimension Ratings Grid */}
            <div className="space-y-4 mb-6">
              {EVALUATION_DIMENSIONS.map((dim) => {
                const currentRating = dimensionRatings[dim.id];
                return (
                  <div
                    key={dim.id}
                    className="bg-white rounded-xl border border-stone-200 p-3.5 sm:p-4 hover:border-amber-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="sm:w-1/2">
                      <p className="text-xs sm:text-sm font-bold text-stone-900">
                        {dim.name}
                      </p>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {dim.description}
                      </p>
                    </div>

                    {/* Radio-like buttons for Ruim, Regular, Bom, Otimo */}
                    <div className="grid grid-cols-4 gap-1.5 sm:w-auto shrink-0">
                      {(['ruim', 'regular', 'bom', 'otimo'] as ConceptRating[]).map((r) => {
                        const isSelected = currentRating === r;
                        const label =
                          r === 'otimo'
                            ? 'Ótimo'
                            : r === 'bom'
                            ? 'Bom'
                            : r === 'regular'
                            ? 'Regular'
                            : 'Ruim';

                        const colorClasses =
                          r === 'otimo'
                            ? isSelected
                              ? 'bg-emerald-600 text-white border-emerald-700 font-extrabold shadow-xs'
                              : 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : r === 'bom'
                            ? isSelected
                              ? 'bg-blue-600 text-white border-blue-700 font-extrabold shadow-xs'
                              : 'bg-blue-50/70 text-blue-800 border-blue-200 hover:bg-blue-100'
                            : r === 'regular'
                            ? isSelected
                              ? 'bg-amber-600 text-white border-amber-700 font-extrabold shadow-xs'
                              : 'bg-amber-50/70 text-amber-800 border-amber-200 hover:bg-amber-100'
                            : isSelected
                            ? 'bg-rose-600 text-white border-rose-700 font-extrabold shadow-xs'
                            : 'bg-rose-50/70 text-rose-800 border-rose-200 hover:bg-rose-100';

                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => handleDimensionRatingChange(dim.id, r)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all text-center ${colorClasses}`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Student Individual Evaluations */}
            {currentClassStudents.length > 0 ? (
              <div className="mt-6 pt-5 border-t border-amber-200">
                <div className="mb-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-stone-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-700" />
                    <span>Avaliação Conceitual Individual dos Alunos da Turma</span>
                  </h5>
                  <p className="text-[11px] text-stone-500">
                    Atribua o conceito individual de cada estudante da turma nesta disciplina:
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-stone-200 overflow-hidden divide-y divide-stone-100">
                  {currentClassStudents.map((std) => {
                    const stRating = studentRatings[std.id]?.rating;
                    const stNotes = studentRatings[std.id]?.notes || '';

                    return (
                      <div
                        key={std.id}
                        className="p-3 hover:bg-stone-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 sm:w-1/3">
                          <span className="w-5 text-[10px] font-mono font-bold text-stone-400">
                            {std.rollNumber || '-'}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-stone-900 leading-tight">
                              {std.name}
                            </p>
                            {std.status === 'atencao' && (
                              <span className="text-[10px] font-semibold text-amber-800">
                                Sinalizado para atenção
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Concept buttons for student */}
                        <div className="flex items-center gap-1 shrink-0">
                          {(['ruim', 'regular', 'bom', 'otimo'] as ConceptRating[]).map((r) => {
                            const isSel = stRating === r;
                            const label =
                              r === 'otimo'
                                ? 'Ótimo'
                                : r === 'bom'
                                ? 'Bom'
                                : r === 'regular'
                                ? 'Regular'
                                : 'Ruim';

                            const btnClass =
                              r === 'otimo'
                                ? isSel
                                  ? 'bg-emerald-600 text-white font-bold'
                                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                : r === 'bom'
                                ? isSel
                                  ? 'bg-blue-600 text-white font-bold'
                                  : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                                : r === 'regular'
                                ? isSel
                                  ? 'bg-amber-600 text-white font-bold'
                                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                                : isSel
                                ? 'bg-rose-600 text-white font-bold'
                                : 'bg-rose-50 text-rose-800 hover:bg-rose-100';

                            return (
                              <button
                                key={r}
                                type="button"
                                onClick={() =>
                                  handleStudentRatingChange(
                                    std.id,
                                    stRating === r ? undefined : r,
                                    stNotes
                                  )
                                }
                                className={`px-2.5 py-1 rounded text-[11px] border border-stone-200 transition-all ${btnClass}`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Short Note */}
                        <div className="sm:w-1/3">
                          <input
                            type="text"
                            placeholder="Obs individual (opcional)..."
                            value={stNotes}
                            onChange={(e) =>
                              handleStudentRatingChange(std.id, stRating, e.target.value)
                            }
                            className="w-full bg-stone-50 border border-stone-300 rounded-lg px-2.5 py-1 text-[11px] text-stone-800 placeholder:text-stone-400 focus:bg-white focus:ring-1 focus:ring-amber-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-6 pt-5 border-t border-amber-200">
                <div className="bg-white/90 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-stone-700">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-stone-900">
                      Nenhum estudante vinculado à turma "{classGroup}".
                    </p>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Caso esta turma já possua alunos, solicite à Direção verificar na aba{' '}
                      <strong>Alunos e Turmas</strong> se os estudantes estão cadastrados exatamente nesta turma.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {sortedSections.map((sec) => {
            const sectionQuestions = questions
              .filter((q) => q.sectionId === sec.id)
              .sort((a, b) => a.order - b.order);

            if (sectionQuestions.length === 0) return null;

            return (
              <div
                key={sec.id}
                className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 shadow-xs hover:border-amber-200 transition-colors"
              >
                {/* Section Header */}
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-stone-100">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                  <h4 className="text-sm sm:text-base font-bold text-stone-900 tracking-wide uppercase font-serif">
                    {sec.title}
                  </h4>
                </div>

                {/* Question items */}
                <div className="space-y-6">
                  {sectionQuestions.map((q) => {
                    const currentVal = answers[q.id] || '';
                    const isAnswered = currentVal.trim().length > 0;
                    const qNum = questionNumberMap.get(q.id) || q.order;

                    return (
                      <div key={q.id} className="group">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <label
                            htmlFor={`q-${q.id}`}
                            className="text-xs sm:text-sm font-semibold text-stone-800 leading-snug cursor-pointer flex items-start gap-2"
                          >
                            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-stone-700 font-bold text-xs font-sans shrink-0">
                              Questão {qNum}
                            </span>
                            <span className="mt-0.5">
                              {q.prompt}
                              {q.required && (
                                <span
                                  className="text-red-600 ml-1 font-bold"
                                  title="Campo obrigatório"
                                >
                                  *
                                </span>
                              )}
                            </span>
                          </label>

                          {isAnswered && (
                            <span className="shrink-0 flex items-center gap-1 text-[11px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full mt-0.5">
                              <CheckCircle2 className="w-3 h-3" />
                              Preenchido
                            </span>
                          )}
                        </div>

                        <div className="relative">
                          <textarea
                            id={`q-${q.id}`}
                            rows={3}
                            value={currentVal}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder={q.placeholder || 'Digite sua resposta detalhada aqui...'}
                            className={`w-full text-xs sm:text-sm text-stone-800 bg-stone-50/50 hover:bg-white focus:bg-white border rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all leading-relaxed ${
                              !isAnswered && q.required && validationErrors.length > 0
                                ? 'border-red-400 bg-red-50/30'
                                : 'border-stone-300'
                            }`}
                          />
                          <div className="flex justify-between items-center text-[10px] text-stone-600 px-1 mt-1">
                            <span>
                              {q.required ? 'Resposta obrigatória' : 'Opcional'}
                            </span>
                            <span>{currentVal.length} caracteres</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Document Footer & Actions */}
        <div className="p-6 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-stone-700">
            Status atual:{' '}
            <span className="font-semibold text-stone-800 uppercase">
              {activeReport?.status === 'visto'
                ? 'Homologado com Visto'
                : activeReport?.status === 'enviado'
                ? 'Enviado para a Direção'
                : 'Em Edição (Rascunho)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-300 hover:bg-stone-100 rounded-xl transition-colors"
              >
                Voltar / Cancelar
              </button>
            )}

            <button
              type="button"
              id="btn-save-draft"
              onClick={handleQuickDraftSave}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-700 bg-white border border-stone-300 hover:bg-stone-100 rounded-xl transition-colors shadow-xs"
            >
              <Save className="w-4 h-4 text-stone-500" />
              <span>Salvar Rascunho</span>
            </button>

            <button
              type="submit"
              id="btn-submit-final"
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 rounded-xl transition-all shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>Enviar à Direção</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
