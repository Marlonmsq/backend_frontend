<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;

/** Catálogo de tipos de experiencia formativa, agrupados por categoría (Investigación, Pasantía…). */
class ExperienceType extends ReadOnlyModel
{
    protected $table = 'experience_types';

    public function experiences(): HasMany
    {
        return $this->hasMany(Experience::class);
    }
}
