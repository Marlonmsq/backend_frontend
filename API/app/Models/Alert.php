<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Alerta temprana generada por el monolito. El campo `detalle` es sensible: el dashboard solo cuenta alertas. */
class Alert extends ReadOnlyModel
{
    protected $table = 'alerts';

    protected $hidden = ['detalle'];

    protected function casts(): array
    {
        return ['fecha_deteccion' => 'date', 'atendida' => 'boolean'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
