<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;

/** Periodo académico (p. ej. «2025-2»). */
class AcademicTerm extends ReadOnlyModel
{
    protected $table = 'academic_terms';

    protected function casts(): array
    {
        return ['fecha_inicio' => 'date', 'fecha_fin' => 'date'];
    }

    public function academicRecords(): HasMany
    {
        return $this->hasMany(AcademicRecord::class, 'term_id');
    }
}
