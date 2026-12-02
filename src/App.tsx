import React, { useState, useEffect } from 'react';
import {
  AppTheme,
  CopiedReportAnswers,
  User,
  Question,
  QuestionSection,
  PreCouncilReport,
  SchoolClass,
  SchoolSubject,
  Student,
} from './types';
import {
  getStoredUsers,
  saveStoredUsers,
  getStoredQuestions,
  saveStoredQuestions,
  getStoredSections,
  saveStoredSections,
  getStoredReports,
  saveStoredReports,
  getStoredClasses,
  saveStoredClasses,
  getStoredSubjects,
  saveStoredSubjects,
  getStoredStudents,
  saveStoredStudents,
  getCurrentUser,
  setCurrentUser as persistCurrentUser,
} from './utils/storage';
import {
  subscribeUsers,
  subscribeQuestions,
  subscribeSections,
  subscribeReports,
  subscribeClasses,
  subscribeSubjects,
  subscribeStudents,
  saveUserDoc,
  batchSaveUsers,
  deleteUserDoc,
  saveQuestionDoc,
  deleteQuestionDoc,
  saveSectionDoc,
  deleteSectionDoc,
  saveReportDoc,
  deleteReportDoc,
  saveClassDoc,
  deleteClassDoc,
  saveSubjectDoc,
  deleteSubjectDoc,
  saveStudentDoc,
  batchSaveStudents,
  deleteStudentDoc,
  normalizeSchoolEmailDomain,
} from './firebase';
import { DEFAULT_SCHOOL_LOGO_URL } from './data/initialData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ContactModal } from './components/ContactModal';
import { LoginScreen } from './components/LoginScreen';
import { ReportForm } from './components/ReportForm';
import { TeacherReportList } from './components/TeacherReportList';
import { DirectorDashboard } from './components/DirectorDashboard';
import { TeacherManagement } from './components/TeacherManagement';
import { QuestionManagement } from './components/QuestionManagement';
import { ReleaseReportManagement } from './components/ReleaseReportManagement';
import { ClassManagement } from './components/ClassManagement';
import { SubjectManagement } from './components/SubjectManagement';
import { StudentManagement } from './components/StudentManagement';
import { ClassPanorama } from './components/ClassPanorama';
import { ClassPerformance } from './components/ClassPerformance';
import { ReportViewModal } from './components/ReportViewModal';
import { AdminProfileModal } from './components/AdminProfileModal';
import { TeacherProfileModal } from './components/TeacherProfileModal';
import { ChristmasAtmosphere } from './components/ChristmasAtmosphere';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  AdminTeamManagement,
  isGeneralDirector,
} from './components/AdminTeamManagement';
import { CheckCircle2 } from 'lucide-react';

import firebaseConfig from '../firebase-applet-config.json';

const LOGO_STORAGE_KEY = `school_custom_logo_${firebaseConfig.firestoreDatabaseId || 'default'}`;
const THEME_STORAGE_KEY = `pre_conselho_theme_${firebaseConfig.firestoreDatabaseId || 'default'}`;

