<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class CertificateController extends Controller
{
    private function uploadToCloudinary($file, string $folder = 'portofolio-ads/certificates'): string
    {
        $cloudName = env('CLOUDINARY_CLOUD_NAME', 'vzgsspvu');
        $apiKey    = env('CLOUDINARY_API_KEY', '297879865547554');
        $apiSecret = env('CLOUDINARY_API_SECRET', 'arR-QrwP7qLeusiDLdqi8pz7MwM');
        $timestamp = time();
        $publicId  = uniqid('cert_', true);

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
            throw new \RuntimeException('Gagal mengupload gambar ke Cloudinary: ' . $response->body());
        }

        $url = $response->json('secure_url');
        if (!$url) {
            throw new \RuntimeException('URL gambar dari Cloudinary tidak ditemukan.');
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
        $certificates = Certificate::orderByDesc('issued_date')
            ->orderByDesc('id')
            ->get();

        return response()->json(['data' => $certificates]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'issuer' => ['required', 'string', 'max:150'],
            'issued_date' => ['required', 'date'],
            'credential_id' => ['nullable', 'string', 'max:100'],
            'credential_url' => ['nullable', 'url', 'max:255'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $this->uploadToCloudinary(
                $request->file('image'),
                'portofolio-ads/certificates'
            );
        }

        unset($validated['image']);
        $certificate = Certificate::create($validated);

        return response()->json([
            'message' => 'Sertifikat berhasil ditambahkan.',
            'data' => $certificate,
        ], 201);
    }

    public function update(Request $request, Certificate $certificate): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:180'],
            'issuer' => ['sometimes', 'required', 'string', 'max:150'],
            'issued_date' => ['sometimes', 'required', 'date'],
            'credential_id' => ['nullable', 'string', 'max:100'],
            'credential_url' => ['nullable', 'url', 'max:255'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($request->hasFile('image')) {
            $this->cleanupOldLocalFile($certificate->image_path);
            $validated['image_path'] = $this->uploadToCloudinary(
                $request->file('image'),
                'portofolio-ads/certificates'
            );
        }

        unset($validated['image']);
        $certificate->update($validated);

        return response()->json([
            'message' => 'Sertifikat berhasil diperbarui.',
            'data' => $certificate,
        ]);
    }

    public function show(Certificate $certificate): JsonResponse
    {
        return response()->json(['data' => $certificate]);
    }

    public function destroy(Certificate $certificate): JsonResponse
    {
        $this->cleanupOldLocalFile($certificate->image_path);
        $certificate->delete();

        return response()->json(['message' => 'Sertifikat berhasil dihapus.']);
    }
}
