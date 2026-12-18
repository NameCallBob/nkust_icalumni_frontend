import React, { useState } from "react";
import { handleImageError, getImageSrc } from '../../../utils/imageDefaults';
import { Button, Badge, Card } from 'ui';
import { GraduationCap, ArrowRight } from 'lucide-react';

const CompanyCard = ({ company }) => {
    // 使用狀態追蹤卡片是否被懸停
    const [isHovered, setIsHovered] = useState(false);

    return (
        <Card
            padding="none"
            hover
            className="group relative flex h-full w-full flex-col overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            aria-label={`${company.name}公司卡片`}
        >
            {/* 校友標籤 */}
            {company.alumni && (
                <div className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-chip bg-surface/95 px-3 py-1 text-xs font-semibold text-brand shadow-soft ring-1 ring-line backdrop-blur transition-transform duration-300 group-hover:scale-105">
                    <GraduationCap className="h-3.5 w-3.5 text-brand" />
                    <span className="max-w-[120px] truncate">{company.alumni}</span>
                </div>
            )}

            {/* 公司圖片 */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
                <img
                    src={getImageSrc(company.imageUrl, 'company')}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    alt={`${company.name}公司圖片`}
                    onError={(e) => handleImageError(e, 'company')}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-fg/15 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col p-5">
                {/* 公司名稱 */}
                <h5 className="font-serif text-lg font-semibold leading-snug text-fg transition-colors duration-300 group-hover:text-brand line-clamp-1">
                    {company.name}
                </h5>

                {/* 公司描述 */}
                <p className="mt-2 text-sm leading-relaxed text-fg-muted line-clamp-3">
                    {company.description}
                </p>

                {/* 產品信息 */}
                <p className="mt-3 text-sm text-fg-muted line-clamp-1">
                    <span className="font-medium text-fg">產品製作：</span>
                    {company.product}
                </p>

                {/* 按鈕區域 */}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <Badge variant="primary">
                        {company.category || "企業"}
                    </Badge>
                    <Button
                        variant="primary"
                        size="sm"
                        className="gap-1"
                        aria-label={`瞭解更多關於${company.name}的信息`}
                    >
                        瞭解更多
                        <ArrowRight className={`h-4 w-4 transition-transform duration-300 ${isHovered ? 'translate-x-0.5' : ''}`} />
                    </Button>
                </div>
            </div>
        </Card>
    );
};

export default CompanyCard;
