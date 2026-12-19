import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";


const logoAreaResponsiveCSS = `
  .logo_area {
    padding: 8px 0 !important;
  }

  .logo_area .container > .row {
    align-items: center;
  }

  .logo_area .logo {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    min-height: 0 !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    line-height: 0;
  }

  .logo_area .logo a {
    display: block;
    margin: 0;
    padding: 0;
    line-height: 0;
  }

  .logo_area .logo img {
    display: block;
    width: 220px;
    max-width: 100%;
    height: auto;
    max-height: 100px;
    object-fit: contain;
    object-position: left center;
  }

  .logo_area .logo video {
    display: block;
    width: 120px;
    height: 120px;
    object-fit: contain;
    object-position: center;
    background: transparent;
  }

  .logo_area .banner1 {
    margin: 0 !important;
    padding: 0 !important;
    line-height: 0;
  }

  .logo_area .banner1 a {
    display: block;
  }

  .logo_area .banner1 img {
    display: block;
    width: 100%;
    max-width: 100%;
    height: auto;
    object-fit: contain;
  }

  @media (max-width: 767px) {
    .logo_area {
      padding: 5px 0 !important;
      margin: 0 !important;
    }

    .logo_area .container > .row {
      display: flex;
      flex-direction: column;
      align-items: center;
      row-gap: 6px;
    }

    .logo_area .col-lg-4,
    .logo_area .col-lg-8 {
      width: 100%;
      max-width: 100%;
      margin-top: 0 !important;
      margin-bottom: 0 !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      text-align: center;
    }

    .logo_area .logo {
      justify-content: center;
      min-height: 0 !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .logo_area .logo img {
      width: 200px !important;
      max-width: 90%;
      height: auto !important;
      max-height: 80px;
      object-position: center;
      margin: 0 auto !important;
    }

    .logo_area .logo video {
      width: 100px !important;
      height: 100px !important;
      margin: 0 auto !important;
      object-fit: contain;
    }

    .logo_area .banner1 {
      margin: 0 !important;
      padding: 0 !important;
    }

    .logo_area .banner1 img {
      width: 100% !important;
      height: auto !important;
      margin: 0 !important;
    }
  }
`;

const LogoArea = ({ className, dark }) => {
  const [banner, setBanner] = useState(null);
  const [siteSetting, setSiteSetting] = useState(null);

  useEffect(() => {
    getBanner();
    getSiteSetting();
  }, []);

  const getSiteSetting = async () => {
    try {
      const res = await fetch(
        "https://api.charchitrajnit.com/api/site-settings",
      );

      const result = await res.json();

      if (result.success) {
        setSiteSetting(result.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getBanner = async () => {
    try {
      const res = await fetch(
        "https://api.charchitrajnit.com/api/advertisements",
      );

      const result = await res.json();

      if (result.success) {
        const ad = result.data
          .filter(
            (item) => item.position === "homepage_top" && item.status === true,
          )
          .sort((a, b) => a.priority - b.priority)[0];

        setBanner(ad);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <style>{logoAreaResponsiveCSS}</style>

      <div className={`logo_area ${className || ""}`}>
        <div className="container">
          <div className="row">
            <div className="col-lg-4 align-self-center">
              <div className="logo">
                <Link to="/">

                  {siteSetting?.headerLogo ? (
                    /\.(mp4|webm|ogg|mov)$/i.test(siteSetting.headerLogo) ? (

                      // <video
                      //   src={`https://api.charchitrajnit.com/uploads/videos/${siteSetting.headerLogo}`}
                      //   autoPlay
                      //   muted
                      //   loop
                      //   playsInline
                      //   style={{
                      //     width: "120px",
                      //     height: "120px",
                      //     objectFit: "contain",
                      //     background: "transparent",
                      //   }}
                      // />

                      <video
                        src={`https://api.charchitrajnit.com/uploads/videos/${siteSetting.headerLogo}`}
                        autoPlay
                        muted
                        loop
                        playsInline
                      />

                    ) : (
                      // <img
                      //   src={`https://api.charchitrajnit.com/uploads/images/${siteSetting.headerLogo}`}
                      //   alt={siteSetting.siteName}
                      //   style={{
                      //     width: "220px",
                      //     height: "100px",
                      //     objectFit: "contain",
                      //   }}
                      // />

                      <img
                        src={`https://api.charchitrajnit.com/uploads/images/${siteSetting.headerLogo}`}
                        alt={siteSetting.siteName || "Charchit Rajnit"}
                      />
                    )
                  ) : (
                    <h3>Charchit Rajnit</h3>
                  )}

                </Link>
              </div>
            </div>

            <div className="col-lg-8 align-self-center">
              <div className="banner1">
                {banner && (
                  <a
                    href={banner.redirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {/* <img
                      src={`https://api.charchitrajnit.com/uploads/advertisements/${banner.image}`}
                      alt={banner.title}
                      style={{
                        width: "728px",
                        height: "80px",
                        objectFit: "cover",
                      }}
                    /> */}

                    <img
                      src={`https://api.charchitrajnit.com/uploads/advertisements/${banner.image}`}
                      alt={banner.title || "Advertisement"}
                    />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

LogoArea.propTypes = {
  className: PropTypes.string,
  dark: PropTypes.bool,
};

export default LogoArea;
