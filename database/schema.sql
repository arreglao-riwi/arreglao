-- ============================================================================
-- ARREGLAO - ESQUEMA RELACIONAL NORMALIZADO (3FN) - POSTGRESQL / SUPABASE
-- ============================================================================
-- Fuente de verdad de la estructura de la base. Los cambios se aplican a mano en
-- Supabase (SQL Editor) y se reflejan aquí y en backend/prisma/schema.prisma en
-- el mismo PR (ver backend/README.md, sección "Database Changes").

-- 1. Catálogo de Roles (3FN)
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) UNIQUE NOT NULL -- 'CLIENT', 'PROFESSIONAL', 'ADMIN'
);

-- 2. Usuarios Base (con ciudad y dirección principal)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id INT NOT NULL REFERENCES roles(id),
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    phone VARCHAR(20) NULL, -- Clave para contacto directo por WhatsApp para futuras implementaciones
    city VARCHAR(50) NULL DEFAULT 'Barranquilla',
    address VARCHAR(200),
    password_hash TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    auth_provider VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Catálogo de Zonas Geográficas (3FN: Barranquilla, Soledad, Puerto Colombia)
CREATE TABLE zones (
    id SERIAL PRIMARY KEY,
    city VARCHAR(50) NOT NULL,
    sector_name VARCHAR(80) NOT NULL
);

-- 4. Catálogo de Categorías de Servicio (3FN: Aire Acondicionado, Plomería, Electricidad)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

-- 5. Perfil Extendido del Técnico (1 a 1 con users)
CREATE TABLE professional_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    zone_id INT NOT NULL REFERENCES zones(id),
    base_address VARCHAR(200), -- Dirección o punto de partida del técnico
    bio TEXT,
    avatar_url TEXT, -- URL pública en Supabase Storage ('professional-portfolios')
    verification_level VARCHAR(20) NOT NULL DEFAULT 'UNVERIFIED', -- 'UNVERIFIED', 'BASIC', 'VERIFIED'
    subscription_plan VARCHAR(20) NOT NULL DEFAULT 'FREE', -- 'FREE' (3 cotiz/mes), 'PRO' (ilimitadas)
    strikes_count INT NOT NULL DEFAULT 0 CHECK (strikes_count between 0 and 3), -- Regla de negocio: 3 faltas = suspensión
    is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    experience_range VARCHAR(10) CHECK (experience_range IN ('0-1', '1-3', '4-7', '8+')) -- Años de experiencia del técnico
);

-- 6. Tabla Pivote: Especialidades del Técnico (Muchos a Muchos)
CREATE TABLE professional_categories (
    professional_id UUID REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
    category_id INT REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (professional_id, category_id)
);

-- 7. Portafolio de Trabajos del Técnico (URLs en Supabase Storage)
CREATE TABLE professional_portfolio_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption VARCHAR(150),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Solicitudes de Servicio (Paso 01 del MVP + Salida de IA)
CREATE TABLE service_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES users(id),
    zone_id INT NOT NULL REFERENCES zones(id), -- Inferida por IA según service_address
    suggested_category_id INT REFERENCES categories(id), -- Clasificada por IA
    service_address VARCHAR(200) NOT NULL, -- Dirección exacta donde se requiere el arreglo
    description TEXT NOT NULL,
    damage_photo_url TEXT, -- URL pública en Supabase Storage ('service-requests')
    ai_estimated_min_price NUMERIC(10, 2), -- Rango sugerido por IA + Data
    ai_estimated_max_price NUMERIC(10, 2),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN', -- 'OPEN', 'ASSIGNED', 'CLOSED', 'CANCELLED'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Cotizaciones ( Máx 5 por solicitud, vencen en 48h)
CREATE TABLE quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
    professional_id UUID NOT NULL REFERENCES professional_profiles(user_id),
    proposed_price NUMERIC(10, 2) NOT NULL,
    estimated_hours INT,
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED'
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '48 hours'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (request_id, professional_id) -- Un técnico solo cotiza una vez por solicitud
);

-- 10. Trabajos en Ejecución (Paso 04: Asignado -> En curso -> Terminado)
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID UNIQUE NOT NULL REFERENCES service_requests(id),
    accepted_quote_id UUID UNIQUE NOT NULL REFERENCES quotes(id),
    status VARCHAR(20) NOT NULL DEFAULT 'ASSIGNED', -- 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'DISPUTED'
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- 11. Reseñas Verificadas (Paso 05: Solo si jobs.status = 'COMPLETED')
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID UNIQUE NOT NULL REFERENCES jobs(id),
    client_id UUID NOT NULL REFERENCES users(id),
    professional_id UUID NOT NULL REFERENCES professional_profiles(user_id),
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Histórico de Tarifas para Analítica de Datos e IA (Núcleo de Data)
CREATE TABLE historical_pricing (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES categories(id),
    zone_id INT NOT NULL REFERENCES zones(id),
    final_price NUMERIC(10, 2) NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DATOS SEMILLA (SEEDS) INICIALES
-- ============================================================================

INSERT INTO roles (name) VALUES
    ('CLIENT'),
    ('PROFESSIONAL'),
    ('ADMIN')
ON CONFLICT (name) DO NOTHING;

INSERT INTO categories (name, description) VALUES
    ('Aire Acondicionado', 'Mantenimiento, recarga de gas e instalación de minisplits'),
    ('Plomería', 'Fugas, tuberías, grifería y destapes'),
    ('Electricidad', 'Cortocircuitos, cableado, brekers e iluminación')
ON CONFLICT (name) DO NOTHING;

INSERT INTO zones (city, sector_name) VALUES
    ('Barranquilla', 'Norte - Centro Histórico'),
    ('Barranquilla', 'Riomar / Alto Prado'),
    ('Barranquilla', 'Suroriente / Suroccidente'),
    ('Soledad', 'Soledad Metropolitana'),
    ('Puerto Colombia', 'Corredor Universitario / Pradomar');