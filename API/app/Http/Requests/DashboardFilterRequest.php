<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Filtros comunes de los endpoints del dashboard. Todos son opcionales:
 * - cohorte: periodo de ingreso del estudiante, formato AAAA-1 o AAAA-2, y debe existir en la base.
 * - estado:  activo | en_riesgo | intercambio | egresado.
 */
class DashboardFilterRequest extends FormRequest
{
    private const PERIODO = '/^\d{4}-[12]$/';

    public function authorize(): bool
    {
        return true; // Dashboard público: no requiere autenticación.
    }

    public function rules(): array
    {
        return [
            'cohorte' => ['nullable', 'string', 'regex:'.self::PERIODO, Rule::exists('students', 'cohorte')],
            'estado' => ['nullable', 'string', Rule::in(array_keys(config('dashboard.estados_estudiante')))],
        ];
    }

    public function messages(): array
    {
        return [
            'string' => 'El filtro :attribute debe ser un único valor de texto.',
            'regex' => 'El filtro :attribute debe tener el formato AAAA-1 o AAAA-2 (por ejemplo, 2024-2).',
            'cohorte.exists' => 'No hay estudiantes en la cohorte indicada.',
            'estado.in' => 'El estado debe ser uno de: activo, en_riesgo, intercambio o egresado.',
        ];
    }

    public function attributes(): array
    {
        return [
            'cohorte' => 'cohorte',
            'estado' => 'estado',
        ];
    }

    /** Filtros validados, sin los vacíos. */
    public function filtros(): array
    {
        return array_filter($this->validated(), fn ($valor) => $valor !== null && $valor !== '');
    }
}
