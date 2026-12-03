import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BreadCrumb from "../../../component/BreadCrumb";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
} from "react-share";

import WidgetTab from "../../../component/WidgetTab";
import WidgetTrendingNews from "../../../component/WidgetTrendingNews";
import FollowUs from "../../../component/FollowUs";
import BannerSection from "../../../component/BannerSection";
import { useTranslation } from "react-i18next";
import author2 from "../../../assets/img/comments-1.png";
import OurBlogSection from "../../../component/OurBlogSection";

const decodeHtmlEntities = (value = "") => {
  if (typeof document === "undefined") return value;

  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
};

function Post1() {
  const API = "https://api.charchitrajnit.com";

  const { categorySlug, slug } = useParams();
  const [news, setNews] = useState(null);
  const { t, i18n } = useTranslation();
  const [banners, setBanners] = useState({});

  const [canEditNews, setCanEditNews] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const verifyEditor = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          setCanEditNews(false);
          return;
        }

        const response = await fetch(
          "https://api.charchitrajnit.com/api/auth/verify-editor",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();
        setCanEditNews(response.ok && result.authenticated === true);
      } catch (error) {
        setCanEditNews(false);
      }
    };

    verifyEditor();
  }, []);

  useEffect(() => {
    const loadNews = async () => {
      try {
        setNews(null);

        const language = i18n.resolvedLanguage || "en";

        const res = await fetch(
          `${API}/api/news/slug/${slug}?lang=${language}`,
        );

        const data = await res.json();

        if (data.status) {
          setNews(data.data);

          const realCategorySlug = data.data.categories?.[0]?.slug;
          if (realCategorySlug && categorySlug !== realCategorySlug) {
            navigate(`/${realCategorySlug}/${slug}`, { replace: true });
          }

          increaseView(data.data._id);
        }
      } catch (err) {
        console.log("News Detail Error:", err);
      }
    };

    if (slug) {
      loadNews();
    }
  }, [slug, i18n.resolvedLanguage]);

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

  if (!news) {
    return <h2 className="text-center mt-5">{t("loading") || "Loading..."}</h2>;
  }

  const shareUrl = `https://api.charchitrajnit.com/api/news/share/${news?.slug || ""}`;

  const shareTitle = decodeHtmlEntities(news?.title || "");

  const shareImage = news?.thumbnail
    ? `${API}/uploads/images/${news.thumbnail}`
    : "https://charchitrajnit.com/default-news-image.jpg";

  const cleanContent = news?.content
    ?.replace(/style="[^"]*"/g, "")
    ?.replace(/<p><br><\/p>/g, "");

  const getYoutubeId = (url) => {
    if (!url) return "";

    const regExp =
      /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;

    const match = url.match(regExp);

    return match && match[1].length === 11 ? match[1] : "";
  };

  const increaseShare = async () => {
    try {
      await fetch(`${API}/api/news/share/${news._id}`, {
        method: "POST",
      });
    } catch (err) {
      console.log(err);
    }
  };

  const handleInstagramShare = async () => {
    // Open Instagram in a new tab
    const instagramWindow = window.open(
      "https://www.instagram.com/",
      "_blank"
    );

    try {
      const shareText = `${shareTitle}\n${shareUrl}`;

      // Copy news title and URL
      await navigator.clipboard.writeText(shareText);

      // Increase share count
      await increaseShare();

      alert(
        "News title and link copied successfully! Paste them into Instagram."
      );

      // Keep Instagram open
      if (!instagramWindow) {
        window.location.href = "https://www.instagram.com/";
      }
    } catch (error) {
      console.error("Instagram share error:", error);

      alert(
        "Unable to copy automatically. Please copy the news link manually."
      );
    }
  };

  const increaseView = async (id) => {
    try {
      await fetch(`${API}/api/news/view/${id}`, {
        method: "POST",
      });
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <div className="archives post post1">
        <BreadCrumb
          className="shadow5 padding-top-10"
          title={`${news.categories?.[0]?.name || t("latest")} / ${decodeHtmlEntities(news.title)}`}
        />
        <span className="space-10" />
        <div className="container">

          <div className="row">
            <div className="col-md-6 col-lg-8">
              <div className="row">
                <div className="col-11">
                  <div className="page_category">
                    <div className="share-section mt-1" />
                  </div>
                </div>
              </div>

              <div className="single_post_heading">
                <h1>{decodeHtmlEntities(news.title)}</h1>
                <div className="space-10" />
              </div>

              <div className="author-social-row">
                <div className="author-social-profile">
                  <div className="author">
                    <div className="author_img">
                      <div className="author_img_wrap">
                        <img
                          className="author-profile-image"
                          src={
                            news.author?.profileImage
                              ? `${API}/uploads/images/${news.author.profileImage}`
                              : author2
                          }
                          alt={news.author?.name || "Author"}
                          onError={(e) => {
                            if (e.currentTarget.getAttribute("src") !== author2) {
                              e.currentTarget.src = author2;
                            }
                          }}
                        />
                      </div>
                    </div>

                    <Link to="#" className="author-name-link">
                      <span>{news.author?.name || "Admin"}</span>

                      {news.author?.isVerified === true && (
                        <svg
                          className="verified-author-badge"
                          viewBox="0 0 24 24"
                          width="19"
                          height="19"
                          aria-label="Verified author"
                          role="img"
                          title="Verified author"
                        >
                          <path
                            fill="currentColor"
                            d="M12 1.5 14.8 3l3.2-.1 1.4 2.9 2.9 1.4-.1 3.2 1.5 2.8-1.5 2.8.1 3.2-2.9 1.4-1.4 2.9-3.2-.1-2.8 1.5-2.8-1.5-3.2.1-1.4-2.9-2.9-1.4.1-3.2L1.5 12l1.5-2.8-.1-3.2 2.9-1.4 1.4-2.9 3.2.1z"
                          />
                          <path
                            d="m7.5 12.2 3 3 6-6"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </Link>
                  </div>
                </div>

                <div className="author-social-icons">
                  <FacebookShareButton
                    url={shareUrl}
                    quote={shareTitle}
                    onClick={increaseShare}
                    hashtag="#hindustantvlive"
                    aria-label="Share on Facebook"
                  >
                    <FacebookIcon size={42} round />
                  </FacebookShareButton>

                  <TwitterShareButton
                    url={shareUrl}
                    title={shareTitle}
                    onClick={increaseShare}
                    aria-label="Share on X"
                  >
                    <TwitterIcon size={42} round />
                  </TwitterShareButton>

                  <WhatsappShareButton
                    url={shareUrl}
                    title={shareTitle}
                    onClick={increaseShare}
                    aria-label="Share on WhatsApp"
                  >
                    <WhatsappIcon size={42} round />
                  </WhatsappShareButton>

                </div>
              </div>

              <div className="space-40" />

              <div className="news-thumbnail">
                <img
                  src={
                    news.thumbnail
                      ? `${API}/uploads/images/${news.thumbnail}`
                      : `https://img.youtube.com/vi/${getYoutubeId(
                        news.youtubeUrl,
                      )}/hqdefault.jpg`
                  }
                  alt={news.title}
                />

                {news.thumbnailCaption && (
                  <p className="thumbnail-caption">
                    {news.thumbnailCaption}
                  </p>
                )}
              </div>

              <div
                className="article-content mt-4"
                dangerouslySetInnerHTML={{
                  __html: cleanContent,
                }}
              />

              {canEditNews && (
                <div className="edit-news-wrapper">
                  <a
                    href={`https://admin.charchitrajnit.com/UpdateNews/${news._id}`}
                    className="edit-news-button"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ✏️ Edit News
                  </a>
                </div>
              )}


            </div>

            <div className="col-md-6 col-lg-4">
              <WidgetTab categoryId={news.categories?.[0]?._id} />

              <FollowUs title="Follow Us" />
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

      <OurBlogSection />

      <BannerSection />

      <style>{`

      .news-thumbnail {
  width: 100%;
  margin-bottom: 20px;
}

.news-thumbnail img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 6px;
}

.thumbnail-caption {
  margin: 0;
  padding: 8px 10px;
  background: #f5f5f5;
  color: #555;
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
  font-style: italic;
}

.edit-news-wrapper {
  display: flex;
  justify-content: flex-end;
  margin: 20px 0 30px;
}

.edit-news-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: #8b0000;
  color: #fff !important;
  text-decoration: none !important;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  transition: background 0.2s ease;
}

.edit-news-button:hover {
  background: #650000;
  color: #fff !important;
}

.edit-news-button i {
  font-size: 16px;
}


/* Author and social icons: always one horizontal row */
.author-social-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  margin-top: 10px;
  margin-bottom: 20px;
  box-sizing: border-box;
}

.author-social-profile {
  flex: 1 1 auto;
  min-width: 0;
}

.author-social-profile .author {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin: 0;
}

.author-social-profile .author-name-link {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.author-social-icons {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
  flex: 0 0 auto;
}

.author-social-icons button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.author-social-icons svg {
  display: block;
}

/* Mobile */
@media (max-width: 767px) {
  .author-social-row {
    flex-direction: row;
    align-items: center;
    gap: 6px;
  }

  .author-social-profile {
    flex: 1 1 0;
  }

  .author-social-profile .author {
    gap: 5px;
  }

  .author-social-icons {
    flex: 0 0 auto;
    gap: 3px;
  }

  .author-social-icons svg {
    width: 32px;
    height: 32px;
  }
}

/* Very narrow screens */
@media (max-width: 360px) {
  .author-social-row {
    gap: 4px;
  }

  .author-social-profile .author {
    gap: 4px;
  }

  .author-social-icons {
    gap: 2px;
  }

  .author-social-icons svg {
    width: 27px;
    height: 27px;
  }
}

.share-section {
  margin: 35px 0;
}



.share-section .d-flex {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap !important;
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  padding-bottom: 8px;
}

.share-section .d-flex::-webkit-scrollbar {
  height: 4px;
}

.share-section .d-flex::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 10px;
}

.share-section .d-flex > * {
  flex: 0 0 auto;
}

.author-name-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  font-weight: 600;
}

.verified-author-badge {
  display: inline-block;
  flex: 0 0 19px;
  width: 19px;
  height: 19px;
  color: #1877f2;
  vertical-align: middle;
  filter: drop-shadow(0 1px 1px rgba(24, 119, 242, 0.15));
  transition: transform 0.18s ease;
}

.author-name-link:hover .verified-author-badge {
  transform: scale(1.08);
}

.share-section button {
  flex: 0 0 auto;
}

.share-section button{
    border:none;
    background:transparent;
    cursor:pointer;
    transition:.3s;
}

.share-section button:hover{
    transform:scale(1.1);
}

.article-content {
    font-size: 20px;
    line-height: 1.9;
    color: #222;
    text-align: justify;
    text-justify: inter-word;
}

.article-content p {
    font-size: 20px;
    line-height: 1.9;
    margin-bottom: 20px;
    text-align: justify;
    text-justify: inter-word;
}

.article-content h1,
.article-content h2,
.article-content h3,
.article-content h4 {
    text-align: left;
}

.article-content p{
    font-size:20px;
    line-height:1.9;
    margin-bottom:20px;
}

.article-content h1{
    font-size:40px;
    font-weight:700;
    margin:30px 0 20px;
}

.article-content h2{
    font-size:34px;
    font-weight:700;
    margin:30px 0 20px;
}

.article-content h3{
    font-size:28px;
    font-weight:700;
    margin:25px 0 15px;
}

.article-content h4{
    font-size:24px;
    font-weight:700;
    margin:20px 0 15px;
}

.article-content strong{
    font-weight:700;
}

.article-content img{
    width:100%;
    height:auto;
    margin:20px 0;
    border-radius:6px;
}

.article-content iframe{
    width:100%;
    min-height:500px;
}

.article-content ul{
    padding-left:25px;
}

.article-content li{
    margin-bottom:10px;
}

/* AUTHOR PROFILE IMAGE FIX */

.author-social-profile .author {
  display: flex;
  align-items: center;
  flex-direction: row;
  gap: 12px;
}

/* Outer image container */

.author-social-profile .author_img {
  width: 48px !important;
  height: 48px !important;
  min-width: 48px !important;
  flex: 0 0 48px !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* Circular image wrapper */

.author-social-profile .author_img_wrap {
  width: 48px !important;
  height: 48px !important;
  border-radius: 50% !important;
  overflow: hidden !important;
  padding: 0 !important;
  margin: 0 !important;
  display: block !important;
}

/* Actual profile image */

.author-social-profile .author-profile-image {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  border-radius: 50% !important;
  object-fit: cover !important;
  object-position: center 25% !important;
  margin: 0 !important;
}

/* Author name */

.author-social-profile .author-name-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  text-decoration: none;
}

/* Verified badge */

.author-social-profile .verified-author-badge {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  color: #1877f2;
}

/* Mobile responsive */

@media (max-width: 767px) {
  .author-social-profile .author {
    gap: 8px;
  }

  .author-social-profile .author_img {
    width: 80px !important;
    height: 80px !important;
    min-width: 42px !important;
    flex: 0 0 42px !important;
  }

  .author-social-profile .author_img_wrap {
    width: 42px !important;
    height: 42px !important;
  }

  .author-social-profile .author-name-link {
    font-size: 14px;
  }
}


`}</style>
    </>
  );
}

export default Post1;

