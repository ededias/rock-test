<?php

namespace App\Repositories;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class ProductRepository implements ProductRepositoryInterface
{
    public function __construct(private readonly Product $model) {}

    /**
     * @return LengthAwarePaginator<Product>
     */
    public function paginate(int $perPage, ?int $categoryId, ?string $search): LengthAwarePaginator
    {
        return $this->model->newQuery()
            ->with('category')
            ->when($categoryId, fn ($query) => $query->where('category_id', $categoryId))
            ->when($search, fn ($query) => $query
                ->where('name', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%")
            )
            ->latest()
            ->paginate($perPage);
    }

    public function findById(int $id): ?Product
    {
        return $this->model->newQuery()
            ->with('category')
            ->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Product
    {
        /** @var Product $product */
        $product = $this->model->newQuery()->create($data);

        return $product->load('category');
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Product $product, array $data): Product
    {
        $product->update($data);

        return $product->load('category');
    }

    public function delete(Product $product): void
    {
        $product->delete();
    }
}
