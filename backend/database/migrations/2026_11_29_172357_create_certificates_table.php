<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('issuer'); // Penyelenggara, misal: BNSP / BBPVP Semarang / Dicoding
            $table->date('issued_date');
            $table->string('credential_id')->nullable();
            $table->string('credential_url')->nullable();
            $table->string('image_path')->nullable(); // Foto/scan sertifikat
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};