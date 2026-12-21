

import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import BreadCrumb from "../../../component/BreadCrumb";
import FontAwesome from "../../../component/uiStyle/FontAwesome";
import WidgetTab from "../../../component/WidgetTab";
import WidgetTrendingNews from "../../../component/WidgetTrendingNews";
import NewsLetter from "../../../component/NewsLetter";
import FollowUs from "../../../component/FollowUs";
import FeatureNewsAll from "../../../component/FeatureNewsAll";
import BannerSection from "../../../component/BannerSection";

import banner2 from "../../../assets/img/ad/ad-2.jpg";

const API = "https://api.charchitrajnit.com";

function Category() {
  const { categorySlug } = useParams();

  const { t, i18n } = useTranslation();

  const [news, setNews] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState({});

  useEffect(() => {
    fetchCategoryNews();
  }, [categorySlug, i18n.resolvedLanguage]);

  const fetchCategoryNews = async () => {
    try {
      setLoading(true);

      const language = i18n.resolvedLanguage || "en";

      const res = await fetch(
        `${API}/api/news/category/${encodeURIComponent(
          categorySlug
        )}?page=1&limit=26&lang=${encodeURIComponent(language)}`
      );

      const data = await res.json();

      if (res.ok && data.status && Array.isArray(data.data)) {
        const articles = data.data.filter(
          (item) => Number(item.videoType) === 2
        );

        setNews(articles);

        const currentCategory = data.data
          .flatMap((item) => item.categories || [])
          .find((cat) => cat.slug === categorySlug);

        setCategoryName(
          currentCategory?.name ||
          categorySlug.replace(/-/g, " ")
        );
      } else {
        setNews([]);
        setCategoryName(categorySlug.replace(/-/g, " "));
      }
    } catch (err) {
      console.log("Category News Error:", err);
      setNews([]);
      setCategoryName(categorySlug.replace(/-/g, " "));
    } finally {
      setLoading(false);
    }
  };

  const getAdvertisements = async () => {
    try {
      const res = await fetch(
        "https://api.charchitrajnit.com/api/advertisements",
      );

      const data = await res.json();

      if (data.success) {
        const ads = {};

        data.data.forEach((item) => {
          if (item.status) {
            ads[item.position] = item;
          }
        });

        setBanners(ads);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getAdvertisements();
  }, []);

  if (loading) {
    return (
      <div className="container text-center py-5">
        <h3>{t("loading") || "Loading..."}</h3>
      </div>
    );
  }

  return (
    <>
      {/* <BreadCrumb title={categoryName} /> */}

      <div className="archives padding-top-30">
        <div className="container">
          <div className="row">
            {/* Left Side */}
            <div className="col-md-6 col-lg-8">
              <div className="row">
                <div className="col-12">
                  <div className="categories_title">
                    <h5>
                      {t("category", { defaultValue: "Category" })}:
                      <span style={{ textTransform: "capitalize" }}>
                        {" "}{categoryName}
                      </span>
                    </h5>
                  </div>
                </div>
              </div>

              <FeatureNewsAll features={news} />
            </div>

            {/* Right Side */}
            <div className="col-md-6 col-lg-4">
              <WidgetTab categorySlug={categorySlug} />
              <div className="banner2 mb30">
                {banners.sidebar && (
                  <a
                    href={banners.sidebar.redirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={`https://api.charchitrajnit.com/uploads/advertisements/${banners.sidebar.image}`}
                      alt={banners.sidebar.title}
                      className="img-fluid"
                    />
                  </a>
                )}
              </div>
              <WidgetTrendingNews />


            </div>
          </div>
        </div>
      </div>

      {/* <div className="space-70" /> */}

      <BannerSection />
    </>
  );
}

export default Category;