const THEME_LABELS: Record<AppTheme, string> = {
  natal: 'Clima de Natal',
  'natal-noite': 'Noite de Natal',
  padrao: 'Tema Padrão',
};

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [sections, setSections] = useState<QuestionSection[]>([]);
  const [reports, setReports] = useState<PreCouncilReport[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [subjects, setSubjects] = useState<SchoolSubject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  // School crest / logo state (official school crest)
  const [schoolLogoUrl, setSchoolLogoUrlState] = useState<string>(() => {
    const saved = localStorage.getItem(LOGO_STORAGE_KEY);
    return saved && saved.trim() !== '' ? saved : DEFAULT_SCHOOL_LOGO_URL;
  });

  const handleUpdateSchoolLogo = (url: string) => {
    setSchoolLogoUrlState(url);
    if (url) {
      localStorage.setItem(LOGO_STORAGE_KEY, url);
    } else {
      localStorage.removeItem(LOGO_STORAGE_KEY);
    }
  };

  // Sync browser page favicon with school logo
  useEffect(() => {
    const iconHref =
      schoolLogoUrl && schoolLogoUrl !== DEFAULT_SCHOOL_LOGO_URL
        ? schoolLogoUrl
        : '/favicon.png';
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/png"]') ||
      document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = iconHref;
    }
  }, [schoolLogoUrl]);

  // Contact Modal State
  const [isContactModalOpen, setIsContactModalOpen] = useState<boolean>(false);

  // Admin Profile Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  // Navigation tab
  const [activeTab, setActiveTab] = useState<string>('archive');

  // Selected report for viewing in modal / printing
  const [viewingReport, setViewingReport] = useState<PreCouncilReport | null>(null);
  const [autoPrintModal, setAutoPrintModal] = useState<boolean>(false);

  // Selected report for editing (draft)
  const [editingReport, setEditingReport] = useState<PreCouncilReport | null>(null);

  // Copied form answers clipboard (for teachers with same class in different subjects)
  const [copiedAnswers, setCopiedAnswers] = useState<CopiedReportAnswers | null>(null);
  const [autoPasteSource, setAutoPasteSource] = useState<CopiedReportAnswers | null>(null);

  // Initial filter for student management tab
  const [studentInitialFilter, setStudentInitialFilter] = useState<string>('all');

  // Notification toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // App Theme state (Natal | Noite de Natal | Padrão)
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as AppTheme | null;
      if (saved === 'natal' || saved === 'natal-noite' || saved === 'padrao') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'natal';
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleTheme = () => {
    const order: AppTheme[] = ['natal', 'natal-noite', 'padrao'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    showToast(`Tema alterado para: ${THEME_LABELS[next]}`);
  };

  // Initial load and Real-time Firestore Subscriptions
  useEffect(() => {
    // 1. Instant hydration from local storage cache
    const loadedUsers = getStoredUsers().map((u) => ({
      ...u,
      email: normalizeSchoolEmailDomain(u.email),
      username: u.username || u.name,
      password: u.password || '123',
    }));
    const loadedQuestions = getStoredQuestions();
    const loadedSections = getStoredSections();
    const loadedReports = getStoredReports();
    const loadedClasses = getStoredClasses();
    const loadedSubjects = getStoredSubjects();
    const loadedStudents = getStoredStudents();
    const rawActiveUser = getCurrentUser();
    const activeUser = rawActiveUser
      ? { ...rawActiveUser, email: normalizeSchoolEmailDomain(rawActiveUser.email) }
      : null;

    setUsers(loadedUsers);
    setQuestions(loadedQuestions);
    setSections(loadedSections);
    setReports(loadedReports);
    setClasses(loadedClasses);
    setSubjects(loadedSubjects);
    setStudents(loadedStudents);
    setCurrentUserState(activeUser);

    if (activeUser) {
      if (activeUser.role === 'diretora') {
        setActiveTab('archive');
      } else {
        setActiveTab('my-reports');
      }
    }

    // 2. Real-time Firebase Firestore synchronization across all devices and browsers
    const unsubUsers = subscribeUsers((cloudUsers) => {
      const sanitizedUsers = cloudUsers.map((u) => ({
        ...u,
        username: u.username || u.name,
        password: u.password || '123',
      }));
      setUsers(sanitizedUsers);
      saveStoredUsers(sanitizedUsers);
      setCurrentUserState((prev) => {
        if (!prev) return null;
        const updatedSelf = sanitizedUsers.find((u) => u.id === prev.id);
        if (updatedSelf) {
          persistCurrentUser(updatedSelf);
          return updatedSelf;
        }
        return prev;
      });
    });

    const unsubQuestions = subscribeQuestions((cloudQuestions) => {
      setQuestions(cloudQuestions);
      saveStoredQuestions(cloudQuestions);
    });

    const unsubSections = subscribeSections((cloudSections) => {
      setSections(cloudSections);
      saveStoredSections(cloudSections);
    });

    const unsubReports = subscribeReports((cloudReports) => {
      setReports(cloudReports);
      saveStoredReports(cloudReports);
    });

    const unsubClasses = subscribeClasses((cloudClasses) => {
      setClasses(cloudClasses);
      saveStoredClasses(cloudClasses);
    });

    const unsubSubjects = subscribeSubjects((cloudSubjects) => {
      setSubjects(cloudSubjects);
      saveStoredSubjects(cloudSubjects);
    });

    const unsubStudents = subscribeStudents((cloudStudents) => {
      setStudents(cloudStudents);
      saveStoredStudents(cloudStudents);
    });

    return () => {
      unsubUsers();
      unsubQuestions();
      unsubSections();
      unsubReports();
      unsubClasses();
      unsubSubjects();
      unsubStudents();
    };
  }, []);

  // Handle successful login
  const handleLoginSuccess = (user: User) => {
    setCurrentUserState(user);
    persistCurrentUser(user);
    setEditingReport(null);

    if (user.role === 'diretora') {
      setActiveTab('archive');
      const roleLabel = user.position ? ` (${user.position})` : '';
      showToast(`Bem-vindo(a), ${user.name}${roleLabel}! Painel administrativo conectado.`);
    } else {
      setActiveTab('my-reports');
      showToast(`Bem-vindo(a), Prof. ${user.name}! Painel docente conectado.`);
    }
  };

  // Handle logout
  const handleLogout = () => {
    setCurrentUserState(null);
    persistCurrentUser(null);
    setEditingReport(null);
    setViewingReport(null);
    setCopiedAnswers(null);
    setAutoPasteSource(null);
    showToast('Você saiu com segurança. Faça login para acessar novamente.');
  };

  const handleCopyReportAnswers = (copied: CopiedReportAnswers) => {
    setCopiedAnswers(copied);
    showToast(
      `Respostas de "${copied.classGroup}" (${copied.component}) copiadas! Abra a ficha de outra matéria desta turma para colar.`
    );
  };

  // Save or submit report (Syncs instantly to Firestore)
  const handleSaveReport = async (report: PreCouncilReport) => {
    const existingIndex = reports.findIndex((r) => r.id === report.id);
    let updatedReports: PreCouncilReport[];

    if (existingIndex >= 0) {
      updatedReports = [...reports];
      updatedReports[existingIndex] = report;
    } else {
      updatedReports = [report, ...reports];
    }

    setReports(updatedReports);
    saveStoredReports(updatedReports);
    setEditingReport(null);

    // Write to Firestore - broadcasts immediately to Director's browser
    await saveReportDoc(report);

    if (report.status === 'enviado') {
      showToast(
        `Ficha da turma "${report.classGroup}" enviada com sucesso! Visível instantaneamente no painel da Diretora.`
      );
      setActiveTab('my-reports');
    } else {
      showToast('Rascunho salvo e sincronizado na nuvem com sucesso!');
    }
  };

  // Delete report
  const handleDeleteReport = async (reportId: string) => {
    const updated = reports.filter((r) => r.id !== reportId);
    setReports(updated);
    saveStoredReports(updated);
    if (viewingReport?.id === reportId) setViewingReport(null);
    if (editingReport?.id === reportId) setEditingReport(null);

    await deleteReportDoc(reportId);
    showToast('Ficha de pré-conselho excluída com sucesso da nuvem.');
  };

  const handleDeleteMultipleReports = async (reportIds: string[]) => {
    if (reportIds.length === 0) return;
    const idSet = new Set(reportIds);
    const updated = reports.filter((r) => !idSet.has(r.id));
    setReports(updated);
    saveStoredReports(updated);
    if (viewingReport && idSet.has(viewingReport.id)) setViewingReport(null);
    if (editingReport && idSet.has(editingReport.id)) setEditingReport(null);

    for (const id of reportIds) {
      await deleteReportDoc(id);
    }
    showToast(`${reportIds.length} fichas removidas com sucesso da nuvem.`);
  };

  // Quick Sign by Director
  const handleQuickSign = async (
    reportId: string,
    signatureType: 'diretora' | 'pedagoga'
  ) => {
    const target = reports.find((r) => r.id === reportId);
    if (!target) return;

    const signerLabel = currentUser?.name
      ? `${currentUser.name}${currentUser.position ? ` (${currentUser.position})` : ''}`
      : undefined;

    let updatedReport: PreCouncilReport;
    if (signatureType === 'diretora') {
      updatedReport = {
        ...target,
        status: 'visto' as const,
        diretoraSignature: {
          signed: true,
          signedBy: signerLabel || 'Direção Geral',
          signedAt: new Date().toISOString(),
        },
      };
    } else {
      updatedReport = {
        ...target,
        pedagogaSignature: {
          signed: true,
          signedBy: signerLabel || 'Coordenação Pedagógica',
          signedAt: new Date().toISOString(),
        },
      };
    }

    const updated = reports.map((r) => (r.id === reportId ? updatedReport : r));
    setReports(updated);
    saveStoredReports(updated);

    await saveReportDoc(updatedReport);
    showToast('Visto registrado e sincronizado em tempo real!');
  };

  // Sign report from inside modal
  const handleSignReportFromModal = async (
    reportId: string,
    role: 'diretora' | 'pedagoga',
    notes?: string
  ) => {
    const target = reports.find((r) => r.id === reportId);
    if (!target) return;

    const signerLabel = currentUser?.name
      ? `${currentUser.name}${currentUser.position ? ` (${currentUser.position})` : ''}`
      : undefined;

    let updatedReport: PreCouncilReport;
    if (role === 'diretora') {
      updatedReport = {
        ...target,
        status: 'visto' as const,
        diretoraSignature: {
          signed: true,
          signedBy: signerLabel || 'Direção Geral',
          signedAt: new Date().toISOString(),
          notes: notes || undefined,
        },
      };
    } else {
      updatedReport = {
        ...target,
        pedagogaSignature: {
          signed: true,
          signedBy: signerLabel || 'Coordenação Pedagógica',
          signedAt: new Date().toISOString(),
          notes: notes || undefined,
        },
      };
    }

    const updated = reports.map((r) => (r.id === reportId ? updatedReport : r));
    setReports(updated);
    saveStoredReports(updated);
    setViewingReport(updatedReport);

    await saveReportDoc(updatedReport);
    showToast('Visto oficial e anotações gravadas na nuvem com sucesso!');
  };

  // Teacher management actions
  const handleAddTeacher = async (newTeacher: User) => {
    const updated = [...users, newTeacher];
    setUsers(updated);
    saveStoredUsers(updated);
    await saveUserDoc(newTeacher);
    showToast(`Professor(a) ${newTeacher.name} cadastrado(a) e salvo(a) na nuvem!`);
  };

  const handleAddMultipleTeachers = async (importedTeachers: User[]) => {
    if (importedTeachers.length === 0) return;
    setUsers((prev) => {
      const byId = new Map<string, User>(prev.map((u) => [u.id, u]));
      importedTeachers.forEach((t) => byId.set(t.id, t));
      const updated = Array.from(byId.values());
      saveStoredUsers(updated);
      return updated;
    });
    await batchSaveUsers(importedTeachers);
    showToast(`${importedTeachers.length} professor(es) importado(s) e sincronizado(s) na nuvem!`);
  };

  const handleUpdateTeacher = async (teacher: User) => {
    const updated = users.map((u) => (u.id === teacher.id ? teacher : u));
    setUsers(updated);
    saveStoredUsers(updated);
    if (currentUser?.id === teacher.id) {
      setCurrentUserState(teacher);
      persistCurrentUser(teacher);
    }
    await saveUserDoc(teacher);
    showToast('Dados do professor atualizados com sucesso.');
  };

  const handleDeleteTeacher = async (teacherId: string) => {
    const updated = users.filter((u) => u.id !== teacherId);
    setUsers(updated);
    saveStoredUsers(updated);
    await deleteUserDoc(teacherId);
    showToast('Professor removido do quadro docente.');
  };

  // Admin self-profile update
  const handleUpdateAdminProfile = async (updatedAdmin: User) => {
    const updated = users.map((u) => (u.id === updatedAdmin.id ? updatedAdmin : u));
    setUsers(updated);
    saveStoredUsers(updated);
    setCurrentUserState(updatedAdmin);
    persistCurrentUser(updatedAdmin);
    await saveUserDoc(updatedAdmin);
    showToast('Seus dados de acesso e perfil foram atualizados e salvos na nuvem!');
  };

  // Teacher self-profile update (Gmail/email & password only)
  const handleUpdateTeacherProfile = async (updatedTeacher: User) => {
    setUsers((prev) => {
      const updated = prev.map((u) => (u.id === updatedTeacher.id ? updatedTeacher : u));
      saveStoredUsers(updated);
      return updated;
    });
    setCurrentUserState(updatedTeacher);
    persistCurrentUser(updatedTeacher);
    await saveUserDoc(updatedTeacher);
    showToast('Seu e-mail de acesso e senha foram atualizados com sucesso!');
  };

  // Administrative Team CRUD actions
  const handleAddAdminUser = async (newAdmin: User) => {
    if (!isGeneralDirector(currentUser)) {
      showToast('Somente a Direção Geral pode cadastrar novos membros ou diretores.');
      return;
    }

    setUsers((prev) => {
      const updated = [...prev, newAdmin];
      saveStoredUsers(updated);
      return updated;
    });
    await saveUserDoc(newAdmin);
    showToast(`Acesso de ${newAdmin.name} criado e sincronizado na nuvem!`);
  };

  const handleUpdateAdminUser = async (updatedAdmin: User) => {
    if (!isGeneralDirector(currentUser) && updatedAdmin.id !== currentUser?.id) {
      showToast(
        'Somente a Direção Geral pode editar dados e senhas de outros integrantes.'
      );
      return;
    }

    setUsers((prev) => {
      const updated = prev.map((u) => (u.id === updatedAdmin.id ? updatedAdmin : u));
      saveStoredUsers(updated);
      return updated;
    });
    if (currentUser?.id === updatedAdmin.id) {
      setCurrentUserState(updatedAdmin);
      persistCurrentUser(updatedAdmin);
    }
    await saveUserDoc(updatedAdmin);
    showToast(`Dados de ${updatedAdmin.name} atualizados com sucesso.`);
  };

  const handleDeleteAdminUser = async (adminId: string) => {
    if (!isGeneralDirector(currentUser)) {
      showToast('Somente a Direção Geral pode excluir membros da equipe.');
      return;
    }
    if (adminId === currentUser?.id) {
      showToast('Não é possível excluir o usuário conectado no momento.');
      return;
    }

    const target = users.find((u) => u.id === adminId);
    if (target && isGeneralDirector(target)) {
      const remainingDirectors = users.filter(
        (u) => u.id !== adminId && isGeneralDirector(u)
      ).length;
      if (remainingDirectors < 1) {
        showToast(
          'Cadastre ou promova outro Diretor antes de excluir o único acesso da Direção Geral.'
        );
        return;
      }
    }

    setUsers((prev) => {
      const updated = prev.filter((u) => u.id !== adminId);
      saveStoredUsers(updated);
      return updated;
    });
    await deleteUserDoc(adminId);
    showToast('Acesso administrativo removido com sucesso.');
  };

  const handlePromoteUserToDirector = async (promotedUser: User) => {
    if (!isGeneralDirector(currentUser)) {
      showToast('Somente a Direção Geral pode promover usuários ou professores a Diretor.');
      return;
    }

    setUsers((prev) => {
      const updated = prev.map((u) => (u.id === promotedUser.id ? promotedUser : u));
      saveStoredUsers(updated);
      return updated;
    });
    if (currentUser?.id === promotedUser.id) {
      setCurrentUserState(promotedUser);
      persistCurrentUser(promotedUser);
    }
    await saveUserDoc(promotedUser);
    showToast(
      `${promotedUser.name} agora possui perfil de Diretor(a) (${promotedUser.position || 'Direção Geral'})!`
    );
  };

  // Question management actions
  const handleAddQuestion = async (newQuestion: Question) => {
    const updated = [...questions, newQuestion];
    setQuestions(updated);
    saveStoredQuestions(updated);
    await saveQuestionDoc(newQuestion);
    showToast('Pergunta adicionada e sincronizada para todas as fichas!');
  };

  const handleUpdateQuestion = async (question: Question) => {
    const updated = questions.map((q) => (q.id === question.id ? question : q));
    setQuestions(updated);
    saveStoredQuestions(updated);
    await saveQuestionDoc(question);
    showToast('Pergunta atualizada com sucesso.');
  };

  const handleDeleteQuestion = async (questionId: string) => {
    const updated = questions.filter((q) => q.id !== questionId);
    setQuestions(updated);
    saveStoredQuestions(updated);
    await deleteQuestionDoc(questionId);
    showToast('Pergunta removida do questionário oficial.');
  };

  const handleAddSection = async (title: string) => {
    const newSection: QuestionSection = {
      id: `sec-${Date.now()}`,
      title,
      order: sections.length + 1,
    };
    const updated = [...sections, newSection];
    setSections(updated);
    saveStoredSections(updated);
    await saveSectionDoc(newSection);
    showToast(`Seção "${title}" criada com sucesso!`);
  };

  const handleDeleteSection = async (sectionId: string) => {
    const sectionToRemove = sections.find((s) => s.id === sectionId);
    const updatedSections = sections.filter((s) => s.id !== sectionId);
    setSections(updatedSections);
    saveStoredSections(updatedSections);

    // Also delete any questions belonging to this section
    const questionsToRemove = questions.filter((q) => q.sectionId === sectionId);
    const updatedQuestions = questions.filter((q) => q.sectionId !== sectionId);
    if (questionsToRemove.length > 0) {
      setQuestions(updatedQuestions);
      saveStoredQuestions(updatedQuestions);
    }

    try {
      await deleteSectionDoc(sectionId);
      for (const q of questionsToRemove) {
        await deleteQuestionDoc(q.id);
      }
      showToast(
        `Seção "${sectionToRemove?.title || ''}" excluída com sucesso${
          questionsToRemove.length > 0
            ? ` (com ${questionsToRemove.length} ${questionsToRemove.length === 1 ? 'pergunta' : 'perguntas'})`
            : ''
        }.`
      );
    } catch (err) {
      console.error('Error deleting section:', err);
      showToast('Seção removida.');
    }
  };

  // Class Management actions
  const handleAddClass = async (newCls: SchoolClass) => {
    setClasses((prev) => {
      const updated = [...prev, newCls];
      saveStoredClasses(updated);
      return updated;
    });
    try {
      await saveClassDoc(newCls);
      showToast(`Turma ${newCls.name} cadastrada e salva na nuvem!`);
    } catch (err) {
      console.error('Error saving class to Firestore:', err);
      showToast('Erro ao salvar turma na nuvem. Verifique a conexão.');
    }
  };

  const handleUpdateClass = async (cls: SchoolClass) => {
    setClasses((prev) => {
      const updated = prev.map((c) => (c.id === cls.id ? cls : c));
      saveStoredClasses(updated);
      return updated;
    });
    try {
      await saveClassDoc(cls);
      showToast('Turma atualizada com sucesso.');
    } catch (err) {
      console.error('Error updating class in Firestore:', err);
      showToast('Erro ao atualizar turma na nuvem. Verifique a conexão.');
    }
  };

  const handleDeleteClass = async (classId: string) => {
    setClasses((prev) => {
      const updated = prev.filter((c) => c.id !== classId);
      saveStoredClasses(updated);
      return updated;
    });
    try {
      await deleteClassDoc(classId);
      showToast('Turma removida com sucesso.');
    } catch (err) {
      console.error('Error deleting class in Firestore:', err);
      showToast('Erro ao remover turma na nuvem. Verifique a conexão.');
    }
  };

  // Subject Management actions
  const handleAddSubject = async (newSubject: SchoolSubject) => {
    setSubjects((prev) => {
      const updated = [...prev, newSubject].sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-BR')
      );
      saveStoredSubjects(updated);
      return updated;
    });
    try {
      await saveSubjectDoc(newSubject);
      showToast(`Matéria "${newSubject.name}" cadastrada e salva na nuvem!`);
    } catch (err) {
      console.error('Error saving subject to Firestore:', err);
      showToast('Erro ao salvar matéria na nuvem. Verifique a conexão.');
    }
  };

  const handleUpdateSubject = async (updatedSubject: SchoolSubject) => {
    setSubjects((prev) => {
      const updated = prev
        .map((s) => (s.id === updatedSubject.id ? updatedSubject : s))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      saveStoredSubjects(updated);
      return updated;
    });
    try {
      await saveSubjectDoc(updatedSubject);
      showToast('Matéria atualizada com sucesso.');
    } catch (err) {
      console.error('Error updating subject in Firestore:', err);
      showToast('Erro ao atualizar matéria na nuvem. Verifique a conexão.');
    }
  };

  const handleDeleteSubject = async (subjectId: string) => {
    setSubjects((prev) => {
      const updated = prev.filter((s) => s.id !== subjectId);
      saveStoredSubjects(updated);
      return updated;
    });
    try {
      await deleteSubjectDoc(subjectId);
      showToast('Matéria excluída com sucesso.');
    } catch (err) {
      console.error('Error deleting subject in Firestore:', err);
      showToast('Erro ao excluir matéria na nuvem. Verifique a conexão.');
    }
  };

  // Student Management actions
  const handleAddStudent = async (newStudent: Student) => {
    setStudents((prev) => {
      const updated = [newStudent, ...prev];
      saveStoredStudents(updated);
      return updated;
    });
    await saveStudentDoc(newStudent);
    showToast(`Aluno ${newStudent.name} registrado e salvo na nuvem!`);
  };

  const handleAddMultipleStudents = async (newStudents: Student[]) => {
    setStudents((prev) => {
      const updated = [...newStudents, ...prev];
      saveStoredStudents(updated);
      return updated;
    });
    await batchSaveStudents(newStudents);
    showToast(`${newStudents.length} alunos importados e sincronizados em nuvem!`);
  };

  const handleUpdateStudent = async (std: Student) => {
    setStudents((prev) => {
      const updated = prev.map((s) => (s.id === std.id ? std : s));
      saveStoredStudents(updated);
      return updated;
    });
    await saveStudentDoc(std);
    showToast('Dados do estudante atualizados na nuvem.');
  };

  const handleDeleteStudent = async (studentId: string) => {
    setStudents((prev) => {
      const updated = prev.filter((s) => s.id !== studentId);
      saveStoredStudents(updated);
      return updated;
    });
    try {
      await deleteStudentDoc(studentId);
      showToast('Estudante removido com sucesso.');
    } catch (err) {
      console.error('Error deleting student in Firestore:', err);
      showToast('Erro ao remover estudante na nuvem. Verifique a conexão.');
    }
  };

  // Release and dispatch management actions (Disponibilizar Fichas)
  const handleReleaseReports = async (newReports: PreCouncilReport[]) => {
    const updated = [...newReports, ...reports];
    setReports(updated);
    saveStoredReports(updated);

    // Save to Firestore in real time - instantly shows up on teachers' browsers!
    for (const r of newReports) {
      await saveReportDoc(r);
    }

    showToast(
      `${newReports.length} ${
        newReports.length === 1 ? 'ficha disponibilizada' : 'fichas disponibilizadas'
      } e sincronizadas instantaneamente para os professores!`
    );
  };

  const handleCancelRelease = async (reportId: string) => {
    const updated = reports.filter((r) => r.id !== reportId);
    setReports(updated);
    saveStoredReports(updated);
    await deleteReportDoc(reportId);
    showToast('Liberação da ficha cancelada com sucesso.');
  };

  // If user is not authenticated, show login screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col font-sans relative">
        <ChristmasAtmosphere theme={theme} isDarkBackdrop={true} />
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 bg-stone-900 text-stone-50 border border-stone-700 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs max-w-md">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
        <LoginScreen
          users={users}
          onLoginSuccess={handleLoginSuccess}
          schoolLogoUrl={schoolLogoUrl}
          onOpenContact={() => setIsContactModalOpen(true)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />
        <ContactModal
          isOpen={isContactModalOpen}
          onClose={() => setIsContactModalOpen(false)}
          currentUser={null}
          currentLogoUrl={schoolLogoUrl}
          onUpdateLogoUrl={handleUpdateSchoolLogo}
        />
      </div>
    );
  }

  const isDiretora = currentUser.role === 'diretora';
  const onlyTeachers = users.filter((u) => u.role === 'professor');
  const onlyAdminUsers = users.filter((u) => u.role === 'diretora');

  const appBackground =
    theme === 'natal'
      ? 'bg-gradient-to-b from-red-50/45 via-stone-100 to-emerald-50/45'
      : theme === 'natal-noite'
      ? 'bg-[#071122]'
      : 'bg-stone-100';

  return (
    <div
      className={`min-h-screen ${appBackground} flex flex-col font-sans relative transition-colors print:block print:min-h-0 print:bg-white`}
    >
      {/* Festive Christmas Overlay (Lights, Falling Snow, Santa's Sleigh) */}
      <ChristmasAtmosphere theme={theme} isDarkBackdrop={false} />

      {/* Toast notification banner */}
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-stone-900 text-stone-50 border border-stone-700 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs max-w-md animate-fade-in print:hidden">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Header */}
      <Header
        currentUser={currentUser}
        activeTab={activeTab}
        schoolLogoUrl={schoolLogoUrl}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'new-form') {
            setEditingReport(null);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
      />

      {/* Main Content Body */}
      <main
        className={`flex-1 pb-16 relative z-10 print:pb-0 ${
          viewingReport ? 'print:hidden' : ''
        }`}
      >
        <div
          className={
            theme === 'natal-noite'
              ? 'max-w-7xl mx-auto px-2 sm:px-6 my-4'
              : ''
          }
        >
          <div
            className={
              theme === 'natal-noite'
                ? 'bg-stone-50/95 rounded-2xl shadow-2xl border border-sky-400/20 print:bg-white print:shadow-none print:border-0'
                : ''
            }
          >
        {isDiretora ? (
          /* DIREÇÃO / COORDENAÇÃO VIEWS */
          <>
            {activeTab === 'archive' && (
              <DirectorDashboard
                reports={reports}
                teachers={onlyTeachers}
                currentUser={currentUser}
                onOpenReport={(rep) => {
                  setAutoPrintModal(false);
                  setViewingReport(rep);
                }}
                onPrintReport={(rep) => {
                  setAutoPrintModal(true);
                  setViewingReport(rep);
                }}
                onDeleteReport={handleDeleteReport}
                onDeleteMultipleReports={handleDeleteMultipleReports}
                onQuickSign={handleQuickSign}
                onUpdateTeacher={handleUpdateTeacher}
              />
            )}

            {activeTab === 'performance' && (
              <ClassPerformance
                classes={classes}
                students={students}
                reports={reports}
                teachers={onlyTeachers}
                currentUser={currentUser}
              />
            )}

            {activeTab === 'panorama' && (
              <ClassPanorama
                classes={classes}
                students={students}
                reports={reports}
                teachers={onlyTeachers}
                questions={questions}
                sections={sections}
                currentUser={currentUser}
              />
            )}

            {activeTab === 'students' && (
              <StudentManagement
                classes={classes}
                students={students}
                initialFilterClass={studentInitialFilter}
                onAddStudent={handleAddStudent}
                onAddMultipleStudents={handleAddMultipleStudents}
                onUpdateStudent={handleUpdateStudent}
                onDeleteStudent={handleDeleteStudent}
              />
            )}

            {activeTab === 'classes' && (
              <ClassManagement
                classes={classes}
                students={students}
                teachers={onlyTeachers}
                onAddClass={handleAddClass}
                onUpdateClass={handleUpdateClass}
                onDeleteClass={handleDeleteClass}
                onViewStudents={(className) => {
                  setStudentInitialFilter(className);
                  setActiveTab('students');
                }}
              />
            )}

            {activeTab === 'subjects' && (
              <SubjectManagement
                subjects={subjects}
                teachers={onlyTeachers}
                onAddSubject={handleAddSubject}
                onUpdateSubject={handleUpdateSubject}
                onDeleteSubject={handleDeleteSubject}
              />
            )}

            {activeTab === 'release' && (
              <ReleaseReportManagement
                teachers={onlyTeachers}
                reports={reports}
                classes={classes}
                subjects={subjects}
                currentUser={currentUser}
                onReleaseReports={handleReleaseReports}
                onCancelRelease={handleCancelRelease}
                onOpenReport={(rep) => setViewingReport(rep)}
                onUpdateTeacher={handleUpdateTeacher}
              />
            )}

            {activeTab === 'teachers' && (
              <TeacherManagement
                teachers={onlyTeachers}
                allUsers={users}
                classes={classes}
                subjects={subjects}
                reports={reports}
                currentUserName={currentUser.name}
                onAddTeacher={handleAddTeacher}
                onAddMultipleTeachers={handleAddMultipleTeachers}
                onUpdateTeacher={handleUpdateTeacher}
                onDeleteTeacher={handleDeleteTeacher}
                onAddSubject={handleAddSubject}
                canPromoteToDirector={isGeneralDirector(currentUser)}
                onPromoteToDirector={handlePromoteUserToDirector}
              />
            )}

            {activeTab === 'admin-team' && (
              <AdminTeamManagement
                adminUsers={onlyAdminUsers}
                allUsers={users}
                currentUser={currentUser}
                onAddAdminUser={handleAddAdminUser}
                onUpdateAdminUser={handleUpdateAdminUser}
                onDeleteAdminUser={handleDeleteAdminUser}
                onPromoteUserToDirector={handlePromoteUserToDirector}
              />
            )}

            {activeTab === 'questions' && (
              <QuestionManagement
                questions={questions}
                sections={sections}
                onAddQuestion={handleAddQuestion}
                onUpdateQuestion={handleUpdateQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onAddSection={handleAddSection}
                onDeleteSection={handleDeleteSection}
              />
            )}
          </>
        ) : (
          /* PROFESSOR VIEWS */
          <>
            {activeTab === 'my-reports' && (
              <TeacherReportList
                currentUser={currentUser}
                reports={reports}
                classes={classes}
                subjects={subjects}
                copiedAnswers={copiedAnswers}
                onCopyAnswers={handleCopyReportAnswers}
                onPasteAndFillReport={(rep, copied) => {
                  setEditingReport(rep);
                  setAutoPasteSource(copied);
                  setActiveTab('new-form');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onEditReport={(rep) => {
                  setAutoPasteSource(null);
                  setEditingReport(rep);
                  setActiveTab('new-form');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onFillReport={(rep) => {
                  setAutoPasteSource(null);
                  setEditingReport(rep);
                  setActiveTab('new-form');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenReport={(rep) => {
                  setAutoPrintModal(false);
                  setViewingReport(rep);
                }}
                onPrintReport={(rep) => {
                  setAutoPrintModal(true);
                  setViewingReport(rep);
                }}
                onDeleteReport={handleDeleteReport}
                onStartNewReport={() => {
                  setAutoPasteSource(null);
                  setEditingReport(null);
                  setActiveTab('new-form');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenProfile={() => setIsProfileModalOpen(true)}
              />
            )}

            {activeTab === 'new-form' && (
              <div className="max-w-5xl mx-auto px-4 py-8">
                <ReportForm
                  currentUser={currentUser}
                  questions={questions}
                  sections={sections}
                  students={students}
                  classes={classes}
                  subjects={subjects}
                  allReports={reports}
                  copiedAnswers={copiedAnswers}
                  onCopyAnswers={handleCopyReportAnswers}
                  autoPasteSource={autoPasteSource}
                  onAutoPasteApplied={() => setAutoPasteSource(null)}
                  existingReport={editingReport}
                  editingReport={editingReport}
                  onSaveReport={handleSaveReport}
                  onCancel={() => {
                    setAutoPasteSource(null);
                    setEditingReport(null);
                    setActiveTab('my-reports');
                  }}
                />
              </div>
            )}

            {activeTab === 'panorama' && (
              <ClassPanorama
                classes={classes}
                students={students}
                reports={reports}
                teachers={onlyTeachers}
                questions={questions}
                sections={sections}
                currentUser={currentUser}
              />
            )}

            {activeTab === 'performance' && (
              <ClassPerformance
                classes={classes}
                students={students}
                reports={reports}
                teachers={onlyTeachers}
                currentUser={currentUser}
              />
            )}
          </>
        )}
          </div>
        </div>
      </main>

      {/* Institutional School Footer with Developer Credits */}
      <Footer
        onOpenContact={() => setIsContactModalOpen(true)}
        schoolLogoUrl={schoolLogoUrl}
        theme={theme}
      />

      {/* Developer Contact & Logo Configuration Modal */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        currentUser={currentUser}
        currentLogoUrl={schoolLogoUrl}
        onUpdateLogoUrl={handleUpdateSchoolLogo}
      />

      {/* Official Report Inspection & Print Modal */}
      {viewingReport && (
        <ReportViewModal
          report={viewingReport}
          questions={questions}
          sections={sections}
          currentUser={currentUser}
          schoolLogoUrl={schoolLogoUrl}
          autoPrint={autoPrintModal}
          onAutoPrintDone={() => setAutoPrintModal(false)}
          onClose={() => {
            setAutoPrintModal(false);
            setViewingReport(null);
          }}
          onSignReport={handleSignReportFromModal}
        />
      )}

      {/* Admin or Teacher Self-Edit Profile Modal */}
      {isDiretora ? (
        <AdminProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          currentUser={currentUser}
          allUsers={users}
          onSaveProfile={handleUpdateAdminProfile}
        />
      ) : (
        <TeacherProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          currentUser={currentUser}
          allUsers={users}
          onSaveProfile={handleUpdateTeacherProfile}
        />
      )}
      <OfflineIndicator />
    </div>
  );
}
