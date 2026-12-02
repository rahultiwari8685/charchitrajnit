import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import FooterCopyright from "../FooterCopyright";
import FontAwesome from "../uiStyle/FontAwesome";

const API = "https://api.charchitrajnit.com";

const FooterAreaTwo = () => {
  const { t } = useTranslation();

  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSiteSettings();
  }, []);

  const fetchSiteSettings = async () => {
    try {
      const res = await fetch(`${API}/api/site-settings`);
      const data = await res.json();

      if (data.success && data.data) {
        setSettings(data.data);
      }
    } catch (error) {
      console.error("Site Settings API Error:", error);
    } finally {
      setLoading(false);
    }
  };


  const isFooterVideo = /\.(mp4|webm|ogg|mov)$/i.test(
    settings?.footerLogo || ""
  );

  const footerLogo = settings?.footerLogo
    ? `${API}/uploads/${isFooterVideo ? "videos" : "images"}/${settings.footerLogo}`
    : "";

  const phoneNumbers = settings?.phone
    ? settings.phone
      .split(",")
      .map((phone) => phone.trim())
      .filter(Boolean)
    : [];

  const emails = settings?.email
    ? settings.email
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean)
    : [];

  return (
    <div className="footer footer_area3 white_bg">
      <div className="container">
        <div className="row">
          <div className="col-md-6 col-lg-4">
            <div className="single_footer3">
              {/* LOGO */}
              <div className="logo">
                <Link to="/">
            

                  {footerLogo ? (
                    isFooterVideo ? (
                      <video
                        key={footerLogo}
                        src={footerLogo}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label={`${settings?.siteName || "Charchit Rajnit"} footer logo`}
                        style={{
                          width: "220px",
                          height: "100px",
                          objectFit: "contain",
                          background: "transparent",
                          display: "block",
                        }}
                      />
                    ) : (
                      <img
                        src={footerLogo}
                        alt={settings?.siteName || "Charchit Rajnit"}
                        style={{
                          width: "220px",
                          height: "100px",
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    )
                  ) : (
                    <h3>{settings?.siteName || "Charchit Rajnit"}</h3>
                  )}

                </Link>

                <div className="space-20" />
              </div>

              <p>
                {/* <span>{settings?.siteName || "Charchit Rajnit"}</span>{" "} */}
                {t(
                  "footerDescription",
                  "एक भरोसेमंद हिंदी न्यूज़ प्लेटफॉर्म है, हमारा उद्देश्य महत्वपूर्ण खबरों को सरल, स्पष्ट और तेज़ तरीके से आप तक पहुँचाना है।",
                )}
              </p>
            </div>
          </div>

          <div className="col-lg-8 col-md-6">
            <div className="contacts3">
              <div className="single_contact3">
                <h6>Let's Talk</h6>

                {phoneNumbers.length > 0 ? (
                  phoneNumbers.map((phone, index) => (
                    <React.Fragment key={index}>
                      <a href={`tel:${phone}`}>{phone}</a>

                      {index < phoneNumbers.length - 1 && <br />}
                    </React.Fragment>
                  ))
                ) : (
                  <span>-</span>
                )}
              </div>

              <div className="single_contact3">
                <h6>Let's Chat</h6>

                {emails.length > 0 ? (
                  emails.map((email, index) => (
                    <React.Fragment key={index}>
                      <a href={`mailto:${email}`}>{email}</a>

                      <br />
                    </React.Fragment>
                  ))
                ) : (
                  <span>-</span>
                )}
              </div>

              <div className="single_contact3">
                <h6>Headquarters</h6>

                <p>{settings?.address || "-"}</p>
              </div>
            </div>

            {/* <div className="space-30" />
            <div className="space-30" /> */}

             <div className="download_btn">
              <div className="space-15" />

              <div className="border_black" />

              <div className="space-15" />

              <div className="row">
                <div className="col-lg-6">
                  <h3 className="widget-title">
                    charchit Rajnit app download
                  </h3>

                  <p>
                  Free sign up & download, iOS & Android app
                  </p>
                </div>

                <div className="col-lg-6">
                  <div className="download_btn_group">
                 
                    <Link className="app_btn" to="/">
                      <FontAwesome name="google-play" />
                      Download on the{" "}
                      <span>Google Play</span>
                    </Link>

                  
                    <Link className="app_btn" to="/">
                      <FontAwesome name="apple" />
                      {t("downloadOnThe", "Download on the")}{" "}
                      <span>{t("appStore", "App Store")}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div> 
          </div>
        </div>
      </div>

      <FooterCopyright />
    </div>
  );
};

export default FooterAreaTwo;
