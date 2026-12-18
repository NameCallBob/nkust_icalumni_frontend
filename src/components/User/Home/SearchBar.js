import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from 'ui';

const SearchBar = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigator = useNavigate()

  const handleSearchClick = () => {
    // 這裡是點擊搜尋按鈕時的邏輯
    navigator("/search" , {state:{
      type_id:null,search_text:searchTerm
    }})  };

  return (
    <div className="mb-3 w-full">
      <div className="flex items-stretch gap-2 rounded-card border border-line bg-surface p-1.5 shadow-soft transition-shadow focus-within:border-brand focus-within:shadow-lift sm:gap-3 sm:p-2">
        <div className="flex flex-1 items-center gap-2 pl-3 sm:gap-3 sm:pl-4">
          <Search className="h-5 w-5 shrink-0 text-fg-subtle" aria-hidden="true" />
          <input
            type="text"
            className="w-full min-w-0 border-0 bg-transparent py-2.5 text-base text-fg placeholder:text-fg-subtle focus:outline-none"
            placeholder="請輸入搜尋關鍵字"
            aria-label="Search"
            aria-describedby="button-addon1"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          type="button"
          id="button-addon1"
          onClick={handleSearchClick}
          shine
          className="h-auto shrink-0 px-5 py-2.5 sm:px-7 sm:text-base"
        >
          <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
          <span>搜尋</span>
        </Button>
      </div>
    </div>
  );
};

export default SearchBar;
