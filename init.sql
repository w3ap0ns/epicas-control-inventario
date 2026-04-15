CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE supervisors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE
);

CREATE TABLE sites (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NULL
);

CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    position VARCHAR(100)
);

CREATE TABLE tools (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    purchase_date DATE,
    supplier VARCHAR(255),
    invoice_number VARCHAR(100),
    warranty_expiration_date DATE
);

CREATE TABLE movements (
    id SERIAL PRIMARY KEY,
    tool_id INT REFERENCES tools(id),
    site_id INT REFERENCES sites(id),
    supervisor_id INT REFERENCES supervisors(id),
    employee_id INT REFERENCES employees(id),
    movement_type VARCHAR(10) CHECK (movement_type IN ('IN', 'OUT')),
    date_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    comments TEXT
);

-- Initial seed data
-- Password for 'apta' is set to 'apta' via crypt (bcrypt)
INSERT INTO supervisors (name, username, password_hash, is_default)
VALUES (
    'Apta',
    'apta',
    crypt('apta', gen_salt('bf', 10)),
    TRUE
);

-- Trigger to prevent 'apta' user deletion
CREATE OR REPLACE FUNCTION prevent_apta_deletion()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.username = 'apta' THEN
        RAISE EXCEPTION 'Cannot delete the default supervisor (Apta).';
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_apta_deletion
BEFORE DELETE ON supervisors
FOR EACH ROW EXECUTE FUNCTION prevent_apta_deletion();

-- Trigger to prevent site deletion if it has associated tools
CREATE OR REPLACE FUNCTION prevent_site_deletion_if_tools_exist()
RETURNS TRIGGER AS $$
DECLARE
    active_tools_count INT;
BEGIN
    SELECT COUNT(*) INTO active_tools_count
    FROM (
        SELECT DISTINCT ON (tool_id) tool_id, site_id, movement_type
        FROM movements
        ORDER BY tool_id, date_time DESC
    ) latest_movements
    WHERE site_id = OLD.id AND movement_type = 'IN';

    IF active_tools_count > 0 THEN
        RAISE EXCEPTION 'Cannot delete site because there are tools currently associated with it.';
    END IF;
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_site_deletion
BEFORE DELETE ON sites
FOR EACH ROW EXECUTE FUNCTION prevent_site_deletion_if_tools_exist();
