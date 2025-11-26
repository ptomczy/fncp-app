-- FNCP Database Schema

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create spendings table
CREATE TABLE IF NOT EXISTS spendings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    heading VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create predefined_headings table
CREATE TABLE IF NOT EXISTS predefined_headings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    heading VARCHAR(255) NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, heading)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_spendings_user_id ON spendings(user_id);
CREATE INDEX IF NOT EXISTS idx_spendings_date ON spendings(date);
CREATE INDEX IF NOT EXISTS idx_spendings_user_date ON spendings(user_id, date);
CREATE INDEX IF NOT EXISTS idx_predefined_headings_user_id ON predefined_headings(user_id);

-- Insert default predefined headings for testing (will need to be associated with a user after user creation)
-- These are the initial values from the requirements:
-- zakupy, benzyna, Agnieszka, czynsz, księgowa, prąd, komórka, parking

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to auto-update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_spendings_updated_at BEFORE UPDATE ON spendings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
