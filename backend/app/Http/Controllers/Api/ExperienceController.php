<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExperienceController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Experience::orderBy('sort_order')->orderBy('id')->get();

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'period' => ['required', 'string', 'max:100'],
            'role' => ['required', 'string', 'max:150'],
            'place' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:1000'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $validated['sort_order'] ??= (Experience::max('sort_order') ?? 0) + 1;
        $experience = Experience::create($validated);

        return response()->json([
            'message' => 'Riwayat berhasil ditambahkan.',
            'data' => $experience,
        ], 201);
    }

    public function update(Request $request, Experience $experience): JsonResponse
    {
        $validated = $request->validate([
            'period' => ['sometimes', 'required', 'string', 'max:100'],
            'role' => ['sometimes', 'required', 'string', 'max:150'],
            'place' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['sometimes', 'required', 'string', 'max:1000'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $experience->update($validated);

        return response()->json([
            'message' => 'Riwayat berhasil diperbarui.',
            'data' => $experience,
        ]);
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return response()->json(['message' => 'Riwayat berhasil dihapus.']);
    }
}