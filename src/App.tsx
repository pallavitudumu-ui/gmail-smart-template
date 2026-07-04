import { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { TemplateCard } from './components/TemplateCard';
import { TemplateModal } from './components/TemplateModal';
import { UseTemplateModal } from './components/UseTemplateModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { useCategories, useTemplates, useFilters } from './lib/hooks';
import * as api from './lib/api';
import type { Template, TemplateFormData } from './lib/types';
import { FileText, Loader2, AlertCircle } from 'lucide-react';

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
      <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mb-6">
        <FileText className="w-10 h-10 text-neutral-400" />
      </div>
      <h3 className="text-xl font-semibold text-neutral-900 mb-2">No templates yet</h3>
      <p className="text-neutral-500 max-w-md mb-6">
        Create your first email template to get started. Templates help you save time on repetitive emails and maintain consistency.
      </p>
      <button onClick={onCreate} className="btn-primary px-6 py-3">
        Create your first template
      </button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 text-neutral-400 animate-spin mx-auto mb-3" />
        <p className="text-neutral-500">Loading templates...</p>
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-neutral-900 mb-2">Failed to load templates</h3>
        <p className="text-neutral-500 max-w-md">{message}</p>
      </div>
    </div>
  );
}

function App() {
  const { categories, loading: categoriesLoading } = useCategories();
  const { filters, setSearch, setCategory, toggleFavorites, setSortBy, toggleViewMode } = useFilters();
  const { templates, loading, error, refetch } = useTemplates(filters);

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isUseModalOpen, setIsUseModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleNewTemplate = useCallback(() => {
    setSelectedTemplate(null);
    setIsTemplateModalOpen(true);
  }, []);

  const handleEditTemplate = useCallback((template: Template) => {
    setSelectedTemplate(template);
    setIsTemplateModalOpen(true);
  }, []);

  const handleDeleteTemplate = useCallback((template: Template) => {
    setSelectedTemplate(template);
    setIsDeleteModalOpen(true);
  }, []);

  const handleUseTemplate = useCallback((template: Template) => {
    setSelectedTemplate(template);
    setIsUseModalOpen(true);
  }, []);

  const handleConfirmDelete = async () => {
    if (!selectedTemplate) return;

    setDeleteLoading(true);
    try {
      await api.deleteTemplate(selectedTemplate.id);
      setIsDeleteModalOpen(false);
      setSelectedTemplate(null);
      refetch();
    } catch (err) {
      console.error('Failed to delete template:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    try {
      await api.toggleFavorite(id, isFavorite);
      refetch();
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const handleSaveTemplate = async (formData: TemplateFormData) => {
    if (selectedTemplate) {
      await api.updateTemplate(selectedTemplate.id, formData);
    } else {
      await api.createTemplate(formData);
    }
    refetch();
  };

  const handleRecordUsage = async () => {
    if (!selectedTemplate) return;
    await api.recordTemplateUsage(selectedTemplate.id);
    refetch();
  };

  const getTitle = () => {
    if (showAnalytics) return 'Dashboard';
    if (filters.favorites) return 'Favorites';
    if (filters.categoryId) {
      const category = categories.find(c => c.id === filters.categoryId);
      return category?.name || 'All Templates';
    }
    return 'All Templates';
  };

  const getSubtitle = () => {
    if (showAnalytics) return 'Overview of your template usage';
    return undefined;
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      {/* Sidebar */}
      <aside className="w-[280px] bg-white border-r border-neutral-200 flex flex-col fixed left-0 top-0 bottom-0 z-30">
        <div className="p-5 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neutral-900 to-neutral-700 flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-neutral-900">Smart Templates</h1>
              <p className="text-xs text-neutral-500">Gmail Hub</p>
            </div>
          </div>
        </div>
        <Sidebar
          categories={categories}
          filters={filters}
          onCategorySelect={setCategory}
          onFavoritesToggle={toggleFavorites}
          onNewTemplate={handleNewTemplate}
          onShowAnalytics={() => setShowAnalytics(!showAnalytics)}
          showAnalytics={showAnalytics}
          loading={categoriesLoading}
        />
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-[280px]">
        <div className="flex flex-col h-screen">
          <Header
            title={getTitle()}
            subtitle={getSubtitle()}
            search={filters.search}
            onSearchChange={setSearch}
            sortBy={filters.sortBy}
            onSortChange={setSortBy}
            viewMode={filters.viewMode}
            onViewModeChange={mode => {
              if (filters.viewMode !== mode) toggleViewMode();
            }}
            totalResults={showAnalytics ? undefined : templates.length}
          />

          <div className="flex-1 overflow-hidden">
            {showAnalytics ? (
              <div className="h-full overflow-y-auto scrollbar-thin">
                <AnalyticsDashboard templates={templates} />
              </div>
            ) : loading ? (
              <LoadingState />
            ) : error ? (
              <ErrorState message={error} />
            ) : templates.length === 0 ? (
              <EmptyState onCreate={handleNewTemplate} />
            ) : (
              <div className="h-full overflow-y-auto scrollbar-thin p-6">
                <div
                  className={
                    filters.viewMode === 'grid'
                      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                      : 'space-y-3'
                  }
                >
                  {templates.map(template => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      viewMode={filters.viewMode}
                      onEdit={handleEditTemplate}
                      onDelete={handleDeleteTemplate}
                      onToggleFavorite={handleToggleFavorite}
                      onUse={handleUseTemplate}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}
      {isTemplateModalOpen && (
        <TemplateModal
          template={selectedTemplate}
          categories={categories}
          onSave={handleSaveTemplate}
          onClose={() => {
            setIsTemplateModalOpen(false);
            setSelectedTemplate(null);
          }}
        />
      )}

      {isUseModalOpen && selectedTemplate && (
        <UseTemplateModal
          template={selectedTemplate}
          onUse={handleRecordUsage}
          onClose={() => {
            setIsUseModalOpen(false);
            setSelectedTemplate(null);
          }}
        />
      )}

      {isDeleteModalOpen && selectedTemplate && (
        <DeleteConfirmModal
          title="Delete Template"
          message={`Are you sure you want to delete "${selectedTemplate.title}"? This action cannot be undone.`}
          onConfirm={handleConfirmDelete}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedTemplate(null);
          }}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}

export default App;
