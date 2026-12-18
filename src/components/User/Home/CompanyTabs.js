import React, { useState } from 'react';
import { Modal as AppModal } from 'ui';
import { Layers } from 'lucide-react';
import { Chip, Button } from 'ui';
const MAX_VISIBLE_CATEGORIES = 5; // 設定最多顯示多少個分類

const TabsComponent = ({ categories, onCategorySelect, activeCategory }) => {
  const [showModal, setShowModal] = useState(false);

  const handleCategoryClick = (categoryId) => {
    onCategorySelect(categoryId); // 呼叫父組件的 callback，傳遞選擇的分類
  };

  const tabClass = 'justify-center whitespace-nowrap px-5 py-2.5';

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
      {categories.slice(0, MAX_VISIBLE_CATEGORIES).map((category) => (
        <Chip
          type="button"
          active={category.id === activeCategory}
          className={tabClass}
          key={category.id}
          onClick={() => handleCategoryClick(category.id)}
        >
          {category.title}
        </Chip>
      ))}
      {categories.length > MAX_VISIBLE_CATEGORIES && (
        <Chip
          type="button"
          className={tabClass}
          onClick={() => setShowModal(true)}
        >
          <Layers size={16} className="text-brand" />
          其他
        </Chip>
      )}

      {/* Modal to show all categories */}
      <AppModal
        show={showModal}
        onHide={() => setShowModal(false)}
        title="選擇分類"
        icon={<Layers size={20} />}
        size="sm"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {categories.map((category) => (
            <Button
              type="button"
              variant={category.id === activeCategory ? 'primary' : 'outline'}
              className="!h-auto w-full !whitespace-normal break-words px-4 py-3 text-center"
              key={category.id}
              onClick={() => {
                handleCategoryClick(category.id);
                setShowModal(false);
              }}
            >
              {category.title}
            </Button>
          ))}
        </div>
      </AppModal>
    </div>
  );
};

export default TabsComponent;
