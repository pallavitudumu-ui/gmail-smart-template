import { useState, useEffect, useCallback } from 'react';
import type { Category, Template, FilterState, TemplateFormData } from './types';
import * as api from './api';

const defaultFilters: FilterState = {
  search: '',
  categoryId: null,
  favorites: false,
  sortBy: 'recent',
  viewMode: 'grid',
};

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getCategories();
      setCategories(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, error, refetch: fetchCategories };
}

export function useTemplates(filters: Partial<FilterState> = {}) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getTemplates({
        categoryId: filters.categoryId,
        favorites: filters.favorites,
        search: filters.search,
        sortBy: filters.sortBy,
      });
      setTemplates(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [filters.categoryId, filters.favorites, filters.search, filters.sortBy]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return { templates, loading, error, refetch: fetchTemplates };
}

export function useFilters(initial: Partial<FilterState> = {}) {
  const [filters, setFilters] = useState<FilterState>({
    ...defaultFilters,
    ...initial,
  });

  const setSearch = (search: string) =>
    setFilters(prev => ({ ...prev, search }));

  const setCategory = (categoryId: string | null) =>
    setFilters(prev => ({ ...prev, categoryId }));

  const toggleFavorites = () =>
    setFilters(prev => ({ ...prev, favorites: !prev.favorites }));

  const setSortBy = (sortBy: FilterState['sortBy']) =>
    setFilters(prev => ({ ...prev, sortBy }));

  const toggleViewMode = () =>
    setFilters(prev => ({
      ...prev,
      viewMode: prev.viewMode === 'grid' ? 'list' : 'grid',
    }));

  const resetFilters = () => setFilters(defaultFilters);

  return {
    filters,
    setSearch,
    setCategory,
    toggleFavorites,
    setSortBy,
    toggleViewMode,
    resetFilters,
  };
}

export function useTemplateForm(template?: Template) {
  const [formData, setFormData] = useState<TemplateFormData>({
    title: template?.title || '',
    subject: template?.subject || '',
    body: template?.body || '',
    variables: template?.variables || [],
    category_id: template?.category_id || null,
    tags: template?.tags || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const setTitle = (title: string) =>
    setFormData(prev => ({ ...prev, title }));

  const setSubject = (subject: string) =>
    setFormData(prev => ({ ...prev, subject }));

  const setBody = (body: string) => {
    const variables = api.parseVariables(body);
    setFormData(prev => ({ ...prev, body, variables }));
  };

  const setCategory = (category_id: string | null) =>
    setFormData(prev => ({ ...prev, category_id }));

  const setTags = (tags: string[]) =>
    setFormData(prev => ({ ...prev, tags }));

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.body.trim()) {
      newErrors.body = 'Template content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const reset = () => {
    setFormData({
      title: '',
      subject: '',
      body: '',
      variables: [],
      category_id: null,
      tags: [],
    });
    setErrors({});
  };

  return {
    formData,
    errors,
    setTitle,
    setSubject,
    setBody,
    setCategory,
    setTags,
    validate,
    reset,
  };
}
