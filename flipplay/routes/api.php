<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CreatorStudioController;
use Illuminate\Support\Facades\Route;


// AUTHENTICATION - PUBLIC ROUTES
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);


// AUTHENTICATION - PROTECTED ROUTES
Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
});


// CRUD MEDIA

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);

Route::middleware(['auth:api', 'role:admin,creator'])->group(function () {
    Route::post('/media', [MediaController::class, 'store']);
    Route::match(['put', 'patch'], '/media/{media}', [MediaController::class, 'update']);
    Route::delete('/media/{media}', [MediaController::class, 'destroy']);
});


// USERS 
Route::get('/users', [UserController::class, 'index']);
Route::get('/users/{user}', [UserController::class, 'show']);
Route::get('/users/{user}/collection', [UserController::class, 'collection']);

Route::middleware(['auth:api', 'role:user,admin,creator'])->group(function () {
    Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);
});


// CREATOR STUDIO
Route::get('/creator/studio', [CreatorStudioController::class, 'index'])
    ->middleware(['auth:api', 'role:creator,admin']);
