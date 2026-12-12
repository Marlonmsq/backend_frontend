<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Estudiante del programa. Los datos que identifican a la persona (documento, código, contacto, usuario) nunca
 * salen de la API: están en $hidden y ninguna consulta del dashboard los selecciona.
 */
class Student extends ReadOnlyModel
{
    protected $table = 'students';

    protected $hidden = ['user_id', 'codigo', 'documento', 'telefono', 'direccion', 'ciudad'];

    protected function casts(): array
    {
        return ['fecha_ingreso' => 'date'];
    }

    public function academicRecords(): HasMany
    {
        return $this->hasMany(AcademicRecord::class);
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(Alert::class);
    }

    public function experiences(): HasMany
    {
        return $this->hasMany(Experience::class);
    }

    public function theses(): HasMany
    {
        return $this->hasMany(Thesis::class);
    }

    public function internships(): HasMany
    {
        return $this->hasMany(Internship::class);
    }
}
