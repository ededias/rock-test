<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::all();

        $categories->each(function (Category $category): void {
            Product::factory(6)->create(['category_id' => $category->id]);
        });
    }
}
