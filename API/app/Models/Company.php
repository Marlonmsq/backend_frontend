<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;

/** Empresa u organización donde se realizan prácticas. */
class Company extends ReadOnlyModel
{
    protected $table = 'companies';

    public function internships(): HasMany
    {
        return $this->hasMany(Internship::class);
    }
}
