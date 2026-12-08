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
}