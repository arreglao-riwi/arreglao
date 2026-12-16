-- ============================================================================
-- SEMILLA DE PRECIOS HISTÓRICOS (historical_pricing)
-- - Busca IDs dinámicamente por nombre de categoría y zona (sin hardcodear SERIAL)
-- - Idempotente (WHERE NOT EXISTS): seguro de ejecutar múltiples veces sin duplicar
-- - Valores iniciales de referencia (COP) calibrados al mercado local de cada sector
--   para alimentar el estimador de precios de IA antes de tener trabajos cerrados
-- ============================================================================

INSERT INTO historical_pricing (category_id, zone_id, final_price)
SELECT c.id, z.id, v.final_price
FROM (
    VALUES
        -- 1. AIRE ACONDICIONADO
        ('Aire Acondicionado', 'Barranquilla', 'Norte - Centro Histórico', 130000.00),
        ('Aire Acondicionado', 'Barranquilla', 'Norte - Centro Histórico', 160000.00),
        ('Aire Acondicionado', 'Barranquilla', 'Norte - Centro Histórico', 220000.00),

        ('Aire Acondicionado', 'Barranquilla', 'Riomar / Alto Prado', 160000.00),
        ('Aire Acondicionado', 'Barranquilla', 'Riomar / Alto Prado', 210000.00),
        ('Aire Acondicionado', 'Barranquilla', 'Riomar / Alto Prado', 280000.00),

        ('Aire Acondicionado', 'Barranquilla', 'Suroriente / Suroccidente', 100000.00),
        ('Aire Acondicionado', 'Barranquilla', 'Suroriente / Suroccidente', 130000.00),
        ('Aire Acondicionado', 'Barranquilla', 'Suroriente / Suroccidente', 170000.00),

        ('Aire Acondicionado', 'Soledad', 'Soledad Metropolitana', 100000.00),
        ('Aire Acondicionado', 'Soledad', 'Soledad Metropolitana', 135000.00),
        ('Aire Acondicionado', 'Soledad', 'Soledad Metropolitana', 175000.00),

        ('Aire Acondicionado', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 150000.00),
        ('Aire Acondicionado', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 195000.00),
        ('Aire Acondicionado', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 260000.00),

        -- 2. PLOMERÍA
        ('Plomería', 'Barranquilla', 'Norte - Centro Histórico', 110000.00),
        ('Plomería', 'Barranquilla', 'Norte - Centro Histórico', 145000.00),
        ('Plomería', 'Barranquilla', 'Norte - Centro Histórico', 190000.00),

        ('Plomería', 'Barranquilla', 'Riomar / Alto Prado', 140000.00),
        ('Plomería', 'Barranquilla', 'Riomar / Alto Prado', 180000.00),
        ('Plomería', 'Barranquilla', 'Riomar / Alto Prado', 240000.00),

        ('Plomería', 'Barranquilla', 'Suroriente / Suroccidente', 85000.00),
        ('Plomería', 'Barranquilla', 'Suroriente / Suroccidente', 115000.00),
        ('Plomería', 'Barranquilla', 'Suroriente / Suroccidente', 150000.00),

        ('Plomería', 'Soledad', 'Soledad Metropolitana', 85000.00),
        ('Plomería', 'Soledad', 'Soledad Metropolitana', 120000.00),
        ('Plomería', 'Soledad', 'Soledad Metropolitana', 155000.00),

        ('Plomería', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 130000.00),
        ('Plomería', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 170000.00),
        ('Plomería', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 220000.00),

        -- 3. ELECTRICIDAD
        ('Electricidad', 'Barranquilla', 'Norte - Centro Histórico', 120000.00),
        ('Electricidad', 'Barranquilla', 'Norte - Centro Histórico', 155000.00),
        ('Electricidad', 'Barranquilla', 'Norte - Centro Histórico', 210000.00),

        ('Electricidad', 'Barranquilla', 'Riomar / Alto Prado', 150000.00),
        ('Electricidad', 'Barranquilla', 'Riomar / Alto Prado', 195000.00),
        ('Electricidad', 'Barranquilla', 'Riomar / Alto Prado', 260000.00),

        ('Electricidad', 'Barranquilla', 'Suroriente / Suroccidente', 90000.00),
        ('Electricidad', 'Barranquilla', 'Suroriente / Suroccidente', 125000.00),
        ('Electricidad', 'Barranquilla', 'Suroriente / Suroccidente', 165000.00),

        ('Electricidad', 'Soledad', 'Soledad Metropolitana', 90000.00),
        ('Electricidad', 'Soledad', 'Soledad Metropolitana', 120000.00),
        ('Electricidad', 'Soledad', 'Soledad Metropolitana', 160000.00),

        ('Electricidad', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 140000.00),
        ('Electricidad', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 185000.00),
        ('Electricidad', 'Puerto Colombia', 'Corredor Universitario / Pradomar', 245000.00)
) AS v(category_name, city, sector_name, final_price)
JOIN categories c ON c.name = v.category_name
JOIN zones z ON z.city = v.city AND z.sector_name = v.sector_name
WHERE NOT EXISTS (
    SELECT 1
    FROM historical_pricing hp
    WHERE hp.category_id = c.id
      AND hp.zone_id = z.id
      AND hp.final_price = v.final_price
);