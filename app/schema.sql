-- Esquema de la base de datos (SQLite). Se aplica al arrancar; es idempotente.
-- Los importes se guardan en céntimos (enteros) para no usar nunca decimales de coma flotante.

-- Ficha de la entidad: una sola fila (el CHECK obliga a id = 1).
CREATE TABLE IF NOT EXISTS entidad (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    denominacion TEXT NOT NULL,
    nif TEXT NOT NULL,
    ley49 INTEGER NOT NULL DEFAULT 0 CHECK (ley49 IN (0, 1)),  -- acogida a la Ley 49/2002
    domicilio TEXT NOT NULL
);

-- Donantes. tipo: F = persona física, J = persona jurídica.
CREATE TABLE IF NOT EXISTS donante (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT NOT NULL CHECK (tipo IN ('F', 'J')),
    nombre TEXT NOT NULL,                 -- nombre y apellidos o razón social
    nif TEXT NOT NULL UNIQUE,             -- normalizado: mayúsculas, sin espacios ni guiones
    calle TEXT NOT NULL,
    cp TEXT NOT NULL,
    municipio TEXT NOT NULL,
    provincia TEXT NOT NULL,
    consentimiento_fecha TEXT,            -- ISO AAAA-MM-DD en que se marcó el consentimiento
    politica_version TEXT                 -- versión de la política de privacidad aceptada
);

-- Donaciones en dinero. fecha en ISO (AAAA-MM-DD); importe_cent siempre > 0.
CREATE TABLE IF NOT EXISTS donacion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    donante_id INTEGER NOT NULL REFERENCES donante(id),
    fecha TEXT NOT NULL,
    importe_cent INTEGER NOT NULL CHECK (importe_cent > 0),
    forma_pago TEXT NOT NULL CHECK (forma_pago IN ('transferencia', 'tarjeta', 'efectivo', 'domiciliacion', 'otro'))
);
CREATE INDEX IF NOT EXISTS idx_donacion_donante ON donacion(donante_id);
CREATE INDEX IF NOT EXISTS idx_donacion_fecha ON donacion(fecha);
