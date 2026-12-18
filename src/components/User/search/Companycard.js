// CompanyCard.jsx
import React from 'react';
import { BsBuilding, BsPerson, BsBriefcase, BsGeo, BsArrowRight } from "react-icons/bs";
import { handleImageError, getImageSrc } from '../../../utils/imageDefaults';
import { Card, Badge } from 'ui';

const CompanyCard = ({ company, onClick }) => {
  return (
    <Card
      padding="none"
      interactive
      onClick={onClick}
      className="flex h-full flex-col overflow-hidden"
    >
      {/* Company Image - 16:9 ratio */}
      <div className="relative shrink-0 bg-surface-muted pt-[56.25%]">
        <img
          src={getImageSrc(company.photo, 'company')}
          alt={company.name}
          className="absolute left-0 top-0 h-full w-full bg-surface-muted object-cover"
          onError={(e) => handleImageError(e, 'company')}
        />
        {company.industry_title && (
          <Badge variant="primary" className="absolute right-2.5 top-2.5">
            {company.industry_title}
          </Badge>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Company Name */}
        <h5 className="mb-2 flex items-center gap-1.5 text-[1.05rem] font-semibold text-fg">
          <BsBuilding className="shrink-0 text-brand" />
          {company.name}
        </h5>

        {/* Address */}
        {company.address && (
          <div className="mb-2 flex items-center gap-1 text-[0.8rem] text-fg-subtle">
            <BsGeo className="shrink-0" />
            <span>{company.address}</span>
          </div>
        )}

        {/* Description */}
        <p className="mb-3 line-clamp-2 flex-1 overflow-hidden text-sm leading-normal text-fg-muted">
          {company.description || company.products || '暫無公司描述'}
        </p>

        {/* Footer */}
        <div className="mt-auto border-t border-line pt-3">
          <div className={`flex items-center gap-1 text-sm text-fg-muted ${company.position ? 'mb-1' : 'mb-0'}`}>
            <BsPerson className="shrink-0" />
            <span>系友：{company.member_name}</span>
          </div>
          {company.position && (
            <div className="mb-2 flex items-center gap-1 text-sm text-fg-muted">
              <BsBriefcase className="shrink-0" />
              <span>職位：{company.position}</span>
            </div>
          )}
          <div className="mt-2 flex items-center gap-1 text-sm font-medium text-brand">
            了解更多
            <BsArrowRight className="shrink-0" />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CompanyCard;
