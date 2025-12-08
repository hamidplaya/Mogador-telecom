<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query(); // بدل User::all()

        // البحث
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('role', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('id', 'desc')->get();

        return response()->json($users);
    }

    public function show(User $user)
    {
        return response()->json($user);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role'     => ['required', Rule::in(['admin', 'user'])],
            'is_active'=> ['boolean'],
            'photo'    => ['nullable', 'image', 'max:2048'], // <-- الصورة اختياريّة
        ]);
        // لو فيه صورة، احفظها أولاً
        if ($request->hasFile('photo')) {
            $path = $request->file('photo')->store('profile_photos', 'public');
            $data['profile_photo'] = $path;
        }
        $user = User::create($data);
        return response()->json([
            'message' => 'User created successfully!',
            'user' => $user,
        ]);

        //return response()->json($user, 201);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name'     => ['sometimes', 'required', 'string', 'max:255'],
            'email'    => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'role'     => ['sometimes', 'required', Rule::in(['admin', 'user'])],
            'is_active'=> ['sometimes', 'boolean'],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        return response()->json([
            'message' => 'User updated successfully!',
            'user' => $user,
        ]);

        //return response()->json($user);
    }

    public function destroy(User $user)
    {
        // يمكنك منع حذف نفسك كأدمن
        if (auth()->id() === $user->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 422);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully.']);
    }

    public function toggleActive(User $user)
    {
        if (auth()->id() === $user->id) {
            return response()->json(['message' => 'Vous ne pouvez pas désactiver votre propre compte.'], 422);
        }

        $user->is_active = ! $user->is_active;
        $user->save();

        return response()->json($user);
    }
     public function profilePhoto(Request $request, User $user)
    {
        $request->validate([
            'photo' => ['required', 'image', 'max:2048'], // max 2MB
        ]);

        // حذف القديمة إن وجدت
        if ($user->profile_photo) {
            Storage::disk('public')->delete($user->profile_photo);
        }

        // حفظ الجديدة
        $path = $request->file('photo')->store('profile_photos', 'public');

        $user->profile_photo = $path;
        $user->save();

        return response()->json([
            'message' => 'Photo de profil mise à jour avec succès.',
            'user'    => $user, // فيه profile_photo_url
        ]);
    }
}
