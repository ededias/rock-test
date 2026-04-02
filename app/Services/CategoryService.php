<?php

namespace App\Services;

use App\Models\Category;
use App\Repositories\Contracts\CategoryRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class CategoryService
{
    public function __construct(private readonly CategoryRepositoryInterface $categoryRepository) {}

    /**
     * @return Collection<int, Category>
     */
    public function listCategories(): Collection
    {
        return $this->categoryRepository->all();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function createCategory(array $data): Category
    {
        return $this->categoryRepository->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateCategory(int $id, array $data): Category
    {
        $category = $this->categoryRepository->findById($id);

        if ($category === null) {
            throw new ModelNotFoundException("Category with ID {$id} not found.");
        }

        return $this->categoryRepository->update($category, $data);
    }

    public function deleteCategory(int $id): void
    {
        $category = $this->categoryRepository->findById($id);

        if ($category === null) {
            throw new ModelNotFoundException("Category with ID {$id} not found.");
        }

        $this->categoryRepository->delete($category);
    }
}
