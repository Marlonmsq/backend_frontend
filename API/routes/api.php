<?php

use App\Http\Controllers\Api\V1\AcompanamientoController;
use App\Http\Controllers\Api\V1\AlertasController;
use App\Http\Controllers\Api\V1\EstudiantesController;
use App\Http\Controllers\Api\V1\FiltrosController;
use App\Http\Controllers\Api\V1\PracticasController;
use App\Http\Controllers\Api\V1\RendimientoController;
use App\Http\Controllers\Api\V1\ResumenController;
use App\Http\Controllers\Api\V1\TrayectoriaController;
use Illuminate\Support\Facades\Route;

/*
 * API pública y de solo lectura del dashboard de Coordinación. Todos los endpoints aceptan los filtros opcionales
 * cohorte y estado (ver App\Http\Requests\DashboardFilterRequest) y responden {"data": ..., "meta": ...}.
 */
Route::prefix('v1')->middleware('throttle:120,1')->name('api.v1.')->group(function () {
    Route::get('filtros', FiltrosController::class)->name('filtros');
    Route::get('resumen', ResumenController::class)->name('resumen');

    Route::get('estudiantes/por-estado', [EstudiantesController::class, 'porEstado'])->name('estudiantes.por-estado');
    Route::get('estudiantes/por-cohorte', [EstudiantesController::class, 'porCohorte'])->name('estudiantes.por-cohorte');

    Route::get('rendimiento/por-cohorte', [RendimientoController::class, 'porCohorte'])->name('rendimiento.por-cohorte');
    Route::get('rendimiento/distribucion-papa', [RendimientoController::class, 'distribucionPapa'])->name('rendimiento.distribucion-papa');
    Route::get('rendimiento/saber-pro', [RendimientoController::class, 'saberPro'])->name('rendimiento.saber-pro');

    Route::get('alertas/por-tipo', [AlertasController::class, 'porTipo'])->name('alertas.por-tipo');

    Route::get('trayectoria/experiencias', [TrayectoriaController::class, 'experiencias'])->name('trayectoria.experiencias');
    Route::get('trayectoria/grado-y-practicas', [TrayectoriaController::class, 'gradoYPracticas'])->name('trayectoria.grado-y-practicas');

    Route::get('practicas/resumen', [PracticasController::class, 'resumen'])->name('practicas.resumen');
    Route::get('practicas/por-categoria', [PracticasController::class, 'porCategoria'])->name('practicas.por-categoria');
    Route::get('practicas/por-periodo', [PracticasController::class, 'porPeriodo'])->name('practicas.por-periodo');

    Route::get('acompanamiento/resumen', [AcompanamientoController::class, 'resumen'])->name('acompanamiento.resumen');
    Route::get('acompanamiento/tutorias-por-periodo', [AcompanamientoController::class, 'tutoriasPorPeriodo'])->name('acompanamiento.tutorias-por-periodo');
    Route::get('acompanamiento/solicitudes', [AcompanamientoController::class, 'solicitudes'])->name('acompanamiento.solicitudes');
});
