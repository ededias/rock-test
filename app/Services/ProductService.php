<?php

namespace App\Services;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ProductService
{
    public function __construct(private readonly ProductRepositoryInterface $productRepository) {}

    /**
     * @return LengthAwarePaginator<Product>
     */
    public function listProducts(int $perPage = 15, ?int $categoryId = null, ?string $search = null): LengthAwarePaginator
    {
        return $this->productRepository->paginate($perPage, $categoryId, $search);
    }

    public function getProduct(int $id): Product
    {
        $product = $this->productRepository->findById($id);

        if ($product === null) {
            throw new ModelNotFoundException("Product with ID {$id} not found.");
        }

        return $product;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function createProduct(array $data): Product
    {
        return $this->productRepository->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateProduct(int $id, array $data): Product
    {
        $product = $this->getProduct($id);

        return $this->productRepository->update($product, $data);
    }

    public function deleteProduct(int $id): void
    {
        $product = $this->getProduct($id);

        $this->productRepository->delete($product);
    }
}
