<?php

namespace App\Support;

/**
 * Semestres con la convención del monolito (Labels::period): enero-junio es AAAA-1 y julio-diciembre es AAAA-2.
 */
class Periodos
{
    /** Expresión SQL (PostgreSQL) que convierte una columna de fecha en su semestre. */
    public static function sql(string $columna): string
    {
        return "EXTRACT(YEAR FROM {$columna})::int || '-' || CASE WHEN EXTRACT(MONTH FROM {$columna}) <= 6 THEN '1' ELSE '2' END";
    }

    /**
     * Todos los semestres entre dos dados, ambos incluidos, para que una serie temporal no tenga huecos.
     *
     * @return list<string>
     */
    public static function entre(string $desde, string $hasta): array
    {
        [$anio, $semestre] = array_map('intval', explode('-', $desde));
        $periodos = [];

        while (($actual = "{$anio}-{$semestre}") <= $hasta) {
            $periodos[] = $actual;
            [$anio, $semestre] = $semestre === 1 ? [$anio, 2] : [$anio + 1, 1];
        }

        return $periodos;
    }
}
