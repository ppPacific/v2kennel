import Link from 'next/link';
import { db } from '@/lib/prisma';


const PAGE_SIZE = 12; // Divisible by 1, 2, 3, and 4 columns

type PageProps = {
    searchParams: Promise<{ page?: string }>;
};

export default async function DogsPage({ searchParams }: PageProps) {
    const { page: pageParam } = await searchParams;
    const currentPage = Math.max(1, Number(pageParam) || 1);
    const offset = (currentPage - 1) * PAGE_SIZE;

    const [dogs, totalDogs] = await Promise.all([
        db.orm.public.Dog.orderBy((d) => d.createdAt.desc())
            .limit(PAGE_SIZE)
            .offset(offset)
            .all(),
        db.orm.public.Dog.count(),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalDogs / PAGE_SIZE));

    return (
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            {/* Page Header */}
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                        Meet Our Dogs
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 sm:text-base">
                        Showing {dogs.length} of {totalDogs} {totalDogs === 1 ? 'dog' : 'dogs'} looking for a home.
                    </p>
                </div>
                {totalPages > 1 && (
                    <p className="text-sm font-medium text-gray-500">
                        Page {currentPage} of {totalPages}
                    </p>
                )}
            </div>

            {/* Empty State */}
            {dogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
                    <p className="text-lg font-medium text-gray-900">No dogs found on this page</p>
                    {currentPage > 1 && (
                        <Link
                            href="/dogs?page=1"
                            className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                        >
                            Back to Page 1
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    {/* Responsive Card Grid */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {dogs.map((dog) => (
                            <Link
                                key={dog.id}
                                href={`/dogs/${dog.slug}`}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                                    <img
                                        src={dog.imageUrl || '/placeholder-dog.jpg'}
                                        alt={dog.name}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    {dog.status && (
                                        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-800 backdrop-blur-sm">
                      {dog.status}
                    </span>
                                    )}
                                </div>

                                <div className="flex flex-1 flex-col justify-between p-5">
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <h2 className="truncate text-lg font-bold text-gray-900 group-hover:text-amber-600">
                                                {dog.name}
                                            </h2>
                                            {dog.gender && (
                                                <span className="shrink-0 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                          {dog.gender}
                        </span>
                                            )}
                                        </div>

                                        <p className="mt-1 truncate text-sm text-gray-600">
                                            {dog.breed || 'Mixed Breed'}
                                            {dog.age ? ` • ${dog.age}` : ''}
                                        </p>

                                        {dog.description && (
                                            <p className="mt-3 line-clamp-2 text-sm text-gray-500">
                                                {dog.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs font-medium text-amber-600">
                                        <span>View profile</span>
                                        <span className="transition-transform group-hover:translate-x-1">→</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-12 flex flex-wrap items-center justify-center gap-2"
                        >
                            {/* Previous Button */}
                            <Link
                                href={`/dogs?page=${currentPage - 1}`}
                                aria-disabled={currentPage <= 1}
                                className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                                    currentPage <= 1
                                        ? 'pointer-events-none border-gray-200 text-gray-300'
                                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                ← Previous
                            </Link>

                            {/* Page Numbers */}
                            <div className="flex items-center gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                                    const isActive = pageNum === currentPage;
                                    return (
                                        <Link
                                            key={pageNum}
                                            href={`/dogs?page=${pageNum}`}
                                            aria-current={isActive ? 'page' : undefined}
                                            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition ${
                                                isActive
                                                    ? 'bg-amber-600 text-white shadow-sm'
                                                    : 'text-gray-700 hover:bg-gray-100'
                                            }`}
                                        >
                                            {pageNum}
                                        </Link>
                                    );
                                })}
                            </div>

                            {/* Next Button */}
                            <Link
                                href={`/dogs?page=${currentPage + 1}`}
                                aria-disabled={currentPage >= totalPages}
                                className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                                    currentPage >= totalPages
                                        ? 'pointer-events-none border-gray-200 text-gray-300'
                                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                Next →
                            </Link>
                        </nav>
                    )}
                </>
            )}
        </main>
    );
}
