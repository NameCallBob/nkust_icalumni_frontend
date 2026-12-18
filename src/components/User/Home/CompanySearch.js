import React, { useState , useEffect} from 'react';
import TabsComponent from 'components/User/Home/CompanyTabs';
import CompanyListWithPagination, { CompanyListSkeleton } from 'components/User/Home/CompanyList';
import { Section } from 'components/common/ui';
import { Skeleton } from 'components/common/skeleton';

import Axios from 'common/Axios';

const CompanyTabsSearch = () => {

    // 行業別（用ID進行保存及查詢）
    const [selectedCategory, setSelectedCategory] = useState(1);
    // 結果
    const [categories,setCategories] = useState([])
    const [companies,setCompanies] = useState([])
    // loading（初始即為 true，首次渲染就顯示骨架，不會先閃出空內容）
    const [categoriesLoading,setCategoriesLoading] = useState(true)
    const [listLoading,setListLoading] = useState(true)

    // 導入所有行業別（只需一次）
    useEffect(() => {
      Axios().get('company/industry/all/')
        .then((res) => {
          setCategories(res.data)
        })
        .catch(() => {
          setCategories([])
        })
        .finally(() => setCategoriesLoading(false))
    },[])

    // 搜尋公司（首次 + 切換行業別時）
    useEffect(() => {
      // 前台公開查詢：company/search/ 為管理端專用（需登入），訪客須用 search_any/
      setListLoading(true)
      Axios().get('company/search_any/',{params:{
        "industry":selectedCategory
      }
      })
      .then((res) => {
        setCompanies(res.data.results || res.data || [])
      })
      .catch(() => {
        setCompanies([])
      })
      .finally(() => setListLoading(false))
    },[selectedCategory])

    return (
      <Section
        eyebrow="系友企業"
        title="系友企業探索"
        subtitle="依產業別瀏覽智慧商務系系友所經營與服務的企業，建立彼此交流與合作的橋樑。"
        center
        width="wide"
      >
        <div className="space-y-8">
          {/* 產業別分頁切換：載入中以同高度的膠囊骨架佔位（py-2.5 + 20px 行高 + 邊框 = 42px） */}
          <div className="rounded-2xl bg-base-100 ring-1 ring-base-200 shadow-sm p-2 sm:p-3">
            {categoriesLoading ? (
              <div
                className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
                role="status"
                aria-label="載入中"
                aria-busy="true"
              >
                {[88, 104, 80, 96, 72].map((w, i) => (
                  <Skeleton key={i} rounded="rounded-full" className="h-[42px]" style={{ width: w }} />
                ))}
              </div>
            ) : (
              <TabsComponent
                categories={categories}
                onCategorySelect={setSelectedCategory}
                activeCategory={selectedCategory} // 傳遞目前選中的類別
              />
            )}
          </div>

          {/* 企業列表 */}
          {listLoading ? (
            <CompanyListSkeleton />
          ) : (
            <CompanyListWithPagination
              companies={companies || []}
            />
          )}
        </div>
      </Section>
    );
  };

export default CompanyTabsSearch;
