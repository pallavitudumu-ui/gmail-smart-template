/*
# Gmail Smart Templates Hub - Initial Schema

1. New Tables
- `categories` - Template categories (Job Applications, Follow-ups, Support, etc.)
  - `id` (uuid, primary key)
  - `name` (text, not null)
  - `icon` (text, icon name from lucide-react)
  - `color` (text, hex color)
  - `sort_order` (int, for ordering)
  - `created_at` (timestamp)

- `templates` - Email templates
  - `id` (uuid, primary key)
  - `title` (text, not null)
  - `subject` (text, email subject line)
  - `body` (text, email body content)
  - `variables` (jsonb, dynamic variable definitions like {{name}}, {{company}})
  - `category_id` (uuid, foreign key to categories)
  - `is_favorite` (boolean, default false)
  - `usage_count` (int, track how many times used)
  - `tags` (text array, for searchability)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

- `template_usage` - Analytics tracking
  - `id` (uuid, primary key)
  - `template_id` (uuid, foreign key)
  - `used_at` (timestamp)
  - `context` (text, how it was used)

2. Security
- Enable RLS on all tables.
- Single-tenant mode: allow anon + authenticated CRUD for all tables.
- This is a demo/public app with intentionally shared template data.
*/

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'folder',
  color text NOT NULL DEFAULT '#3B82F6',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Templates table
CREATE TABLE IF NOT EXISTS templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subject text,
  body text NOT NULL,
  variables jsonb DEFAULT '[]'::jsonb,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  is_favorite boolean NOT NULL DEFAULT false,
  usage_count int NOT NULL DEFAULT 0,
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Template usage analytics
CREATE TABLE IF NOT EXISTS template_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid REFERENCES templates(id) ON DELETE CASCADE,
  used_at timestamptz DEFAULT now(),
  context text
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_usage ENABLE ROW LEVEL SECURITY;

-- Categories policies (anon + authenticated for single-tenant)
DROP POLICY IF EXISTS "anon_select_categories" ON categories;
CREATE POLICY "anon_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_categories" ON categories;
CREATE POLICY "anon_insert_categories" ON categories FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_categories" ON categories;
CREATE POLICY "anon_update_categories" ON categories FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_categories" ON categories;
CREATE POLICY "anon_delete_categories" ON categories FOR DELETE
  TO anon, authenticated USING (true);

-- Templates policies
DROP POLICY IF EXISTS "anon_select_templates" ON templates;
CREATE POLICY "anon_select_templates" ON templates FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_templates" ON templates;
CREATE POLICY "anon_insert_templates" ON templates FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_templates" ON templates;
CREATE POLICY "anon_update_templates" ON templates FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_templates" ON templates;
CREATE POLICY "anon_delete_templates" ON templates FOR DELETE
  TO anon, authenticated USING (true);

-- Template usage policies
DROP POLICY IF EXISTS "anon_select_template_usage" ON template_usage;
CREATE POLICY "anon_select_template_usage" ON template_usage FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_template_usage" ON template_usage;
CREATE POLICY "anon_insert_template_usage" ON template_usage FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category_id);
CREATE INDEX IF NOT EXISTS idx_templates_favorite ON templates(is_favorite);
CREATE INDEX IF NOT EXISTS idx_template_usage_template ON template_usage(template_id);
CREATE INDEX IF NOT EXISTS idx_template_usage_date ON template_usage(used_at);

-- Insert default categories
INSERT INTO categories (name, icon, color, sort_order) VALUES
  ('Job Applications', 'briefcase', '#3B82F6', 1),
  ('Follow-ups', 'reply', '#10B981', 2),
  ('Support', 'headphones', '#F59E0B', 3),
  ('Networking', 'users', '#8B5CF6', 4),
  ('Sales', 'trending-up', '#EF4444', 5),
  ('Personal', 'heart', '#EC4899', 6),
  ('Scheduling', 'calendar', '#06B6D4', 7),
  ('Thank You', 'star', '#84CC16', 8)
ON CONFLICT DO NOTHING;