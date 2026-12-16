import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, ChevronUp, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { NoticeBanner, type Notice } from '@/components/shared/NoticeBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Tabs } from '@/components/ui/Tabs';
import { Textarea } from '@/components/ui/Textarea';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, type MockCategory } from '@/data/mockData';
import { categorySchema, type CategoryFormValues } from './schemas';

type CategoriesTab = 'listing' | 'add';

export function CategoriesPage() {
  const [categories, setCategories] = useState<MockCategory[]>(INITIAL_CATEGORIES);
  const [activeTab, setActiveTab] = useState<CategoriesTab>('listing');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<MockCategory | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<MockCategory | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const addForm = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '' },
  });

  const editForm = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '' },
  });

  const getProductCount = (categoryId: string) =>
    INITIAL_PRODUCTS.filter((p) => p.categoryId === categoryId).length;

  const handleToggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleOpenEdit = (category: MockCategory) => {
    setEditingCategory(category);
    editForm.reset({
      name: category.name,
      description: category.description,
    });
  };

  const handleAddSubmit = addForm.handleSubmit((values) => {
    const newCategory: MockCategory = {
      id: `cat-${categories.length + 1}`,
      name: values.name.trim(),
      description: values.description?.trim() || '',
    };
    setCategories((prev) => [newCategory, ...prev]);
    addForm.reset();
    setActiveTab('listing');
    setNotice({ type: 'success', message: `Preview: "${newCategory.name}" category added.` });
  });

  const handleEditSubmit = editForm.handleSubmit((values) => {
    if (!editingCategory) return;
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === editingCategory.id
          ? {
              ...cat,
              name: values.name.trim(),
              description: values.description?.trim() || '',
            }
          : cat,
      ),
    );
    setEditingCategory(null);
    setNotice({ type: 'success', message: 'Preview: Category updated.' });
  });

  const handleDeleteConfirm = () => {
    if (!deletingCategory) return;
    setCategories((prev) => prev.filter((cat) => cat.id !== deletingCategory.id));
    if (expandedId === deletingCategory.id) {
      setExpandedId(null);
    }
    setDeletingCategory(null);
    setNotice({
      type: 'success',
      message: 'Preview: Category deleted. Associated products were preserved.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize your products into clear categories."
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        ariaLabel="Categories sections"
        items={[
          { id: 'listing', label: 'Category Listing' },
          { id: 'add', label: 'Add Category', icon: <Plus className="h-4 w-4" /> },
        ]}
      />

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === 'listing' ? (
        <section className="space-y-2.5" aria-label="Category Listing">
          {categories.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="h-8 w-8" />}
              title="No categories added yet"
              description="Switch to Add Category to create your first category."
            />
          ) : (
            categories.map((category) => {
              const isExpanded = expandedId === category.id;

              return (
                <Card key={category.id} className="overflow-hidden transition-shadow hover:shadow-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleExpand(category.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#2563EB]/30"
                  >
                    <span className="text-sm font-medium text-[#0F172A]">{category.name}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" />
                    )}
                  </button>

                  <div
                    className={`grid transition-all duration-200 ease-in-out ${
                      isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#E2E8F0] px-5 py-4">
                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-medium text-[#64748B]">Category Name</dt>
                            <dd className="mt-0.5 font-medium text-[#0F172A]">{category.name}</dd>
                          </div>
                          <div>
                            <dt className="text-xs font-medium text-[#64748B]">
                              Associated Products
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#0F172A]">
                              {getProductCount(category.id)}
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-xs font-medium text-[#64748B]">Description</dt>
                            <dd className="mt-0.5 text-[#475569]">
                              {category.description || 'No description provided.'}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-5 flex flex-wrap justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEdit(category)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit Category
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingCategory(category)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Category
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </section>
      ) : (
        <Card className="p-6">
          <h2 className="text-base font-semibold text-[#0F172A]">Add New Category</h2>
          <p className="mt-1 text-[13px] text-[#475569]">
            Create a category to group related products.
          </p>

          <form onSubmit={handleAddSubmit} className="mt-6 space-y-5" noValidate>
            <Input
              label="Category Name"
              required
              {...addForm.register('name')}
              placeholder="e.g., Household Cleaning"
              error={addForm.formState.errors.name?.message}
            />

            <Textarea
              label="Category Description (optional)"
              rows={3}
              {...addForm.register('description')}
              placeholder="Brief description of this category..."
              error={addForm.formState.errors.description?.message}
            />

            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  addForm.reset();
                  setActiveTab('listing');
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Save Category</Button>
            </div>
          </form>
        </Card>
      )}

      <Dialog
        open={Boolean(editingCategory)}
        title="Edit Category"
        onClose={() => setEditingCategory(null)}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4" noValidate>
          <Input
            label="Category Name"
            required
            {...editForm.register('name')}
            error={editForm.formState.errors.name?.message}
          />
          <Textarea
            label="Category Description"
            rows={3}
            {...editForm.register('description')}
            error={editForm.formState.errors.description?.message}
          />
          <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="outline" onClick={() => setEditingCategory(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Delete Category"
        description={`Are you sure you want to delete "${deletingCategory?.name ?? ''}"? Associated products will remain intact without a category.`}
        confirmLabel="Delete Category"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingCategory(null)}
      />
    </div>
  );
}
