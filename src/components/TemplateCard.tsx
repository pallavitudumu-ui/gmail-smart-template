import { useState } from 'react';
import { Star, Edit3, Trash2, Copy, Hash, Mail, Clock } from 'lucide-react';
import { getIcon } from '../lib/icons';
import type { Template } from '../lib/types';
import { formatDistanceToNow } from '../lib/utils';

interface TemplateCardProps {
  template: Template;
  viewMode: 'grid' | 'list';
  onEdit: (template: Template) => void;
  onDelete: (template: Template) => void;
  onToggleFavorite: (id: string, isFavorite: boolean) => void;
  onUse: (template: Template) => void;
}

export function TemplateCard({
  template,
  viewMode,
  onEdit,
  onDelete,
  onToggleFavorite,
  onUse,
}: TemplateCardProps) {
  const [showActions, setShowActions] = useState(false);
  const IconComponent = template.category ? getIcon(template.category.icon) : Mail;

  if (viewMode === 'list') {
    return (
      <div
        className="card p-4 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer group"
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        onClick={() => onUse(template)}
      >
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: template.category ? `${template.category.color}15` : '#f5f5f5' }}
        >
          <IconComponent
            className="w-5 h-5"
            style={{ color: template.category?.color || '#737373' }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-neutral-900 flex items-center gap-2">
            {template.title}
            {template.is_favorite && <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />}
          </h3>
          {template.subject && (
            <p className="text-sm text-neutral-500 truncate">{template.subject}</p>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm text-neutral-400">
          {template.usage_count > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {template.usage_count} uses
            </span>
          )}
          <span>{formatDistanceToNow(new Date(template.updated_at))}</span>
        </div>

        {showActions && (
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => onToggleFavorite(template.id, !template.is_favorite)}
              className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-amber-500 transition-all"
            >
              <Star className={`w-4 h-4 ${template.is_favorite ? 'text-amber-500 fill-current' : ''}`} />
            </button>
            <button
              onClick={() => onEdit(template)}
              className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-all"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(template)}
              className="p-2 rounded-lg hover:bg-red-50 text-neutral-400 hover:text-red-500 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="card-hover p-5 flex flex-col group"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={() => onUse(template)}
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: template.category ? `${template.category.color}15` : '#f5f5f5' }}
        >
          <IconComponent
            className="w-5 h-5"
            style={{ color: template.category?.color || '#737373' }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
            {template.title}
            {template.is_favorite && <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />}
          </h3>
          {template.category && (
            <p className="text-sm text-neutral-500 mt-0.5">{template.category.name}</p>
          )}
        </div>

        {showActions && (
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => onToggleFavorite(template.id, !template.is_favorite)}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-amber-500 transition-all"
            >
              <Star className={`w-4 h-4 ${template.is_favorite ? 'text-amber-500 fill-current' : ''}`} />
            </button>
            <button
              onClick={() => onEdit(template)}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-all"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {template.subject && (
        <p className="text-sm text-neutral-500 mb-2 truncate">{template.subject}</p>
      )}

      <p className="text-sm text-neutral-600 line-clamp-3 flex-1 whitespace-pre-wrap">{template.body}</p>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-100">
        {template.tags.length > 0 ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            {template.tags.slice(0, 3).map(tag => (
              <span key={tag} className="badge bg-neutral-100 text-neutral-600">
                <Hash className="w-3 h-3" />
                {tag}
              </span>
            ))}
            {template.tags.length > 3 && (
              <span className="text-xs text-neutral-400">+{template.tags.length - 3}</span>
            )}
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2 text-xs text-neutral-400">
          {template.usage_count > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {template.usage_count}
            </span>
          )}
          <button
            onClick={e => {
              e.stopPropagation();
              onUse(template);
            }}
            className="btn-primary py-1 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Copy className="w-3 h-3" />
            Use
          </button>
        </div>
      </div>
    </div>
  );
}
