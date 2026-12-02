<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class ProjectController extends Controller
{
    private function uploadToCloudinary($file, string $folder = 'portofolio-ads/projects'): string
    {
        $cloudName = env('CLOUDINARY_CLOUD_NAME', 'vzgsspvu');
        $apiKey    = env('CLOUDINARY_API_KEY', '297879865547554');
        $apiSecret = env('CLOUDINARY_API_SECRET', 'arR-QrwP7qLeusiDLdqi8pz7MwM');
        $timestamp = time();
        $publicId  = uniqid('proj_', true);

        $paramsToSign = [
            'folder'    => $folder,
            'public_id' => $publicId,
            'timestamp' => $timestamp,
        ];
        ksort($paramsToSign);

        $signatureBase = urldecode(http_build_query($paramsToSign)) . $apiSecret;
        $signature     = sha1($signatureBase);

        $response = Http::asMultipart()->post(
            "https://api.cloudinary.com/v1_1/{$cloudName}/image/upload",
            [
                [
                    'name'     => 'file',
                    'contents' => fopen($file->getRealPath(), 'r'),
                    'filename' => $file->getClientOriginalName(),
                ],
                [
                    'name'     => 'api_key',
                    'contents' => $apiKey,
                ],
                [
                    'name'     => 'timestamp',
                    'contents' => (string) $timestamp,
                ],
                [
                    'name'     => 'folder',
                    'contents' => $folder,
                ],
                [
                    'name'     => 'public_id',
                    'contents' => $publicId,
                ],
                [
                    'name'     => 'signature',
                    'contents' => $signature,
                ],
            ]
        );

        if (!$response->successful()) {
            throw new \RuntimeException('Gagal mengupload gambar proyek ke Cloudinary: ' . $response->body());
        }

        $url = $response->json('secure_url');
        if (!$url) {
            throw new \RuntimeException('URL gambar proyek dari Cloudinary tidak ditemukan.');
        }

        return $url;
    }

    private function cleanupOldLocalFile(?string $path): void
    {
        if (!$path) {
            return;
        }

        if (!preg_match('#^https?://#i', $path)) {
            Storage::disk('public')->delete($path);
        }
    }

    public function index(): JsonResponse
    {
        $projects = Project::orderBy('sort_order')->orderByDesc('id')->get();

        return response()->json(['data' => $projects]);
    }

    public function show(Project $project): JsonResponse
    {
        return response()->json(['data' => $project]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'icon' => ['nullable', 'string', 'max:60'],
            'summary' => ['required', 'string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'tags' => ['nullable', 'string'], // Dikirim sebagai teks dipisah koma dari form
            'live_url' => ['nullable', 'url', 'max:500'],
            'repo_url' => ['nullable', 'url', 'max:500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $this->uploadToCloudinary(
                $request->file('image'),
                'portofolio-ads/projects'
            );
        }

        $validated['icon'] = $validated['icon'] ?: 'deployed_code';
        $validated['tags'] = $this->parseTags($request->input('tags'));
        $validated['sort_order'] ??= (Project::max('sort_order') ?? 0) + 1;
        unset($validated['image']);

        $project = Project::create($validated);

        return response()->json([
            'message' => 'Project berhasil ditambahkan.',
            'data' => $project,
        ], 201);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:180'],
            'icon' => ['nullable', 'string', 'max:60'],
            'summary' => ['sometimes', 'required', 'string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'tags' => ['nullable', 'string'],
            'live_url' => ['nullable', 'url', 'max:500'],
            'repo_url' => ['nullable', 'url', 'max:500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($request->hasFile('image')) {
            $this->cleanupOldLocalFile($project->image_path);
            $validated['image_path'] = $this->uploadToCloudinary(
                $request->file('image'),
                'portofolio-ads/projects'
            );
        }

        if ($request->has('tags')) {
            $validated['tags'] = $this->parseTags($request->input('tags'));
        }

        unset($validated['image']);
        $project->update($validated);

        return response()->json([
            'message' => 'Project berhasil diperbarui.',
            'data' => $project,
        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $this->cleanupOldLocalFile($project->image_path);
        $project->delete();

        return response()->json(['message' => 'Project berhasil dihapus.']);
    }

    private function parseTags(?string $raw): array
    {
        if (! $raw) {
            return [];
        }

        return array_values(array_filter(array_map('trim', explode(',', $raw))));
    }
}