<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Historia académica de un estudiante en un periodo (PAPA, avance, créditos). */
class AcademicRecord extends ReadOnlyModel
{
    protected $table = 'academic_records';

    protected function casts(): array
    {
        return [
            'papa' => 'decimal:2',
            'promedio_periodo' => 'decimal:2',
            'porcentaje_avance' => 'decimal:2',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function term(): BelongsTo
    {
        return $this->belongsTo(AcademicTerm::class, 'term_id');
    }
}
