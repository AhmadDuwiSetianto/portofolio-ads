<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('icon')->default('deployed_code');
            $table->string('summary', 255); // Ringkasan untuk kartu di halaman utama
            $table->text('description')->nullable(); // Penjelasan lengkap untuk halaman detail
            $table->json('tags')->nullable(); // Array teknologi, misal: ["Laravel", "React"]
            $table->string('image_path')->nullable(); // Screenshot/preview project
            $table->string('live_url')->nullable();
            $table->string('repo_url')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};