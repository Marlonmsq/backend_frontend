<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Práctica profesional. Las apreciaciones del jefe y del asesor son texto libre y nunca salen de la API. */
class Internship extends ReadOnlyModel
{
    protected $table = 'internships';

    protected $hidden = ['jefe_nombre', 'jefe_cargo', 'actividades', 'apreciacion_jefe', 'apreciacion_asesor'];

    protected function casts(): array
    {
        return ['fecha_inicio' => 'date', 'fecha_fin' => 'date'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
