import { useState } from 'react';
import { Folder, Star, Home, BarChart2, ChevronRight, Plus, X, Check, Settings } from 'lucide-react';
import { getIcon } from '../lib/icons';
import type { Category, FilterState } from '../lib/types';

interface SidebarProps {
  categories: Category[];
  filters: FilterState;
  onCategorySelect: (categoryId: string | null) => void;
  onFavoritesToggle: () => void;
  onNewTemplate: () => void;
  onShowAnalytics: () => void;
  showAnalytics: boolean;
  loading?: boolean;
}

export function Sidebar({
  categories,
  filters,
  onCategorySelect,
  onFavoritesToggle,
  onNewTemplate,
  onShowAnalytics,
  showAnalytics,
  loading,
}: SidebarProps) {
  const [showCategories, setShowCategories] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      setShowAddModal(false);
      setNewCategoryName('');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4">
        <button
          onClick={onNewTemplate}
          className="w-full btn-primary py-2.5 px-4 text-sm font-medium shadow-sm hover:shadow-md transition-shadow"
        >
          <Plus className="w-4 h-4" />
          New Template
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        <button
          onClick={() => {
            onCategorySelect(null);
            onShowAnalytics();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            showAnalytics && !filters.favorites && !filters.categoryId
              ? 'bg-neutral-100 text-neutral-900'
              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          Dashboard
        </button>

        <button
          onClick={() => {
            onShowAnalytics();
            onFavoritesToggle();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            filters.favorites
              ? 'bg-amber-50 text-amber-700'
              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
          }`}
        >
          <Star className="w-4 h-4" />
          Favorites
        </button>

        <button
          onClick={() => {
            onCategorySelect(null);
            if (showAnalytics) onShowAnalytics();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            !filters.favorites && !filters.categoryId && !showAnalytics
              ? 'bg-neutral-100 text-neutral-900'
              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
          }`}
        >
          <Home className="w-4 h-4" />
          All Templates
        </button>

        <div className="pt-4">
          <button
            onClick={() => setShowCategories(!showCategories)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-neutral-400 uppercase tracking-wider hover:text-neutral-600 transition-colors"
          >
            <ChevronRight
              className={`w-3.5 h-3.5 transition-transform ${showCategories ? 'rotate-90' : ''}`}
            />
            Categories
          </button>

          {showCategories && (
            <div className="mt-1 space-y-0.5">
              {loading ? (
                <div className="px-3 py-2 text-sm text-neutral-400">Loading...</div>
              ) : (
                categories.map(category => {
                  const IconComponent = getIcon(category.icon);
                  const isActive = filters.categoryId === category.id;

                  return (
                    <button
                      key={category.id}
                      onClick={() => {
                        onCategorySelect(category.id);
                        if (showAnalytics) onShowAnalytics();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                        isActive
                          ? 'bg-neutral-100 text-neutral-900 font-medium'
                          : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                      }`}
                    >
                      <div
                        className="w-6 h-6 rounded-md flex items-center justify-center"
                        style={{ backgroundColor: `${category.color}15` }}
                      >
                        <IconComponent
                          className="w-3.5 h-3.5"
                          style={{ color: category.color }}
                        />
                      </div>
                      {category.name}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-neutral-100">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700 transition-all">
          <Settings className="w-4 h-4" />
          Settings
        </button>
      </div>
    </div>
  );
}
