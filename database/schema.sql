CREATE DATABASE IF NOT EXISTS student_portal;
USE student_portal;

CREATE TABLE IF NOT EXISTS study_resources (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  resource_type VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  url VARCHAR(2048) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO study_resources (title, subject, resource_type, description, url)
SELECT 'Getting started with algebra', 'Mathematics', 'Notes', 'A concise guide to equations, variables, and common algebra rules.', ''
WHERE NOT EXISTS (SELECT 1 FROM study_resources WHERE title = 'Getting started with algebra');

INSERT INTO study_resources (title, subject, resource_type, description, url)
SELECT 'Cell biology overview', 'Biology', 'Study guide', 'Review cell structures, organelles, and their key functions.', ''
WHERE NOT EXISTS (SELECT 1 FROM study_resources WHERE title = 'Cell biology overview');

INSERT INTO study_resources (title, subject, resource_type, description, url)
SELECT 'World history timeline', 'History', 'Reference', 'A quick timeline for organizing major events and historical periods.', ''
WHERE NOT EXISTS (SELECT 1 FROM study_resources WHERE title = 'World history timeline');
