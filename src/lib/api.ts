import { supabase } from './supabase';
import type { Category, Template, TemplateFormData, TemplateVariable } from './types';

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getTemplates(options?: {
  categoryId?: string | null;
  favorites?: boolean;
  search?: string;
  sortBy?: 'recent' | 'name' | 'usage' | 'created';
}): Promise<Template[]> {
  let query = supabase
    .from('templates')
    .select('*, category:categories(*)');

  if (options?.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }

  if (options?.favorites) {
    query = query.eq('is_favorite', true);
  }

  if (options?.search) {
    query = query.or(`title.ilike.%${options.search}%,subject.ilike.%${options.search}%,body.ilike.%${options.search}%`);
  }

  const sortField = {
    recent: 'updated_at',
    name: 'title',
    usage: 'usage_count',
    created: 'created_at',
  }[options?.sortBy || 'recent'];

  query = query.order(sortField, { ascending: options?.sortBy === 'name' });

  const { data, error } = await query;

  if (error) throw error;
  return data || [];
}

export async function getTemplate(id: string): Promise<Template | null> {
  const { data, error } = await supabase
    .from('templates')
    .select('*, category:categories(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createTemplate(formData: TemplateFormData): Promise<Template> {
  const { data, error } = await supabase
    .from('templates')
    .insert({
      ...formData,
      is_favorite: false,
      usage_count: 0,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTemplate(id: string, formData: Partial<TemplateFormData>): Promise<Template> {
  const { data, error } = await supabase
    .from('templates')
    .update({
      ...formData,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTemplate(id: string): Promise<void> {
  const { error } = await supabase
    .from('templates')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function toggleFavorite(id: string, isFavorite: boolean): Promise<void> {
  const { error } = await supabase
    .from('templates')
    .update({ is_favorite: isFavorite, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

export async function recordTemplateUsage(id: string, context?: string): Promise<void> {
  const { error: usageError } = await supabase
    .from('template_usage')
    .insert({ template_id: id, context });

  if (usageError) throw usageError;

  const { error: countError } = await supabase.rpc('increment_usage_count', { template_id: id });

  if (countError) {
    const { data: template } = await supabase
      .from('templates')
      .select('usage_count')
      .eq('id', id)
      .single();

    if (template) {
      await supabase
        .from('templates')
        .update({ usage_count: template.usage_count + 1 })
        .eq('id', id);
    }
  }
}

export async function getUsageStats(): Promise<{
  totalUsage: number;
  recentUsage: { date: string; count: number }[];
  topTemplates: { template_id: string; count: number }[];
}> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: recentData, error: recentError } = await supabase
    .from('template_usage')
    .select('used_at')
    .gte('used_at', thirtyDaysAgo.toISOString());

  if (recentError) throw recentError;

  const recentUsage = recentData?.reduce((acc: { date: string; count: number }[], item) => {
    const date = new Date(item.used_at).toISOString().split('T')[0];
    const existing = acc.find(d => d.date === date);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ date, count: 1 });
    }
    return acc;
  }, []).sort((a, b) => a.date.localeCompare(b.date)) || [];

  const { data: topData, error: topError } = await supabase
    .from('template_usage')
    .select('template_id')
    .gte('used_at', thirtyDaysAgo.toISOString());

  if (topError) throw topError;

  const topTemplates = Object.entries(
    topData?.reduce((acc: Record<string, number>, item) => {
      acc[item.template_id] = (acc[item.template_id] || 0) + 1;
      return acc;
    }, {}) || {}
  )
    .map(([template_id, count]) => ({ template_id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalUsage: recentData?.length || 0,
    recentUsage,
    topTemplates,
  };
}

export function parseVariables(body: string): TemplateVariable[] {
  const regex = /\{\{(\w+)\}\}/g;
  const matches = new Set<string>();
  let match;

  while ((match = regex.exec(body)) !== null) {
    matches.add(match[1]);
  }

  return Array.from(matches).map(name => ({
    name,
    label: name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, ' '),
  }));
}

export function replaceVariables(body: string, values: Record<string, string>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (match, name) => {
    return values[name] || match;
  });
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
