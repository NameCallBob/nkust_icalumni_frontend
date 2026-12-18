import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Axios from "common/Axios";
import { handleImageError, getImageSrc, DEFAULT_IMAGES } from "../../../utils/imageDefaults";
import { Skeleton } from "components/common/skeleton";
import { Stagger, StaggerItem } from "components/common/Reveal";

const API_LIST = {
  最多點閱: "company/data/mostView/",
  最新上架: "company/data/newUpload/",
};
const MAX_ITEMS = 5;

/** 首頁精選榜單（最新上架 / 最多點閱）：緊湊清單，窄螢幕不會撐版。 */
const SimpleAutoCarousel = ({ title }) => {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setIsLoading(true);
    Axios()
      .get(API_LIST[title])
      .then((res) => setCompanies(Array.isArray(res.data) ? res.data : res.data?.results || []))
      .catch((error) => {
        console.error("Error fetching companies:", error);
        setCompanies([]);
      })
      .finally(() => setIsLoading(false));
  }, [title]);

  const items = companies.slice(0, MAX_ITEMS);

  return (
    <div>
      <h3 className="mb-4 text-xl font-bold tracking-tight text-base-content">{title}</h3>

      {isLoading ? (
        // 列數與每列結構（p-3 + 64px 圖）同真實項目，載入前後高度一致
        <div className="space-y-3" role="status" aria-label="載入中" aria-busy="true">
          {Array.from({ length: MAX_ITEMS }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-base-300/70 bg-white p-3" aria-hidden="true">
              <Skeleton rounded="rounded-xl" className="h-16 w-16 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
              </div>
              <Skeleton className="h-5 w-5 shrink-0" />
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <Stagger className="space-y-3" gap={0.07}>
          {items.map((company, idx) => {
            const photoUrl = company.photo
              ? `${process.env.REACT_APP_BASE_URL}${company.photo}`
              : DEFAULT_IMAGES.company;
            return (
              <StaggerItem key={`${company.member}-${idx}`}>
                <button
                  type="button"
                  onClick={() => navigate(`/alumni/${company.member}`)}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-base-300/70 bg-white p-3 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <img
                    loading="lazy"
                    src={getImageSrc(photoUrl, "company")}
                    alt={company.name || "公司"}
                    onError={(e) => handleImageError(e, "company")}
                    className="h-16 w-16 shrink-0 rounded-xl bg-base-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-base-content transition-colors group-hover:text-primary">
                      {company.name || "未命名公司"}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-base-content/60">
                      {company.member_name || "未提供"}
                      <span className="mx-1.5 text-base-content/25">/</span>
                      {company.graduate_grade ? `${company.graduate_grade}級` : "未提供"}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-base-content/30 transition-all group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                </button>
              </StaggerItem>
            );
          })}
        </Stagger>
      ) : (
        <p className="rounded-2xl bg-base-200 px-4 py-8 text-center text-sm text-base-content/60">暫無{title}資料</p>
      )}
    </div>
  );
};

export default SimpleAutoCarousel;
