<?php

namespace App\Http\Controllers;

use App\Models\Mapel;
use Illuminate\Http\Request;

class MapelController extends Controller
{
    public function index()
    {
        return response()->json(Mapel::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'mapel' => 'required|string|max:80|unique:mapel,mapel',
        ]);

        Mapel::create(['mapel' => $request->mapel]);

        return response()->json(['status' => 'success']);
    }
}
