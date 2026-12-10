import { useEffect, useState } from "react";


interface MovieDTO {
    id: number;
    title: string;
    genre: string;
    releaseYear: number;
    rating: number;
}

interface PaginatedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    pageNumber: number;
}

export default function MoviesForScale() {
    // server driven state controls
    const [movies, setMovies] = useState<MovieDTO[]>([]);
    const [totalElements, setTotalElements] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);

    // query params tracked by frontend
    const [page, setPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [debouncedQuery, setDebouncedQuery] = useState<string>('');

    // network lifecycle states
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // debounce input so we dont hit the 500k DB table on every keystroke
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(searchQuery);
            setPage(1); // reset to page 1 whenever a new search query is submitted
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);


    // Server-Side Fetch Effect: Fires whenever page, pageSize, or debouncedQuery changes
    useEffect(() => {
        // AbortController prevents race conditions if user clicks next page rapidly
        const controller = new AbortController();

        const fetchPaginatedMovies = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // Safely construct query params: /api/v1/movies?page=1&size=20&search=matrix
                const params = new URLSearchParams({
                    page: String(page),
                    size: String(pageSize),
                    ...(debouncedQuery.trim() && { search: debouncedQuery.trim() })
                });

                const response = await fetch(`/api/v1/movies?${params.toString()}`, { signal:  controller.signal });

                if(!response.ok) {
                    throw new Error(`Server responded with status: ${response.status}`);
                }

                const data: PaginatedResponse<MovieDTO> = await response.json();
                setMovies(data.content);
                setTotalElements(data.totalElements);
                setTotalPages(data.totalPages);

            } catch (err: unknown) {
                // Ignore abort errors caused by intentional request cancellation
                if(err instanceof DOMException && err.name === "AbortError") return;

                setError(err instanceof Error ? err.message : "Failed to load movies.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchPaginatedMovies();

        // Cleanup cancels the in-flight HTTP request on unmount or dependency change
        return () => controller.abort();
    }, [page, pageSize, debouncedQuery])
}