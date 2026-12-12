<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use LogicException;

/**
 * Base de los modelos de la API. Las tablas pertenecen al monolito «Trayectoria Estudiantil»: la API solo las lee
 * para calcular estadísticas, así que cualquier intento de escribir o borrar desde aquí es un error de programación.
 */
abstract class ReadOnlyModel extends Model
{
    public function save(array $options = []): bool
    {
        throw new LogicException(static::class.' es de solo lectura: la API del dashboard no modifica la base de datos.');
    }

    public function delete(): ?bool
    {
        throw new LogicException(static::class.' es de solo lectura: la API del dashboard no modifica la base de datos.');
    }
}
