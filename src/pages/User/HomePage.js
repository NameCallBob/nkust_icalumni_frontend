import React from "react";
import Slide from "components/User/Home/Slide";
import News from "components/User/Home/News";
import Company from "components/User/Home/Company";
import SimpleAutoCarousel from "components/User/Home/SimpleAutoCarousel";
import HomeHero from "components/User/Home/HomeHero";
import Reveal from "components/common/Reveal";
import CompanyTabsSearch from "components/User/Home/CompanySearch";
import TechBackground from "components/TechBackground";
import SEO from "SEO";

function Home() {


    return (
        <>
        {/* 科技感背景動畫 - 已停用，使用企業專業風格 */}
        {/* <TechBackground /> */}

        <SEO
        main={true}
        title="首頁"
        description="國立高雄科技大學智慧商務系系友會官方網站 - 提供系友交流、產品查詢、職涯媒合、產學合作等多元服務。加入系友會，拓展人脈網絡，共創商機！"
        keywords={["國立高雄科技大學", "智慧商務系", "系友會", "NKUST", "智商系友會", "產品查詢", "職缺媒合", "產學合作", "校友網絡", "人才招募"]}
        url="https://nkusticalumni.org/"
        schema={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": "https://nkusticalumni.org/#webpage",
          "url": "https://nkusticalumni.org/",
          "name": "國立高雄科技大學 智慧商務系系友會 | 首頁",
          "isPartOf": {
            "@id": "https://nkusticalumni.org/#website"
          },
          "about": {
            "@id": "https://nkusticalumni.org/#organization"
          },
          "description": "國立高雄科技大學智慧商務系系友會官方網站，提供系友交流、產品查詢、職涯媒合等服務",
          "breadcrumb": {
            "@id": "https://nkusticalumni.org/#breadcrumb"
          },
          "potentialAction": [
            {
              "@type": "SearchAction",
              "target": {
                "@type": "EntryPoint",
                "urlTemplate": "https://nkusticalumni.org/search?q={search_term_string}"
              },
              "query-input": {
                "@type": "PropertyValueSpecification",
                "valueRequired": "http://schema.org/True",
                "valueName": "search_term_string"
              }
            }
          ]
        }}
        />
        <div className="min-h-screen bg-white">

            <HomeHero />

            <div className="mx-auto max-w-7xl px-4 sm:px-6">

                {/* 照片輪播 */}
                <Reveal className="mt-10 sm:mt-14">
                    <div className="overflow-hidden rounded-3xl shadow-[0_24px_60px_-30px_rgba(29,78,216,0.4)] ring-1 ring-base-300/60">
                        <Slide></Slide>
                    </div>
                </Reveal>

                {/* 最新消息（標題由 News 元件自帶） */}
                <Reveal className="mt-14 sm:mt-20">
                    <News></News>
                </Reveal>

                {/* 系友企業 */}
                <div className="mt-6"><Company></Company></div>

                {/* 公司類別 */}
                <div><CompanyTabsSearch></CompanyTabsSearch></div>

                {/* 精選產品輪播（標題由 SimpleAutoCarousel 自帶） */}
                <div className="pb-16 pt-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="card-lift rounded-3xl border border-base-300/70 bg-white p-4 sm:p-6 shadow-sm">
                            <SimpleAutoCarousel title={"最新上架"}></SimpleAutoCarousel>
                        </div>
                        <div className="card-lift rounded-3xl border border-base-300/70 bg-white p-4 sm:p-6 shadow-sm">
                            <SimpleAutoCarousel title={"最多點閱"}></SimpleAutoCarousel>
                        </div>
                    </div>
                </div>

            </div>
        </div>
        </>
    )
}

export default Home