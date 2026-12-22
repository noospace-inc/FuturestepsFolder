-- Many-to-many allocation between colleges and additional course categories
CREATE TABLE IF NOT EXISTS college_courses (
  college_id TEXT NOT NULL,
  course_slug TEXT NOT NULL,
  PRIMARY KEY (college_id, course_slug)
);

CREATE INDEX IF NOT EXISTS idx_college_courses_slug ON college_courses(course_slug);
