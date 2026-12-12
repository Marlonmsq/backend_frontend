<?php

return [

    /*
    | El dashboard es público y de solo lectura: solo se permiten peticiones GET desde el origen (u orígenes) del
    | frontend React configurados en FRONTEND_URL. No se envían cookies ni credenciales.
    */

    'paths' => ['api/*'],

    'allowed_methods' => ['GET', 'OPTIONS'],

    'allowed_origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('FRONTEND_URL', 'http://localhost:5173')),
    ))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Accept', 'Content-Type'],

    'exposed_headers' => [],

    'max_age' => 3600,

    'supports_credentials' => false,

];
