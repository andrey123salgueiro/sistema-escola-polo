import React, { useState } from 'react';
import { PreCouncilReport, User } from '../types';
import {
  buildWhatsAppReminderUrl,
  formatPhoneInput,
  getWhatsAppDigits,
} from '../utils/teacherUtils';
import {
  MessageCircle,
  Phone,
  X,
  Save,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';

interface WhatsAppReminderButtonProps {
  teacher?: User;
  teacherName: string;
  report?: PreCouncilReport;
  pendingReports?: PreCouncilReport[];
  senderName?: string;
  onSaveTeacherPhone?: (updatedTeacher: User) => Promise<void> | void;
  compact?: boolean;
  label?: string;
}

export const WhatsAppReminderButton: React.FC<WhatsAppReminderButtonProps> = ({
  teacher,
  teacherName,
  report,
  pendingReports,
  senderName,
  onSaveTeacherPhone,
  compact = false,
  label,
}) => {
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState(teacher?.phone || '');
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const waUrl = buildWhatsAppReminderUrl({
    phone: teacher?.phone,
    teacherName: teacher?.name || teacherName,
    report,
    pendingReports,
    senderName,
  });

  const handleOpenModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhoneInput(teacher?.phone ? formatPhoneInput(teacher.phone) : '');
    setSavedUrl(null);
    setError(null);
    setIsSaving(false);
    setShowPhoneModal(true);
  };

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!teacher || !onSaveTeacherPhone) {
      setError('Professor não encontrado no cadastro para salvar o telefone.');
      return;
    }

    const formatted = formatPhoneInput(phoneInput);
    const digits = getWhatsAppDigits(formatted);
    if (!digits) {
      setError('Informe um telefone/WhatsApp válido com DDD (ex: (44) 99999-9999).');
      return;
    }

    setIsSaving(true);
    try {
      await onSaveTeacherPhone({
        ...teacher,
        phone: formatted,
      });
      const nextUrl = buildWhatsAppReminderUrl({
        phone: formatted,
        teacherName: teacher.name || teacherName,
        report,
        pendingReports,
        senderName,
      });
      setSavedUrl(nextUrl);
    } catch (err) {
      console.error('Erro ao salvar telefone do professor:', err);
      setError('Não foi possível salvar o telefone agora. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  if (waUrl) {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`inline-flex items-center gap-1.5 font-semibold rounded-lg transition-colors cursor-pointer ${
          compact
            ? 'px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-2xs'
            : 'px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-xs'
        }`}
        title={`Enviar aviso no WhatsApp para ${teacher?.name || teacherName} (${teacher?.phone})`}
      >
        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{label || 'Avisar no WhatsApp'}</span>
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpenModal}
        className={`inline-flex items-center gap-1.5 font-semibold rounded-lg border transition-colors cursor-pointer ${
          compact
            ? 'px-2.5 py-1.5 bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 border-stone-300 hover:border-emerald-300 text-xs'
            : 'px-3 py-1.5 bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 border-stone-300 hover:border-emerald-300 text-xs'
        }`}
        title="Professor sem WhatsApp cadastrado — clique para informar o número e enviar o aviso"
      >
        <MessageCircle className="w-3.5 h-3.5 shrink-0 text-emerald-700" />
        <span>{label || 'WhatsApp'}</span>
      </button>

      {showPhoneModal && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 text-left"
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) setShowPhoneModal(false);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-stone-200 max-w-md w-full overflow-hidden"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-emerald-800 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-emerald-100" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Aviso via WhatsApp</h3>
                  <p className="text-[11px] text-emerald-100 truncate max-w-[260px]">
                    {teacher?.name || teacherName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPhoneModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {savedUrl ? (
              <div className="p-5 space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3.5 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">WhatsApp salvo no cadastro!</p>
                    <p className="text-emerald-800 mt-0.5">
                      O número <strong>{formatPhoneInput(phoneInput)}</strong> foi salvo para{' '}
                      <strong>{teacher?.name || teacherName}</strong>. Clique abaixo para abrir a conversa com a mensagem pronta.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPhoneModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-300 rounded-xl cursor-pointer"
                  >
                    Fechar
                  </button>
                  <a
                    href={savedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowPhoneModal(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar Aviso no WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSavePhone} className="p-5 space-y-4">
                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 px-3 py-2.5 rounded-xl text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <p className="text-xs text-stone-600 leading-relaxed">
                  Este professor ainda não possui um número de WhatsApp cadastrado. Informe o número com DDD abaixo para salvar no cadastro e enviar o lembrete da ficha:
                </p>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Telefone / WhatsApp com DDD *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      autoFocus
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(formatPhoneInput(e.target.value))}
                      placeholder="(44) 99999-9999"
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setShowPhoneModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-300 rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || !teacher || !onSaveTeacherPhone}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-xl shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Número'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
