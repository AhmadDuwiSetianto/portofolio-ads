<?php

namespace Database\Seeders;

use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@ahmadduwi.com'],
            [
                'name' => 'Ahmad Duwi Setianto',
                'password' => Hash::make('password123'),
            ]
        );

        $skills = [
            ['icon' => 'html', 'name' => 'HTML5', 'description' => 'Semantic, accessible markup (WCAG 2.1) and SEO-ready foundations.', 'percentage' => 98, 'sort_order' => 1],
            ['icon' => 'style', 'name' => 'CSS3 / Tailwind', 'description' => 'Design tokens, fluid layouts and GPU-accelerated motion.', 'percentage' => 95, 'sort_order' => 2],
            ['icon' => 'javascript', 'name' => 'JavaScript ES6+', 'description' => 'Async logic, DOM physics and Three.js integration.', 'percentage' => 92, 'sort_order' => 3],
            ['icon' => 'terminal', 'name' => 'PHP 8.x', 'description' => 'Typed OOP, safe error handling and data sanitization.', 'percentage' => 90, 'sort_order' => 4],
            ['icon' => 'layers', 'name' => 'Laravel', 'description' => 'Eloquent, REST endpoints, middleware and secure auth.', 'percentage' => 94, 'sort_order' => 5],
            ['icon' => 'database', 'name' => 'MySQL', 'description' => 'Schema design, index tuning and ACID-safe queries.', 'percentage' => 88, 'sort_order' => 6],
            ['icon' => 'alt_route', 'name' => 'Git / Workflows', 'description' => 'Branching, CI/CD, release tags and code review.', 'percentage' => 91, 'sort_order' => 7],
            ['icon' => 'draw', 'name' => 'UI/UX Systems', 'description' => 'Figma components, wireframes and user flows.', 'percentage' => 93, 'sort_order' => 8],
        ];

        foreach ($skills as $skill) {
            Skill::updateOrCreate(['name' => $skill['name']], $skill);
        }
        $projects = [
            [
                'title' => 'Kos Management System',
                'icon' => 'dashboard',
                'summary' => 'A web-based boarding house system covering the full tenant lifecycle: room allocation, payment gateway, digital receipts and live revenue dashboards.',
                'description' => "Sistem manajemen rumah kos berbasis web yang dirancang untuk mengotomatisasi pengelolaan kamar, tagihan bulanan penghuni, konfirmasi pembayaran, kuitansi digital otomatis, serta laporan arus kas real-time bagi pemilik properti.\n\nDibangun menggunakan arsitektur MVC Laravel dengan validasi berlapis dan antarmuka responsif berbasis Tailwind CSS & Alpine.js.",
                'tags' => ['Laravel 10', 'MySQL', 'PHP 8.2', 'Tailwind', 'Alpine.js'],
                'sort_order' => 1,
            ],
            [
                'title' => 'Venture Business Landing',
                'icon' => 'rocket_launch',
                'summary' => 'A high-conversion landing page with kinetic typography, micro-interactions and a perfect PageSpeed score.',
                'description' => "Landing page modern dengan fokus pada kecepatan muat sub-detik, tipografi kinetik, serta mikro-interaksi halus berbasis Web Animations API tanpa membebani performa perangkat mobile.",
                'tags' => ['HTML5', 'CSS Grid', 'Vanilla JS', 'Web Animations API'],
                'sort_order' => 2,
            ],
            [
                'title' => 'Corp Matrix Profile',
                'icon' => 'public',
                'summary' => 'A multinational company profile with a dynamic CMS, modular service catalog, multi-language support and Vite asset builds.',
                'description' => "Website profil perusahaan multi-halaman lengkap dengan panel CMS dinamis untuk mengelola katalog layanan, portofolio proyek, alur kerja perusahaan, serta FAQ.",
                'tags' => ['Laravel MVC', 'Blade', 'Tailwind', 'Vite'],
                'sort_order' => 3,
            ],
        ];

        foreach ($projects as $project) {
            \App\Models\Project::updateOrCreate(['title' => $project['title']], $project);
        }
    }
}