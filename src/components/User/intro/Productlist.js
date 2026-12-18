import React, { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination as SwiperPagination } from "swiper/modules";
import { Modal, Button, Card, Tabs, Tab, Badge, PageGroup, PageButton, SkeletonCards } from "ui";
import Axios from "common/Axios";
import searchImage from "assets/searching.png"
const ProductDisplay = ({ memberId }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [fadeIn, setFadeIn] = useState(false);
  const itemsPerPage = 3;

  const fetchProducts = (category) => {
    // 清除現有產品並重置動畫狀態
    setIsLoadingProducts(true);
    setFadeIn(false);
    setProducts([]);

    const params = {
      member_id: memberId,
      category: category !== "All" ? category : undefined,
    };

    Axios()
      .get("product/data/member/", { params })
      .then((response) => {
        const transformedData = response.data.map((item) => {
          const sortedImages = item.images.sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0));

          // 確保 category 是字串，如果是物件則取其 name 屬性
          let categoryName = "";
          if (typeof item.category === 'object' && item.category !== null) {
            categoryName = item.category.name || item.category.id || "未分類";
          } else if (typeof item.category === 'string' || typeof item.category === 'number') {
            categoryName = String(item.category);
          } else {
            categoryName = "未分類";
          }

          return {
            name: item.name,
            photos: sortedImages.map((image) => image.image),
            tags: [categoryName], // 只保留類別名稱，不加前綴
            description: item.description,
            price: 0,
          };
        });

        setProducts(transformedData);
        setIsLoadingProducts(false);

        // 觸發淡入動畫
        setTimeout(() => {
          setFadeIn(true);
        }, 50);
      })
      .catch((error) => {
        console.error("Error fetching products:", error);
        setIsLoadingProducts(false);
      });
  };

  const fetchCategories = () => {
    Axios()
      .get("product/categories/", { params: { member_id: memberId } })
      .then((response) => {
        setCategories(response.data.results);
      })
      .catch((error) => console.error("Error fetching categories:", error));
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts("All");
  }, [memberId]);

  const handleTabSelect = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    // 先清除產品，確保動畫能重新觸發
    setProducts([]);
    setFadeIn(false);
    setIsLoadingProducts(true);
    // 短暫延遲後再載入新產品
    setTimeout(() => {
      fetchProducts(tab);
    }, 100);
  };

  const handleModalShow = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };
  const handleModalClose = () => setShowModal(false);

  const totalPages = Math.ceil(products.length / itemsPerPage);
  const paginatedProducts = products.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="container mx-auto px-4 mt-4">
      <style>{`@keyframes fadeInUp { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } } @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }`}</style>
      {/* 分類標籤列 */}
      <Tabs className="mb-4">
        <Tab
          type="button"
          active={activeTab === "All"}
          onClick={() => handleTabSelect("All")}
        >
          所有商品
        </Tab>
        {categories.map((category) => (
          <Tab
            type="button"
            key={category.id}
            active={activeTab === category.id}
            onClick={() => handleTabSelect(category.id)}
          >
            {category.name}
          </Tab>
        ))}
      </Tabs>

      {isLoadingProducts ? (
        <SkeletonCards count={3} lines={1} className="grid gap-4 sm:grid-cols-2 md:grid-cols-3" />
      ) : (
      <div className={`grid grid-cols-12 gap-4 transition-all duration-slow ease-in-out ${fadeIn ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}>
      {paginatedProducts.length > 0 ? (
    paginatedProducts.map((product) => (
      <div className="col-span-12 sm:col-span-6 md:col-span-4" key={product.name}>
        <Card
          padding="none"
          interactive
          className="flex flex-col overflow-hidden"
          onClick={() => handleModalShow(product)}
          style={{
            animation: fadeIn ? 'fadeInUp 0.6s ease-in-out' : 'none',
            animationDelay: `${paginatedProducts.indexOf(product) * 0.1}s`,
            animationFillMode: 'both'
          }}
        >
          <Swiper
            modules={[SwiperPagination]}
            pagination={{ clickable: true }}
            className="w-full"
          >
            {product.photos.map((photo, index) => (
              <SwiperSlide key={index}>
                <img
                  style={{
                    width: "300px", // 固定寬度
                    height: "200px", // 固定高度
                    objectFit: "cover", // 防止圖片變形
                  }}
                  className="block w-full"
                  src={process.env.REACT_APP_BASE_URL + photo}
                  alt={`Product Image ${index + 1}`}
                />
              </SwiperSlide>
            ))}
          </Swiper>
          <div className="flex flex-col gap-2 p-8">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-fg">{product.name}</h2>
            {product.tags && product.tags.length > 0 && (
              <div className="mt-2">
                {product.tags.map((tag, tagIndex) => (
                  <Badge
                    key={tagIndex}
                    variant="secondary"
                    className="mr-1"
                    style={{
                      animation: fadeIn ? 'fadeIn 0.8s ease-in-out' : 'none',
                      animationDelay: `${(paginatedProducts.indexOf(product) * 0.1 + 0.2)}s`,
                      animationFillMode: 'both'
                    }}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    ))
  ) : (
    <div className="col-span-12">
      <div className="flex flex-col items-center text-fg-muted py-5">
        <img
          src={searchImage} // 可替換為您的圖示檔案
          alt="沒有產品找到"
          style={{ width: "150px", height: "150px", marginBottom: "20px" }}
        />
        <h5 className="text-lg font-semibold">目前沒有商品可供顯示</h5>
        <p className="text-center">
          嘗試切換分類或稍後再試，<br />
          若問題持續發生，系友可能尚未上架商品！。
        </p>
        <Button
          variant="primary"
          onClick={() => handleTabSelect("All")}
        >
          查看所有商品
        </Button>
      </div>
    </div>
  )}
      </div>
      )}

      <div className="flex justify-center mt-4">
        <PageGroup>
          <PageButton
            type="button"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            «
          </PageButton>
          <PageButton
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            ‹
          </PageButton>
          {[...Array(totalPages)].map((_, idx) => (
            <PageButton
              type="button"
              key={idx + 1}
              active={currentPage === idx + 1}
              onClick={() => setCurrentPage(idx + 1)}
            >
              {idx + 1}
            </PageButton>
          ))}
          <PageButton
            type="button"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            ›
          </PageButton>
          <PageButton
            type="button"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            »
          </PageButton>
        </PageGroup>
      </div>

      {selectedProduct && (
        <Modal
          show={showModal}
          onHide={handleModalClose}
          size="lg"
          variant="showcase"
          title={selectedProduct.name}
          footer={
            <Button variant="secondary" onClick={handleModalClose}>
              關閉
            </Button>
          }
        >
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-6">
              <Swiper
                modules={[SwiperPagination]}
                pagination={{ clickable: true }}
                className="w-full"
              >
                {selectedProduct.photos.map((photo, index) => (
                  <SwiperSlide key={index}>
                    <img
                      className="block w-full"
                      style={{
                        width: '500px', // 固定寬度
                        height: '500px', // 固定高度
                        objectFit: 'cover', // 防止圖片變形
                    }}
                      src={process.env.REACT_APP_BASE_URL + photo}
                      alt={`Product Image ${index + 1}`}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
            <div className="col-span-12 md:col-span-6">
              <h5 className="text-lg font-semibold">簡介</h5>
              <p>{selectedProduct.description}</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ProductDisplay;
