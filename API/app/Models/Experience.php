<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Experiencia formativa (semillero, pasantía, evento…) registrada por un estudiante y validada por Coordinación. */
class Experience extends ReadOnlyModel
{
    protected $table = 'experiences';

    protected function casts(): array
    {
        return ['fecha_inicio' => 'date', 'fecha_fin' => 'date', 'validada' => 'boolean'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function type(): BelongsTo
    {
        return $this->belongsTo(ExperienceType::class, 'experience_type_id');
    }
}
