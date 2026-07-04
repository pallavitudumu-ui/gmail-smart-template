import { useState, useEffect } from 'react';
import { X, Copy, Mail, Check, AlertCircle } from 'lucide-react';
import type { Template, TemplateVariable } from '../lib/types';
import { replaceVariables, copyToClipboard } from '../lib/api';

interface UseTemplateModalProps {
  template: Template;
  onUse: () => Promise<void>;
  onClose: () => void;
}

export function UseTemplateModal({ template, onUse, onClose }: UseTemplateModalProps) {
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [previewBody, setPreviewBody] = useState(template.body);
  const [previewSubject, setPreviewSubject] = useState(template.subject || '');
  const [copied, setCopied] = useState<'subject' | 'body' | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  useEffect(() => {
    setPreviewBody(replaceVariables(template.body, variableValues));
    if (template.subject) {
      setPreviewSubject(replaceVariables(template.subject, variableValues));
    }
  }, [variableValues, template.body, template.subject]);

  const handleVariableChange = (name: string, value: string) => {
    setVariableValues(prev => ({ ...prev, [name]: value }));
  };

  const handleCopy = async (type: 'subject' | 'body') => {
    const text = type === 'subject' ? previewSubject : previewBody;
    await copyToClipboard(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleUseTemplate = async () => {
    setLoading(true);
    try {
      await onUse();
      onClose();
    } catch (err) {
      console.error('Failed to record usage:', err);
    } finally {
      setLoading(false);
    }
  };

  const variables = template.variables || [];
  const detectedVariables = variables.filter(v => template.body.includes(`{{${v.name}}}`));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">{template.title}</h2>
            {template.category && (
              <p className="text-sm text-neutral-500">{template.category.name}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-160px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {detectedVariables.length > 0 && (
              <div className="lg:col-span-2 mb-4">
                <h3 className="text-sm font-medium text-neutral-700 mb-3">Fill Variables</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {detectedVariables.map(variable => (
                    <div key={variable.name}>
                      <label
                        htmlFor={variable.name}
                        className="block text-sm font-medium text-neutral-700 mb-1"
                      >
                        {variable.label}
                      </label>
                      <input
                        id={variable.name}
                        type="text"
                        value={variableValues[variable.name] || ''}
                        onChange={e => handleVariableChange(variable.name, e.target.value)}
                        className="input"
                        placeholder={`Enter ${variable.label.toLowerCase()}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-neutral-700 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Subject
                </h3>
                {template.subject && (
                  <button
                    onClick={() => handleCopy('subject')}
                    className="btn-ghost text-xs py-1 px-2"
                  >
                    {copied === 'subject' ? (
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copied === 'subject' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>
              <div className="card p-4 bg-neutral-50 min-h-[60px]">
                <p className="text-sm text-neutral-900">{previewSubject || "(No subject)"}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-neutral-700">Body</h3>
                <button
                  onClick={() => handleCopy('body')}
                  className="btn-ghost text-xs py-1 px-2"
                >
                  {copied === 'body' ? (
                    <Check className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied === 'body' ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="card p-4 bg-neutral-50 min-h-[200px]">
                <p className="text-sm text-neutral-900 whitespace-pre-wrap">{previewBody}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-200 bg-neutral-50">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-4"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleUseTemplate}
            disabled={loading}
            className="btn-primary px-5"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4" />
                Mark as Used
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
