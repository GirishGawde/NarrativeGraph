-- Drop tables if they exist to recreate
DROP TABLE IF EXISTS trending_topics CASCADE;
DROP TABLE IF EXISTS coverage_matrix CASCADE;
DROP TABLE IF EXISTS leaderboard CASCADE;
DROP TABLE IF EXISTS articles CASCADE;
DROP TABLE IF EXISTS outlets CASCADE;

-- Outlets Table
CREATE TABLE outlets (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT UNIQUE NOT NULL,
    integrity_score FLOAT DEFAULT 0.0,
    bias_rating TEXT DEFAULT 'Neutral',
    omission_rate TEXT DEFAULT 'Low',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Articles Table
CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    outlet_id INTEGER REFERENCES outlets(id) ON DELETE CASCADE,
    url TEXT UNIQUE NOT NULL,
    title TEXT,
    authors TEXT[],
    publish_date TEXT,
    integrity_score FLOAT,
    bias_rating TEXT,
    analysis_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Disable RLS for public access (or use service_role key)
ALTER TABLE outlets DISABLE ROW LEVEL SECURITY;
ALTER TABLE articles DISABLE ROW LEVEL SECURITY;

-- Trending Topics Table
CREATE TABLE trending_topics (
    id SERIAL PRIMARY KEY,
    topic TEXT NOT NULL,
    asymmetry_level TEXT NOT NULL,
    lead_outlet TEXT NOT NULL
);

INSERT INTO trending_topics (topic, asymmetry_level, lead_outlet) VALUES
('Elections 2026', 'High', 'Daily Bulletin'),
('Economic Reform Bill', 'Moderate', 'TruthLine');

-- Coverage Matrix Table
CREATE TABLE coverage_matrix (
    id SERIAL PRIMARY KEY,
    outlet_name TEXT NOT NULL,
    climate_change INTEGER NOT NULL,
    economy INTEGER NOT NULL,
    healthcare INTEGER NOT NULL,
    immigration INTEGER NOT NULL,
    tech_policy INTEGER NOT NULL
);

INSERT INTO coverage_matrix (outlet_name, climate_change, economy, healthcare, immigration, tech_policy) VALUES
('Global News', 80, 45, 60, 30, 90),
('The Daily Chronicle', 20, 95, 40, 85, 20),
('Centrist Times', 50, 50, 55, 50, 45),
('Tech Insider', 10, 30, 5, 10, 100);

-- Analyzed Articles Table
CREATE TABLE analyzed_articles (
    id SERIAL PRIMARY KEY,
    url TEXT NOT NULL,
    title TEXT,
    authors TEXT[],
    publish_date TEXT,
    overall_sentiment FLOAT,
    analysis_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Community Notes Table
CREATE TABLE IF NOT EXISTS community_notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    article_url TEXT NOT NULL,
    note_text TEXT NOT NULL,
    upvotes INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS for public access
ALTER TABLE community_notes DISABLE ROW LEVEL SECURITY;
