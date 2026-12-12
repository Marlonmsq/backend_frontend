<?php

use Illuminate\Support\Facades\Route;

// La API no tiene interfaz propia: la raíz describe el servicio y remite a los endpoints de /api/v1.
Route::get('/', fn () => response()->json([
    'servicio' => 'API del dashboard de trayectoria estudiantil',
    'version' => 'v1',
    'endpoints' => url('/api/v1/filtros'),
]));
