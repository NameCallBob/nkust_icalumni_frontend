import React from 'react';
import { Search } from 'lucide-react';
import { Input } from 'ui';

function SearchBar({ onSearch }) {
    const handleSearchChange = (e) => {
        onSearch(e.target.value);
    };

    return (
        <form
            onSubmit={(e) => e.preventDefault()}
            className="w-full"
            role="search"
        >
            <div className="relative w-full sm:w-80">
                <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                    aria-hidden="true"
                />
                <Input
                    type="text"
                    className="w-full pl-10 pr-4"
                    placeholder="搜尋產品..."
                    onChange={handleSearchChange}
                    aria-label="搜尋產品"
                />
            </div>
        </form>
    );
}

export default SearchBar;
