<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CertificateController extends Controller
{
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
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('certificates', 'public');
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
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        if ($request->hasFile('image')) {
            if ($certificate->image_path) {
                Storage::disk('public')->delete($certificate->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('certificates', 'public');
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
        if ($certificate->image_path) {
            Storage::disk('public')->delete($certificate->image_path);
        }

        $certificate->delete();

        return response()->json(['message' => 'Sertifikat berhasil dihapus.']);
    }
}
