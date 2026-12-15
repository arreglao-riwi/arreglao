-- ============================================================================
-- SEMILLA DE PRECIOS HISTÓRICOS (historical_pricing)
-- 3 Categorías x 5 Zonas x 3 Trabajos previos = 45 registros en COP
-- ============================================================================

INSERT INTO historical_pricing (category_id, zone_id, final_price) VALUES
    -- 1. AIRE ACONDICIONADO (category_id = 1)
    -- Zona 1: Barranquilla - Norte - Centro Histórico
    (1, 1, 130000.00), (1, 1, 160000.00), (1, 1, 220000.00),
    -- Zona 2: Barranquilla - Riomar / Alto Prado
    (1, 2, 160000.00), (1, 2, 210000.00), (1, 2, 280000.00),
    -- Zona 3: Barranquilla - Suroriente / Suroccidente
    (1, 3, 100000.00), (1, 3, 130000.00), (1, 3, 170000.00),
    -- Zona 4: Soledad - Soledad Metropolitana
    (1, 4, 100000.00), (1, 4, 135000.00), (1, 4, 175000.00),
    -- Zona 5: Puerto Colombia - Corredor Universitario / Pradomar
    (1, 5, 150000.00), (1, 5, 195000.00), (1, 5, 260000.00),

    -- 2. PLOMERÍA (category_id = 2)
    -- Zona 1: Barranquilla - Norte - Centro Histórico
    (2, 1, 110000.00), (2, 1, 145000.00), (2, 1, 190000.00),
    -- Zona 2: Barranquilla - Riomar / Alto Prado
    (2, 2, 140000.00), (2, 2, 180000.00), (2, 2, 240000.00),
    -- Zona 3: Barranquilla - Suroriente / Suroccidente
    (2, 3, 85000.00),  (2, 3, 115000.00), (2, 3, 150000.00),
    -- Zona 4: Soledad - Soledad Metropolitana
    (2, 4, 85000.00),  (2, 4, 120000.00), (2, 4, 155000.00),
    -- Zona 5: Puerto Colombia - Corredor Universitario / Pradomar
    (2, 5, 130000.00), (2, 5, 170000.00), (2, 5, 220000.00),

    -- 3. ELECTRICIDAD (category_id = 3)
    -- Zona 1: Barranquilla - Norte - Centro Histórico
    (3, 1, 120000.00), (3, 1, 155000.00), (3, 1, 210000.00),
    -- Zona 2: Barranquilla - Riomar / Alto Prado
    (3, 2, 150000.00), (3, 2, 195000.00), (3, 2, 260000.00),
    -- Zona 3: Barranquilla - Suroriente / Suroccidente
    (3, 3, 90000.00),  (3, 3, 125000.00), (3, 3, 165000.00),
    -- Zona 4: Soledad - Soledad Metropolitana
    (3, 4, 90000.00),  (3, 4, 120000.00), (3, 4, 160000.00),
    -- Zona 5: Puerto Colombia - Corredor Universitario / Pradomar
    (3, 5, 140000.00), (3, 5, 185000.00), (3, 5, 245000.00);