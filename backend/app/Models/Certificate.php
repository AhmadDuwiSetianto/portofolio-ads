<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Certificate extends Model
{
    protected $fillable = [
        'title',
        'issuer',
        'issued_date',
        'credential_id',
        'credential_url',
        'description',
        'image_path',
    ];

    protected $casts = [
        'issued_date' => 'date:Y-m-d',
    ];

    protected $appends = ['image_url'];

    public function getImageUrlAttribute(): ?string
    {
        if (! $this->image_path) {
            return null;
        }

        if (preg_match('#^https?://#i', $this->image_path)) {
            return $this->image_path;
        }

        return asset(Storage::url($this->image_path));
    }
}
