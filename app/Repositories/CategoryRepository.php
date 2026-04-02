<?php

namespace App\Repositories;

use App\Models\Category;
use App\Repositories\Contracts\CategoryRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class CategoryRepository implements CategoryRepositoryInterface
{
    public function __construct(private readonly Category $model) {}

    /**
     * @return Collection<int, Category>
     */
    public function all(): Collection
    {
        return $this->model->newQuery()->orderBy('name')->get();
    }

    public function findById(int $id): ?Category
    {
        return $this->model->newQuery()->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Category
    {
        /** @var Category $category */
        $category = $this->model->newQuery()->create($data);

        return $category;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Category $category, array $data): Category
    {
        $category->update($data);

        return $category;
    }

    public function delete(Category $category): void
    {
        $category->delete();
    }
}
