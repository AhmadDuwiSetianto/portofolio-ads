<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    protected $fillable = [
        'period',
        'role',
        'place',
        'description',
        'sort_order',
    ];
}