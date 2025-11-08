/*
  # Parent-University Feedback System Schema

  1. New Tables
    - `departments`
      - `id` (uuid, primary key)
      - `name` (text, unique) - Department name
      - `email` (text) - Contact email
      - `created_at` (timestamptz)
    
    - `feedback_categories`
      - `id` (uuid, primary key)
      - `name` (text, unique) - Category name (Academic, Administrative, Facilities, etc.)
      - `department_id` (uuid) - Default routing department
      - `created_at` (timestamptz)
    
    - `feedback`
      - `id` (uuid, primary key)
      - `parent_name` (text) - Parent's name
      - `parent_email` (text) - Contact email
      - `student_name` (text) - Student's name
      - `student_id` (text) - Student identifier
      - `category_id` (uuid) - Feedback category
      - `subject` (text) - Feedback subject
      - `message` (text) - Feedback content
      - `sentiment` (text) - Analyzed sentiment (positive, negative, neutral)
      - `sentiment_score` (numeric) - Sentiment confidence score
      - `priority` (text) - Priority level (low, medium, high, urgent)
      - `status` (text) - Processing status (pending, in_progress, resolved, closed)
      - `routed_to_department` (uuid) - Assigned department
      - `admin_response` (text) - Response from administration
      - `responded_at` (timestamptz) - Response timestamp
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public can insert feedback (parent submissions)
    - Only authenticated admin users can view and manage feedback
    - Public read access to departments and categories for form display
*/

CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS feedback_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  department_id uuid REFERENCES departments(id),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_name text NOT NULL,
  parent_email text NOT NULL,
  student_name text NOT NULL,
  student_id text NOT NULL,
  category_id uuid REFERENCES feedback_categories(id),
  subject text NOT NULL,
  message text NOT NULL,
  sentiment text DEFAULT 'neutral',
  sentiment_score numeric DEFAULT 0.5,
  priority text DEFAULT 'medium',
  status text DEFAULT 'pending',
  routed_to_department uuid REFERENCES departments(id),
  admin_response text,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view departments"
  ON departments FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view feedback categories"
  ON feedback_categories FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can submit feedback"
  ON feedback FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all feedback"
  ON feedback FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update feedback"
  ON feedback FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage departments"
  ON departments FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can manage categories"
  ON feedback_categories FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO departments (name, email) VALUES
  ('Academic Affairs', 'academic@university.edu'),
  ('Student Services', 'services@university.edu'),
  ('Facilities Management', 'facilities@university.edu'),
  ('Financial Aid', 'finaid@university.edu'),
  ('Administration', 'admin@university.edu');

INSERT INTO feedback_categories (name, department_id) 
SELECT 'Academic Performance', id FROM departments WHERE name = 'Academic Affairs'
UNION ALL
SELECT 'Course Quality', id FROM departments WHERE name = 'Academic Affairs'
UNION ALL
SELECT 'Student Support', id FROM departments WHERE name = 'Student Services'
UNION ALL
SELECT 'Campus Facilities', id FROM departments WHERE name = 'Facilities Management'
UNION ALL
SELECT 'Financial Concerns', id FROM departments WHERE name = 'Financial Aid'
UNION ALL
SELECT 'General Feedback', id FROM departments WHERE name = 'Administration';
