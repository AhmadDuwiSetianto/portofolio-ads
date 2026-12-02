<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SkillController extends Controller
{
    public function index(): JsonResponse
    {
        $skills = Skill::orderBy('sort_order')->orderBy('id')->get();

        return response()->json(['data' => $skills]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'icon' => ['nullable', 'string', 'max:200000'],
            'name' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:255'],
            'percentage' => ['required', 'integer', 'min:1', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $mime = $file->getMimeType() ?: 'image/webp';
            $base64 = base64_encode(file_get_contents($file->getRealPath()));
            $validated['icon'] = "data:{$mime};base64,{$base64}";
        } else {
            $validated['icon'] = $validated['icon'] ?: 'code';
        }

        unset($validated['image']);
        $validated['sort_order'] ??= (Skill::max('sort_order') ?? 0) + 1;

        $skill = Skill::create($validated);

        return response()->json([
            'message' => 'Skill berhasil ditambahkan.',
            'data' => $skill,
        ], 201);
    }

    public function update(Request $request, Skill $skill): JsonResponse
    {
        $validated = $request->validate([
            'icon' => ['sometimes', 'nullable', 'string', 'max:200000'],
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['sometimes', 'required', 'string', 'max:255'],
            'percentage' => ['sometimes', 'required', 'integer', 'min:1', 'max:100'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'image' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $mime = $file->getMimeType() ?: 'image/webp';
            $base64 = base64_encode(file_get_contents($file->getRealPath()));
            $validated['icon'] = "data:{$mime};base64,{$base64}";
        }

        unset($validated['image']);
        $skill->update($validated);

        return response()->json([
            'message' => 'Skill berhasil diperbarui.',
            'data' => $skill,
        ]);
    }

    public function destroy(Skill $skill): JsonResponse
    {
        $skill->delete();

        return response()->json(['message' => 'Skill berhasil dihapus.']);
    }
}