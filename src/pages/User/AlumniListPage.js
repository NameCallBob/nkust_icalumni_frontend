import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronRight, ChevronLeft, ChevronsLeft, ChevronsRight } from 'lucide-react';
import Axios from 'common/Axios';
import FeaturedAlumni from 'components/User/alumni/FeaturedAlumni';
import { Button, Card, Badge, EmptyState, Input, Chip, Tabs, Tab, Alert, PageGroup, PageButton, Skeleton, SkeletonCards, PageHero } from 'ui';
import SEO from 'SEO';
import { debounce } from 'lodash';
import { handleImageError, getImageSrc } from '../../utils/imageDefaults';

const AlumniListPage = () => {
    const [parentKey, setParentKey] = useState('級別');
    const [childKey, setChildKey] = useState('全部');  // 級別預設為 '全部'
    const [childOptions, setChildOptions] = useState([]);
    const [alumniList, setAlumniList] = useState([]);
    const [featured, setFeaturedAlumni] = useState([]);
    const [featuredSchool, setFeaturedSchoolAlumni] = useState([]); // 傑出校友
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [emptyResult, setEmptyResult] = useState(false);

    // 分頁相關
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(6); // 每頁顯示6筆資料
    const [totalPages, setTotalPages] = useState(1);

    // UI 相關狀態
    const [isSearching, setIsSearching] = useState(false);
    const [showFilterInfo, setShowFilterInfo] = useState(false);

    // 切換父級 Tabs 時
    const handleParentKeyChange = async (key) => {
        setParentKey(key);
        await fetchChildOptions(key);
        handleChildKeyChange(key === '級別' ? '全部' : 'all');
    };

    // 2. 修改 handleChildKeyChange 函數以處理職位"全部"的情況
    const handleChildKeyChange = (key) => {
        setError(null);
        setChildKey(key);
        setCurrentPage(1); // 重置分頁

        fetchAlumniList_normal(parentKey, key);
    };


    // 1. 修改 fetchChildOptions 函數
    const fetchChildOptions = (key) => {
        setLoading(true);
        setError(null);
        const endpoint = key === '級別' ? 'member/graduate/unique-grades/' : 'member/position/get-all/';

        Axios().get(endpoint)
            .then((res) => {
                let normalizedOptions = [];
                if (key === '級別') {
                    normalizedOptions = ['全部', ...res.data].map(grade => ({
                        value: grade,
                        label: grade === '全部' ? '全部' : `${grade}級`
                    }));
                } else {
                    normalizedOptions = [{ value: 'all', label: '全部' }];
                    if (res.data && Array.isArray(res.data)) {
                        const positions = res.data.map(pos => {
                            const id = pos.id || pos.pk;
                            const title = pos.title || pos.name || '未知職位';
                            return { value: String(id), label: title };
                        }).filter(pos => pos.value); // 過濾掉無效ID的職位
                        normalizedOptions.push(...positions);
                    }
                }
                setChildOptions(normalizedOptions);
                setEmptyResult(false);
            })
            .catch((error) => {
                setError(`無法獲取${key === '級別' ? '級別' : '職位'}資料，請稍後再試。`);
                setChildOptions([]);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // 從後端獲取系友資料 (具備錯誤處理與空結果處理)
    const fetchAlumniList_normal = (parent, child) => {
        setLoading(true);
        setError(null);
        setEmptyResult(false);
        const endpoint = parent === '級別' ? 'member/any/get-by-grade/' : 'member/any/get-by-position/';

        // 構建查詢參數
        let params = {
            page: currentPage,
            page_size: itemsPerPage
        };

        if (parent === '級別') {
            if (child && child !== '全部') {
                params.grade = child;
            }
        } else { // 職位
            if (child && child !== 'all') {
                params.position = child;
            }
        }

        Axios().get(endpoint, { params })
            .then((res) => {
                if (res.data && Array.isArray(res.data)) {
                    setAlumniList(res.data);
                    setTotalPages(Math.ceil(res.data.length / itemsPerPage));
                    setEmptyResult(res.data.length === 0);
                } else if (res.data && res.data.results) {
                    // 處理分頁 API 回傳格式
                    setAlumniList(res.data.results);
                    setTotalPages(Math.ceil(res.data.count / itemsPerPage));
                    setEmptyResult(res.data.results.length === 0);
                } else {
                    setAlumniList([]);
                    setEmptyResult(true);
                }
            })
            .catch((error) => {
                setError('獲取系友資料時發生錯誤，請稍後再試。');
                setAlumniList([]);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // 獲取傑出系友資料
    const fetchAlumniList_outstanding = () => {
        setLoading(true);
        // 同時獲取傑出校友和傑出系友
        const schoolAlumniPromise = Axios().get('member/school-outstanding-alumni/featured/')
            .then(res => res.data.results || [])
            .catch(err => {
                // console.error('Error fetching school outstanding alumni:', err);
                return []; // Return empty array on failure
            });

        const departmentAlumniPromise = Axios().get('member/outstanding-alumni/featured/')
            .then(res => res.data.results || [])
            .catch(err => {
                // console.error('Error fetching department outstanding alumni:', err);
                return []; // Return empty array on failure
            });

        Promise.all([
            schoolAlumniPromise,
            departmentAlumniPromise
        ])
            .then(([schoolAlumni, departmentAlumni]) => {
                setFeaturedSchoolAlumni(schoolAlumni);
                setFeaturedAlumni(departmentAlumni);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // 防抖處理的搜索功能
    const debouncedSearch = debounce(() => {
        performSearch();
    }, 500);

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        if (e.target.value.length === 0) {
            setIsSearching(false);
            fetchAlumniList_normal(parentKey, childKey);
        }
    };

    const performSearch = () => {
        setLoading(true);
        setError(null);
        setEmptyResult(false);
        // 確保中文搜尋參數被正確編碼
        const searchTerm = searchQuery.trim();

        Axios().get("member/any/alumni-search/", {
            params: {
                q: searchTerm,
                page: currentPage,
                page_size: itemsPerPage
            }
        })
            .then((res) => {
                if (res.data && Array.isArray(res.data)) {
                    setAlumniList(res.data);
                    setTotalPages(Math.ceil(res.data.length / itemsPerPage));
                    setEmptyResult(res.data.length === 0);
                } else if (res.data && res.data.results) {
                    setAlumniList(res.data.results);
                    setTotalPages(Math.ceil(res.data.count / itemsPerPage));
                    setEmptyResult(res.data.results.length === 0);
                } else {
                    setAlumniList([]);
                    setEmptyResult(true);
                }
            })
            .catch((error) => {
                // console.error('Error fetching search results:', error);
                setError('搜尋時發生錯誤，請稍後再試。');
                setAlumniList([]);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            setIsSearching(true);
            performSearch();
        } else {
            setIsSearching(false);
            fetchAlumniList_normal(parentKey, childKey);
        }
    };

    // 處理分頁切換
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);

        // 滾動到系友列表區塊的頂部
        setTimeout(() => {
            const alumniGridSection = document.querySelector('.alumni-grid-section');
            if (alumniGridSection) {
                const rect = alumniGridSection.getBoundingClientRect();
                const scrollTop = window.pageYOffset + rect.top - 100; // 預留 100px 的空間
                window.scrollTo({
                    top: scrollTop,
                    behavior: 'smooth'
                });
            }
        }, 100);

        if (isSearching) {
            performSearch();
        } else {
            fetchAlumniList_normal(parentKey, childKey);
        }
    };

    const handleEnterPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch();
        }
    };

    const resetSearch = () => {
        setSearchQuery('');
        setIsSearching(false);
        fetchAlumniList_normal(parentKey, childKey);
    };

    const toggleFilterInfo = () => {
        setShowFilterInfo(!showFilterInfo);
    };

    // 初始化數據
    useEffect(() => {
        setLoading(true);
        setError(null);

        const fetchInitialData = async () => {
            try {
                await fetchChildOptions(parentKey);
                await fetchAlumniList_normal(parentKey, childKey);
                await fetchAlumniList_outstanding();
            } catch (error) {
                // console.error('Error fetching initial data:', error);
                setError('獲取初始資料時發生錯誤，請重新整理頁面。');
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    return (
        <div className="min-h-screen bg-surface">
            <SEO
                main={false}
                title="系友列表 | 智慧商務系友會"
                description="瀏覽智慧商務系友會成員名單，發現更多聯繫機會與合作夥伴。"
                keywords={["智慧商務", "系友列表", "成員", "校友"]}
            />

            <PageHero
                eyebrow="智慧商務系友會"
                title="系友名錄"
                subtitle="探索並連結我們出色的校友網絡"
            />

            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">

                {/* 傑出校友區塊 */}
                {featuredSchool && featuredSchool.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="rounded-card border border-line border-l-4 border-l-brand bg-brand-soft/40 p-6 sm:p-9 shadow-soft"
                    >
                        <div className="mb-7 flex items-center gap-3">
                            <div>
                                <h2 className="font-serif text-xl sm:text-2xl font-bold text-fg tracking-tight">傑出校友</h2>
                                <div className="mt-1 h-0.5 w-10 rounded-chip bg-brand/60" />
                            </div>
                        </div>
                        <FeaturedAlumni featuredAlumni={featuredSchool} watermark="校友" />
                    </motion.div>
                )}

                {/* 傑出系友區塊 */}
                {featured && featured.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="rounded-card border border-line border-l-4 border-l-brand bg-brand-soft/40 p-6 sm:p-9 shadow-soft"
                    >
                        <div className="mb-7 flex items-center gap-3">
                            <div>
                                <h2 className="font-serif text-xl sm:text-2xl font-bold text-fg tracking-tight">傑出系友</h2>
                                <div className="mt-1 h-0.5 w-10 rounded-chip bg-brand/60" />
                            </div>
                        </div>
                        <FeaturedAlumni featuredAlumni={featured} watermark="系友" />
                    </motion.div>
                )}

                {/* 搜尋與篩選區塊 */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                >
                    <Card padding="lg">
                        <div className="mb-5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <h3 className="font-serif text-lg sm:text-xl font-bold text-fg">尋找系友</h3>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-brand"
                                onClick={toggleFilterInfo}
                            >
                                篩選說明
                            </Button>
                        </div>

                        {showFilterInfo && (
                            <Alert variant="info" className="mb-5 leading-relaxed" role="alert">
                                您可以透過「級別」查看不同屆別的系友，或透過「職位」篩選特定職務的系友。
                                也可以直接在搜尋框中輸入關鍵字，查找特定系友、公司或專長。
                            </Alert>
                        )}

                        {/* 搜尋框 */}
                        <form className="mb-6" onKeyDown={handleEnterPress}>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-subtle" />
                                <Input
                                    type="text"
                                    placeholder="搜尋系友、公司、專長、產品..."
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    size="lg" className="pl-12 pr-24"
                                />
                                {isSearching && searchQuery && (
                                    <Button
                                        type="button"
                                        variant="soft"
                                        size="sm"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2"
                                        onClick={resetSearch}
                                    >
                                        重置
                                    </Button>
                                )}
                            </div>
                        </form>

                        {/* 父級 Tabs */}
                        <Tabs className="mb-5" role="tablist">
                            <Tab
                                type="button"
                                role="tab"
                                active={parentKey === '級別'}
                                className="sm:px-5"
                                onClick={() => handleParentKeyChange('級別')}
                            >
                                級別
                            </Tab>
                            <Tab
                                type="button"
                                role="tab"
                                active={parentKey === '職位'}
                                className="sm:px-5"
                                onClick={() => handleParentKeyChange('職位')}
                            >
                                職位
                            </Tab>
                        </Tabs>

                        {/* 子級 Tabs */}
                        {loading && !alumniList.length ? (
                            <div className="flex flex-wrap gap-2" role="status" aria-label="載入中" aria-busy="true">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <Skeleton key={i} rounded="rounded-chip" className="h-8 w-20" />
                                ))}
                            </div>
                        ) : error ? (
                            <Alert variant="error" className="items-center" role="alert">
                                {error}
                            </Alert>
                        ) : (
                            <div className="flex flex-wrap gap-2" role="tablist">
                                {childOptions.map((option) => (
                                    <Chip
                                        type="button"
                                        role="tab"
                                        key={option.value}
                                        active={childKey === option.value}
                                        onClick={() => handleChildKeyChange(option.value)}
                                    >
                                        {option.label}
                                    </Chip>
                                ))}
                            </div>
                        )}
                    </Card>
                </motion.div>

                {/* 系友列表區塊 */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="alumni-grid-section"
                >
                    {isSearching && (
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                            <Badge variant="primary" className="text-sm">
                                搜尋：「{searchQuery}」{alumniList.length > 0 ? ` · ${alumniList.length} 位系友` : ''}
                            </Badge>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetSearch}
                            >
                                清除搜尋
                            </Button>
                        </div>
                    )}

                    {loading ? (
                        <SkeletonCards count={6} lines={3} />
                    ) : error ? (
                        <Alert variant="error" className="items-center" role="alert">
                            {error}
                        </Alert>
                    ) : emptyResult ? (
                        <Card padding="lg">
                            <EmptyState
                                title="沒有找到符合條件的系友"
                                description="請嘗試其他搜尋條件或篩選方式"
                                action={isSearching ? (
                                    <Button variant="primary" onClick={resetSearch}>
                                        查看所有系友
                                    </Button>
                                ) : null}
                            />
                        </Card>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {alumniList.map((alumni) => (
                                    <motion.div
                                        key={alumni.id}
                                        whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                        className="h-full"
                                    >
                                        <Card
                                            hover
                                            padding="none"
                                            className="group h-full cursor-pointer overflow-hidden"
                                            onClick={() => window.location.href = `/alumni/${alumni.id}`}
                                        >
                                            <div className="flex h-full">
                                                <div className="relative w-2/5 shrink-0 overflow-hidden bg-surface-sunken">
                                                    <div className="aspect-[3/4] h-full w-full">
                                                        <img
                                                            src={getImageSrc(alumni.photo ? process.env.REACT_APP_BASE_URL + alumni.photo : null, 'avatar')}
                                                            alt={alumni.name}
                                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 bg-surface-muted"
                                                            onError={(e) => handleImageError(e, 'avatar')}
                                                        />
                                                    </div>
                                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-fg/10 to-transparent" />
                                                </div>
                                                <div className="flex w-3/5 flex-col p-4 sm:p-5">
                                                    <h3 className="font-serif text-base sm:text-lg font-bold text-fg truncate">
                                                        {alumni.name || '未提供姓名'}
                                                    </h3>
                                                    <p className="mt-1 text-sm text-brand font-medium line-clamp-2">
                                                        {(() => {
                                                            if (!alumni.position) {
                                                                return '職位未提供';
                                                            }
                                                            if (typeof alumni.position === 'string') {
                                                                return alumni.position;
                                                            }
                                                            if (typeof alumni.position === 'object' && alumni.position !== null) {
                                                                return String(alumni.position.title || alumni.position.name || '職位未提供');
                                                            }
                                                            return '職位未提供';
                                                        })()}
                                                    </p>
                                                    <div className="mt-2">
                                                        <Badge variant="secondary">
                                                            {alumni.graduate && alumni.graduate.grade ? `${alumni.graduate.grade}級` : '級別未提供'}
                                                        </Badge>
                                                    </div>
                                                    {alumni.company && (
                                                        <div className="mt-2 flex items-center gap-1.5 text-xs text-fg-muted">
                                                            <span className="truncate">{alumni.company}</span>
                                                        </div>
                                                    )}
                                                    <div className="mt-auto pt-3 flex items-center gap-1 text-sm font-semibold text-brand transition group-hover:gap-2">
                                                        查看介紹
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>

                            {/* 分頁按鈕 */}
                            {totalPages > 1 && (
                                <PageGroup className="mt-10 w-full">
                                    <PageButton
                                        type="button"
                                        onClick={() => handlePageChange(1)}
                                        disabled={currentPage === 1}
                                        aria-label="第一頁"
                                    >
                                        <ChevronsLeft className="h-4 w-4" />
                                    </PageButton>
                                    <PageButton
                                        type="button"
                                        onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                        disabled={currentPage === 1}
                                        aria-label="上一頁"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </PageButton>

                                    {[...Array(totalPages)].map((_, index) => {
                                        const pageNumber = index + 1;
                                        // 只顯示當前頁附近的頁碼
                                        if (
                                            pageNumber === 1 ||
                                            pageNumber === totalPages ||
                                            (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                                        ) {
                                            return (
                                                <PageButton
                                                    type="button"
                                                    key={pageNumber}
                                                    active={pageNumber === currentPage}
                                                    onClick={() => handlePageChange(pageNumber)}
                                                >
                                                    {pageNumber}
                                                </PageButton>
                                            );
                                        } else if (
                                            (pageNumber === currentPage - 2 && currentPage > 3) ||
                                            (pageNumber === currentPage + 2 && currentPage < totalPages - 2)
                                        ) {
                                            return (
                                                <PageButton
                                                    type="button"
                                                    key={`ellipsis-${pageNumber}`}
                                                    disabled
                                                >
                                                    …
                                                </PageButton>
                                            );
                                        }
                                        return null;
                                    })}

                                    <PageButton
                                        type="button"
                                        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                        disabled={currentPage === totalPages}
                                        aria-label="下一頁"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </PageButton>
                                    <PageButton
                                        type="button"
                                        onClick={() => handlePageChange(totalPages)}
                                        disabled={currentPage === totalPages}
                                        aria-label="最後一頁"
                                    >
                                        <ChevronsRight className="h-4 w-4" />
                                    </PageButton>
                                </PageGroup>
                            )}
                        </>
                    )}
                </motion.div>

            </div>
        </div>
    );
};

export default AlumniListPage;
