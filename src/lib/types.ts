export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: string;
}

export interface Template {
  id: string;
  title: string;
  subject: string | null;
  body: string;
  variables: TemplateVariable[];
  category_id: string | null;
  is_favorite: boolean;
  usage_count: number;
  tags: string[];
  created_at: string;
  updated_at: string;
  category?: Category;
}

export interface TemplateVariable {
  name: string;
  label: string;
  default?: string;
}

export interface TemplateUsage {
  id: string;
  template_id: string;
  used_at: string;
  context: string | null;
}

export type ViewMode = 'grid' | 'list';

export type SortOption = 'recent' | 'name' | 'usage' | 'created';

export interface FilterState {
  search: string;
  categoryId: string | null;
  favorites: boolean;
  sortBy: SortOption;
  viewMode: ViewMode;
}

export interface TemplateFormData {
  title: string;
  subject: string;
  body: string;
  variables: TemplateVariable[];
  category_id: string | null;
  tags: string[];
}
