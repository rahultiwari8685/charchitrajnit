// import axios from "axios";
// import mongoose from "mongoose";
// import News from "../models/News.js";
// import NewsView from "../models/NewsView.js";
// import { sendNotification } from "../services/sendNotification.js";
// import NotificationToken from "../models/NotificationToken.js";
// import { TranslationServiceClient } from "@google-cloud/translate";
// import Category from "../models/Category.js";

// import path from "path";
// import fs from "fs";
// import sharp from "sharp";

// const parseISTDateTime = (value) => {
//   if (!value) return null;
//   return new Date(`${value}+05:30`);
// };

// const SUPPORTED_LANGUAGES = ["en", "hi", "ur", "bn", "mr"];

// const TRANSLATION_TARGETS = ["en", "ur", "bn", "mr"];

// const getLanguage = (req) => {
//   const lang = req.query.lang || "en";

//   return SUPPORTED_LANGUAGES.includes(lang) ? lang : "en";
// };

// const normalizeTranslationContent = (value) => {
//   if (value === null || value === undefined) {
//     return "";
//   }

//   if (typeof value === "string") {
//     return value;
//   }

//   return JSON.stringify(value);
// };

// const applyTranslation = (news, lang = "en") => {
//   if (!news) return news;

//   const item = news.toObject ? news.toObject() : { ...news };

//   const translation = item.translations?.[lang] || {};

//   item.title = translation.title || item.title || "";

//   item.subtitle = translation.subtitle || item.subtitle || "";

//   item.content = translation.content || item.content || {};

//   if (Array.isArray(item.categories)) {
//     item.categories = item.categories.map((category) => {
//       if (!category) return category;

//       const categoryTranslation = category.translations?.[lang]?.name?.trim();

//       return {
//         ...category,
//         name: categoryTranslation || category.name || "",
//       };
//     });
//   }

//   return item;
// };

// const googleTranslationConfig = () => ({
//   projectIdConfigured: Boolean(process.env.GOOGLE_CLOUD_PROJECT_ID),
//   credentialsPathConfigured: Boolean(
//     process.env.GOOGLE_APPLICATION_CREDENTIALS,
//   ),
// });

// const generateGoogleTranslations = async ({ title, subtitle, content }) => {
//   const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;

//   if (!projectId) {
//     throw new Error(
//       "GOOGLE_CLOUD_PROJECT_ID is not configured in the backend .env file.",
//     );
//   }

//   const normalizedContent = normalizeTranslationContent(content);

//   const translations = {
//     hi: {
//       title: title || "",
//       subtitle: subtitle || "",
//       content: normalizedContent,
//     },
//   };

//   const translationClient = new TranslationServiceClient();

//   const sourceValues = {
//     title: title || "",
//     subtitle: subtitle || "",
//     content: normalizedContent,
//   };

//   for (const target of TRANSLATION_TARGETS) {
//     try {
//       console.log(`Translating Hindi news: hi -> ${target}`);

//       const contents = [
//         sourceValues.title,
//         sourceValues.subtitle,
//         sourceValues.content,
//       ];

//       const [response] = await translationClient.translateText({
//         parent: `projects/${projectId}/locations/global`,
//         contents,
//         mimeType: "text/html",
//         sourceLanguageCode: "hi",
//         targetLanguageCode: target,
//       });

//       const values = response?.translations || [];

//       translations[target] = {
//         title: values[0]?.translatedText || "",
//         subtitle: values[1]?.translatedText || "",
//         content: values[2]?.translatedText || "",
//       };

//       console.log(
//         `Translation completed: hi -> ${target} | ` +
//         `title=${Boolean(translations[target].title)} | ` +
//         `subtitle=${Boolean(translations[target].subtitle)} | ` +
//         `content=${Boolean(translations[target].content)}`,
//       );
//     } catch (error) {
//       console.error(`Google Translation failed for ${target}:`);

//       if (error?.message) {
//         console.error(error.message);
//       }

//       if (error?.details) {
//         console.error(error.details);
//       }

//       translations[target] = {
//         title: "",
//         subtitle: "",
//         content: "",
//       };
//     }
//   }

//   return translations;
// };

// const getTranslationStatus = (translations = {}) => {
//   return Object.fromEntries(
//     TRANSLATION_TARGETS.map((language) => [
//       language,
//       Boolean(
//         translations?.[language]?.title ||
//         translations?.[language]?.subtitle ||
//         translations?.[language]?.content,
//       ),
//     ]),
//   );
// };

// export const createNews = async (req, res) => {
//   try {
//     const {
//       title,
//       sub_title,
//       video_type,
//       youtube_url,
//       content,
//       slug,
//       type,
//       scheduledAt,
//       thumbnailCaption,
//     } = req.body;

//     let categories = [];

//     try {
//       categories = JSON.parse(req.body.categories || "[]");
//     } catch (err) {
//       categories = [];
//     }

//     categories = categories
//       .filter((id) => mongoose.Types.ObjectId.isValid(id))
//       .map((id) => new mongoose.Types.ObjectId(id));



//     const scheduledDate = parseISTDateTime(scheduledAt);

//     const existingNews = await News.findOne({
//       title: title.trim(),

//       author: req.body.author,

//       type: 1,
//     });

//     if (existingNews) {
//       return res.status(400).json({
//         status: false,
//         message: "News already exists",
//       });
//     }

//     if (slug && slug.trim()) {
//       const existingSlug = await News.findOne({
//         slug: slug.trim(),
//       });

//       if (existingSlug) {
//         return res.status(400).json({
//           status: false,
//           message: "Slug already exists",
//         });
//       }
//     }

//     console.log("========================================");

//     // console.log("Generating automatic translations...");

//     // const translations = await generateGoogleTranslations({
//     //   title,
//     //   subtitle: sub_titconsole.log("Generating automatic translations...");

//     let translations = {};

//     try {
//       translations = await generateGoogleTranslations({
//         title: title || "",
//         subtitle: sub_title || "",
//         content: content || "",
//       });
//     } catch (translationError) {
//       console.error("Translation failed:", translationError.message);

//       // Allow news creation even if translation fails
//       translations = {};
//     }
//     (le,
//       //   content,
//       // });

//       console.log("Automatic translations completed."));

//     console.log("========================================");

//     const createdNews = await News.create({
//       title: title || "",

//       subtitle: sub_title || "",

//       content: content || "",

//       translations,

//       author: req.body.author,

//       categories,

//       ...(slug && slug.trim()
//         ? {
//           slug: slug.trim(),
//         }
//         : {}),

//       videoType: video_type,

//       youtubeUrl: youtube_url || "",

//       type: Number(type),

//       scheduledAt: Number(type) === 3 ? scheduledDate : null,

//       publishedAt: Number(type) === 1 ? new Date() : null,

//       isScheduled: Number(type) === 3,

//       thumbnail: req.file?.filename || "",
//       thumbnailCaption: thumbnailCaption || '',
//     });

//     if (Number(createdNews.type) === 1) {
//       console.log("=================================");

//       console.log("Sending Push Notification...");

//       console.log("News:", createdNews.title);

//       const tokens = await NotificationToken.find();

//       console.log("Total Tokens:", tokens.length);

//       if (tokens.length > 0) {
//         await sendNotification(
//           tokens.map((item) => item.token),
//           createdNews,
//         );

//         console.log("Push Notification Sent");
//       } else {
//         console.log("No Device Tokens Found");
//       }

//       console.log("=================================");
//     }

//     const news = await News.findById(createdNews._id)
//       .populate("author", "name email")
//       .populate("categories", "name slug");

//     return res.status(201).json({
//       status: true,

//       message: "News created successfully",

//       data: news,
//     });
//   } catch (error) {
//     console.error("Create News Error:", error);

//     if (error.code === 11000) {
//       return res.status(400).json({
//         status: false,
//         message: "News already exists",
//       });
//     }

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getNews = async (req, res) => {
//   try {
//     const { page = 1, limit } = req.query;

//     const lang = getLanguage(req);

//     const query = {
//       type: 1,
//     };

//     let newsQuery = News.find(query)
//       .populate("author", "name email")
//       .populate("categories", "name slug")
//       .sort({
//         createdAt: -1,
//       });

//     if (limit) {
//       const pageNumber = parseInt(page);

//       const limitNumber = parseInt(limit);

//       newsQuery = newsQuery
//         .skip((pageNumber - 1) * limitNumber)
//         .limit(limitNumber);
//     }

//     const news = await newsQuery;

//     const translatedNews = news.map((item) => applyTranslation(item, lang));

//     const total = await News.countDocuments(query);

//     return res.status(200).json({
//       status: true,

//       total,

//       totalPages: limit ? Math.ceil(total / parseInt(limit)) : 1,

//       data: translatedNews,
//     });
//   } catch (error) {
//     console.error("Get News Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getAllDraftNews = async (req, res) => {
//   try {
//     const { page = 1, limit = 10, author } = req.query;

//     const query = {
//       type: 2,
//     };



//     if (author) {
//       if (!mongoose.Types.ObjectId.isValid(author)) {
//         return res.status(400).json({
//           status: false,
//           message: "Invalid author ID",
//         });
//       }

//       query.author = author;
//     }

//     const pageNumber = parseInt(page);

//     const limitNumber = parseInt(limit);

//     const skip = (pageNumber - 1) * limitNumber;

//     /*
//       |--------------------------------------------------------------------------
//       | Get Drafts
//       |--------------------------------------------------------------------------
//       */

//     const news = await News.find(query)
//       .populate("author", "name email profileImage")
//       .populate("categories", "name slug")
//       .sort({
//         updatedAt: -1,
//       })
//       .skip(skip)
//       .limit(limitNumber);

//     const total = await News.countDocuments(query);

//     return res.status(200).json({
//       status: true,

//       total,

//       page: pageNumber,

//       limit: limitNumber,

//       totalPages: Math.ceil(total / limitNumber),

//       data: news,
//     });
//   } catch (error) {
//     console.error("Get All Draft News Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getScheduleNews = async (req, res) => {
//   try {
//     const news = await News.find({
//       type: 3,
//     })
//       .populate("author", "name email")
//       .populate("categories", "name slug")
//       .sort({ scheduledAt: 1, createdAt: -1 });

//     return res.status(200).json({
//       status: true,
//       total: news.length,
//       data: news,
//     });
//   } catch (error) {
//     console.error("Get Scheduled News Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//       data: [],
//     });
//   }
// };


// export const getAllNewsByCategory = async (req, res) => {
//   try {
//     const { categoryId } = req.params;
//     const { page = 1, limit = 6 } = req.query;
//     const lang = getLanguage(req);

//     let resolvedCategoryId = null;

//     if (mongoose.Types.ObjectId.isValid(categoryId)) {
//       resolvedCategoryId = categoryId;
//     } else {
//       // Look up category by slug (case-insensitive)
//       const category = await Category.findOne({
//         slug: { $regex: `^${categoryId}$`, $options: "i" },
//       }).select("_id");

//       if (!category) {
//         return res.status(404).json({
//           status: false,
//           message: "Category not found",
//           data: [],
//         });
//       }

//       resolvedCategoryId = category._id;
//     }

//     const pageNumber = parseInt(page);
//     const limitNumber = parseInt(limit);
//     const skip = (pageNumber - 1) * limitNumber;

//     const query = {
//       categories: {
//         $in: [resolvedCategoryId],
//       },
//       type: 1,
//     };

//     const news = await News.find(query)
//       .populate("categories", "name slug _id")
//       .sort({
//         createdAt: -1,
//       })
//       .skip(skip)
//       .limit(limitNumber);

//     const translatedNews = news.map((item) => applyTranslation(item, lang));
//     const total = await News.countDocuments(query);

//     return res.status(200).json({
//       status: true,
//       totalPages: Math.ceil(total / limitNumber),
//       total,
//       data: translatedNews,
//     });
//   } catch (error) {
//     console.error("Get News By Category Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getNewsBySlug = async (req, res) => {
//   try {
//     const lang = getLanguage(req);

//     const oldSlug = req.params.slug;

//     const slugRedirects = {
//       "-2": "haryana-ko-mili-badi-jimmedari-cpa-zone-2-ki-karegi-mezbani",

//       30: "sapa-ko-bada-jhatka-30-padadhikariyon-ne-thama-subhaspa-ka-daman",

//       sc: "lakhimpur-hinsa-case-mein-dheeme-trial-par-sc-sakht-ashish-mishra-mamle-mein-mangi-nayi-report",

//       "up--": "up-mein-congress-spa-ka-hoga-safaya-keshav",
//     };

//     if (slugRedirects[oldSlug]) {
//       const newSlug = slugRedirects[oldSlug];

//       return res.redirect(301, `/news/${newSlug}`);
//     }

//     const news = await News.findOne({
//       slug: oldSlug,
//     })
//       .populate("author", "name email profileImage isVerified")
//       .populate("categories", "name slug _id");

//     if (!news) {
//       return res.status(404).json({
//         status: false,
//         message: "News not found",
//       });
//     }

//     return res.status(200).json({
//       status: true,

//       data: applyTranslation(news, lang),
//     });
//   } catch (error) {
//     console.error("Get News By Slug Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getNewsById = async (req, res) => {
//   try {
//     const lang = getLanguage(req);

//     const { id } = req.params;

//     const news = await News.findById(id).populate("categories", "name slug");

//     if (!news) {
//       return res.status(404).json({
//         status: false,
//         message: "News not found",
//       });
//     }

//     return res.status(200).json({
//       status: true,

//       data: applyTranslation(news, lang),
//     });
//   } catch (error) {
//     console.error("Get News By ID Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const updateNews = async (req, res) => {
//   try {
//     const {
//       id,
//       title,
//       sub_title,
//       video_type,
//       youtube_url,
//       content,
//       slug,
//       type,
//       scheduledAt,
//       thumbnailCaption,
//     } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         status: false,
//         message: "Invalid news ID",
//       });
//     }

//     const news = await News.findById(id);

//     if (!news) {
//       return res.status(404).json({
//         status: false,
//         message: "News not found",
//       });
//     }

//     let categories = [];

//     try {
//       categories = JSON.parse(req.body.categories || "[]");
//     } catch (error) {
//       categories = [];
//     }

//     categories = categories
//       .filter((categoryId) => mongoose.Types.ObjectId.isValid(categoryId))
//       .map((categoryId) => new mongoose.Types.ObjectId(categoryId));

//     if (slug && slug.trim()) {
//       const existingSlug = await News.findOne({
//         slug: slug.trim(),

//         _id: {
//           $ne: id,
//         },
//       });

//       if (existingSlug) {
//         return res.status(400).json({
//           status: false,
//           message: "Slug already exists",
//         });
//       }
//     }

//     console.log("========================================");

//     console.log("Generating translations for updated news...");

//     const automaticTranslations = await generateGoogleTranslations({
//       title,
//       subtitle: sub_title,
//       content,
//     });

//     console.log("Updated translations generated.");

//     console.log("========================================");

//     const scheduledDate = parseISTDateTime(scheduledAt);

//     news.title = title || "";

//     news.subtitle = sub_title || "";

//     news.content = content || "";

//     news.categories = categories;

//     news.videoType = video_type;

//     news.youtubeUrl = youtube_url || "";

//     news.translations = automaticTranslations;
//     news.thumbnailCaption = req.body.thumbnailCaption || ''

//     if (slug && slug.trim()) {
//       news.slug = slug.trim();
//     }

//     if (type !== undefined) {
//       const newType = Number(type);

//       // Set publication date only when the news becomes published
//       if (newType === 1 && news.type !== 1 && !news.publishedAt) {
//         news.publishedAt = new Date();
//       }

//       news.type = newType;
//       news.isScheduled = newType === 3;

//       // Clear scheduled date when it is no longer scheduled
//       if (newType !== 3) {
//         news.scheduledAt = null;
//       } else {
//         news.scheduledAt = scheduledDate;
//       }
//     }

//     if (req.file) {
//       news.thumbnail = req.file.filename;
//     }

//     await news.save();

//     if (Number(news.type) === 1) {
//       console.log("================================");

//       console.log("Sending Notification...");

//       console.log("News:", news.title);

//       const tokens = await NotificationToken.find().select("token");

//       console.log("Total Tokens:", tokens.length);

//       if (tokens.length > 0) {
//         await sendNotification(
//           tokens.map((item) => item.token),
//           news,
//         );

//         console.log("Notification Sent Successfully");
//       } else {
//         console.log("No Device Tokens Found");
//       }

//       console.log("================================");
//     }

//     const updatedNews = await News.findById(news._id)
//       .populate("author", "name email profileImage")
//       .populate("categories", "name slug");

//     return res.status(200).json({
//       status: true,

//       message: "News updated successfully",

//       data: updatedNews,
//     });
//   } catch (error) {
//     console.error("Update News Error:", error);

//     if (error.code === 11000) {
//       return res.status(400).json({
//         status: false,
//         message: "News already exists",
//       });
//     }

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const deleteNews = async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         status: false,
//         message: "Invalid news ID",
//       });
//     }

//     const news = await News.findByIdAndDelete(id);

//     if (!news) {
//       return res.status(404).json({
//         status: false,
//         message: "News not found",
//       });
//     }

//     return res.status(200).json({
//       status: true,

//       message: "News deleted successfully",
//     });
//   } catch (error) {
//     console.error("Delete News Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getAllNewsByAuthorId = async (req, res) => {
//   try {
//     const { authorId } = req.params;

//     const { page = 1, limit = 10 } = req.query;

//     if (!mongoose.Types.ObjectId.isValid(authorId)) {
//       return res.status(400).json({
//         status: false,
//         message: "Invalid author ID",
//       });
//     }

//     const pageNumber = parseInt(page);

//     const limitNumber = parseInt(limit);

//     const skip = (pageNumber - 1) * limitNumber;

//     const query = {
//       author: authorId,
//     };

//     const news = await News.find(query)
//       .populate("author", "name email profileImage")
//       .populate("categories", "name slug")
//       .sort({
//         createdAt: -1,
//       })
//       .skip(skip)
//       .limit(limitNumber);

//     const total = await News.countDocuments(query);

//     return res.status(200).json({
//       status: true,

//       totalPages: Math.ceil(total / limitNumber),

//       total,

//       data: news,
//     });
//   } catch (error) {
//     console.error("Get News By Author Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const autoSaveNews = async (req, res) => {
//   try {
//     const { title, subtitle, categories, videoType, content, slug } = req.body;

//     let parsedCategories = [];

//     try {
//       parsedCategories = JSON.parse(categories || "[]");
//     } catch (error) {
//       parsedCategories = [];
//     }

//     parsedCategories = parsedCategories
//       .filter((id) => mongoose.Types.ObjectId.isValid(id))
//       .map((id) => new mongoose.Types.ObjectId(id));

//     let draft = await News.findOne({
//       author: req.body.author,

//       type: 2,
//     }).sort({
//       updatedAt: -1,
//     });

//     if (slug && slug.trim()) {
//       const existingSlug = await News.findOne({
//         slug: slug.trim(),

//         _id: {
//           $ne: draft?._id,
//         },
//       });

//       if (existingSlug) {
//         return res.status(400).json({
//           status: false,
//           message: "Slug already exists",
//         });
//       }
//     }

//     const hindiTranslation = {
//       hi: {
//         title: title || "",

//         subtitle: subtitle || "",

//         content: normalizeTranslationContent(content),
//       },
//     };

//     if (draft) {
//       draft.title = title || "";

//       draft.subtitle = subtitle || "";

//       if (slug && slug.trim()) {
//         draft.slug = slug.trim();
//       }

//       draft.categories = parsedCategories;

//       draft.videoType = videoType;

//       draft.content =
//         typeof content === "string" ? content : JSON.stringify(content || {});

//       draft.translations = hindiTranslation;

//       if (req.file) {
//         draft.thumbnail = req.file.filename;
//       }

//       await draft.save();
//     } else {
//       draft = await News.create({
//         title: title || "",

//         subtitle: subtitle || "",

//         ...(slug && slug.trim()
//           ? {
//             slug: slug.trim(),
//           }
//           : {}),

//         categories: parsedCategories,

//         videoType,

//         translations: hindiTranslation,

//         content:
//           typeof content === "string" ? content : JSON.stringify(content || {}),

//         type: 2,

//         author: req.body.author,

//         thumbnail: req.file?.filename || "",

//         youtubeUrl: "",
//       });
//     }

//     return res.json({
//       status: true,

//       message: "Draft auto-saved",

//       data: draft,
//     });
//   } catch (error) {
//     console.error("AUTO SAVE ERROR:", error);

//     return res.status(500).json({
//       status: false,

//       message: "Auto save failed",

//       error: error.message,
//     });
//   }
// };

// export const increaseView = async (req, res) => {
//   try {
//     const { id } = req.params;

//     await News.findByIdAndUpdate(id, {
//       $inc: {
//         views: 1,
//       },
//     });

//     return res.json({
//       status: true,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getTrendingNews = async (req, res) => {
//   try {
//     const { limit = 10 } = req.query;

//     const lang = getLanguage(req);

//     const last7Days = new Date();

//     last7Days.setDate(last7Days.getDate() - 7);

//     const news = await News.find({
//       type: 1,

//       createdAt: {
//         $gte: last7Days,
//       },
//     })
//       .populate("author", "name")
//       .populate("categories", "name slug")
//       .sort({
//         views: -1,

//         createdAt: -1,
//       })
//       .limit(parseInt(limit));

//     const translatedNews = news.map((item) => applyTranslation(item, lang));

//     return res.status(200).json({
//       status: true,

//       total: news.length,

//       data: translatedNews,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getPopularNews = async (req, res) => {
//   try {
//     const { limit = 10 } = req.query;

//     const lang = getLanguage(req);

//     const news = await News.find({
//       type: 1,
//     })
//       .populate("author", "name")
//       .populate("categories", "name slug")
//       .sort({
//         views: -1,

//         createdAt: -1,
//       })
//       .limit(parseInt(limit));

//     const translatedNews = news.map((item) => applyTranslation(item, lang));

//     return res.status(200).json({
//       status: true,

//       total: news.length,

//       data: translatedNews,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const increaseShare = async (req, res) => {
//   try {
//     const { id } = req.params;

//     await News.findByIdAndUpdate(id, {
//       $inc: {
//         shares: 1,
//       },
//     });

//     return res.json({
//       status: true,

//       message: "Share updated",
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getMostSharedNews = async (req, res) => {
//   try {
//     const { limit = 5 } = req.query;

//     const lang = getLanguage(req);

//     const news = await News.find({
//       type: 1,
//     })
//       .populate("author", "name")
//       .populate("categories", "name slug")
//       .sort({
//         shares: -1,

//         createdAt: -1,
//       })
//       .limit(parseInt(limit));

//     const translatedNews = news.map((item) => applyTranslation(item, lang));

//     return res.status(200).json({
//       status: true,

//       total: news.length,

//       data: translatedNews,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const getVideoNews = async (req, res) => {
//   try {
//     const { page = 1, limit = 10 } = req.query;

//     const lang = getLanguage(req);

//     const pageNumber = parseInt(page);

//     const limitNumber = parseInt(limit);

//     const skip = (pageNumber - 1) * limitNumber;

//     const query = {
//       type: 1,

//       videoType: 1,
//     };

//     const news = await News.find(query)
//       .populate("author", "name")
//       .populate("categories", "name slug")
//       .sort({
//         createdAt: -1,
//       })
//       .skip(skip)
//       .limit(limitNumber);

//     const total = await News.countDocuments(query);

//     const translatedNews = news.map((item) => applyTranslation(item, lang));

//     return res.status(200).json({
//       status: true,

//       total,

//       totalPages: Math.ceil(total / limitNumber),

//       data: translatedNews,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };

// export const previousNextNews = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const lang = getLanguage(req);

//     const currentNews = await News.findById(id);

//     if (!currentNews) {
//       return res.status(404).json({
//         success: false,

//         message: "News not found",
//       });
//     }

//     const previous = await News.findOne({
//       type: 1,

//       createdAt: {
//         $lt: currentNews.createdAt,
//       },
//     })
//       .sort({
//         createdAt: -1,
//       })
//       .select("_id title subtitle slug translations");

//     const next = await News.findOne({
//       type: 1,

//       createdAt: {
//         $gt: currentNews.createdAt,
//       },
//     })
//       .sort({
//         createdAt: 1,
//       })
//       .select("_id title subtitle slug translations");

//     return res.json({
//       success: true,

//       previous: previous ? applyTranslation(previous, lang) : null,

//       next: next ? applyTranslation(next, lang) : null,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,

//       message: error.message,
//     });
//   }
// };

// export const getMostViewedLast24Hours = async (req, res) => {
//   try {
//     const limit = Math.min(
//       Math.max(parseInt(req.query.limit) || 7, 1),
//       50
//     );

//     const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

//     const mostViewedNews = await NewsView.aggregate([
//       {
//         $match: {
//           viewedAt: { $gte: last24Hours },
//         },
//       },
//       {
//         $group: {
//           _id: "$newsId",
//           recentViews: { $sum: 1 },
//         },
//       },
//       {
//         $lookup: {
//           from: "news",
//           localField: "_id",
//           foreignField: "_id",
//           as: "news",
//         },
//       },
//       {
//         $unwind: "$news",
//       },
//       {
//         $match: {
//           "news.type": 1,
//         },
//       },
//       {
//         $sort: {
//           recentViews: -1,
//         },
//       },
//       {
//         $limit: limit,
//       },
//       {
//         $project: {
//           _id: "$news._id",
//           title: "$news.title",
//           subtitle: "$news.subtitle",
//           slug: "$news.slug",
//           thumbnail: "$news.thumbnail",
//           views: "$news.views",
//           recentViews: 1,
//           createdAt: "$news.createdAt",
//         },
//       },
//     ]);

//     return res.status(200).json({
//       status: true,
//       period: "last_24_hours",
//       total: mostViewedNews.length,
//       data: mostViewedNews,
//     });
//   } catch (error) {
//     console.error("Get Most Viewed Last 24 Hours Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//       data: [],
//     });
//   }
// };


// export const getOgImage = async (req, res) => {
//   try {
//     const filename = path.basename(req.params.filename || "");
//     const filePath = path.resolve(process.cwd(), "uploads", "images", filename);

//     if (!fs.existsSync(filePath)) {
//       return res.status(404).send("Image not found");
//     }

//     const buffer = await sharp(filePath)
//       .resize(1200, 630, { fit: "cover", position: "center" })
//       .jpeg({ quality: 80, mozjpeg: true })
//       .toBuffer();

//     res.set({
//       "Content-Type": "image/jpeg",
//       "Cache-Control": "public, max-age=86400",
//     });
//     return res.send(buffer);
//   } catch (error) {
//     console.error("OG Image Error:", error);
//     return res.status(500).send("Unable to process image");
//   }
// };

// export const shareNews = async (req, res) => {
//   try {
//     const news = await News.findOne({
//       slug: req.params.slug,
//       type: 1,
//     }).populate("categories", "slug name");

//     if (!news) {
//       return res.status(404).send("News not found");
//     }

//     const categorySlug = news.categories?.[0]?.slug || "news";
//     const frontendUrl = `https://charchitrajnit.com/${categorySlug}/${news.slug}`;
//     const sharePageUrl = `https://api.charchitrajnit.com/api/news/share/${news.slug}`;

//   let image = "https://charchitrajnit.com/default-news-image.jpg";
//     if (news.thumbnail) {
//       image = news.thumbnail.startsWith("http")
//         ? news.thumbnail
//         : `https://api.charchitrajnit.com/api/news/og-image/${encodeURIComponent(news.thumbnail)}`;
//     }

//     return res.render("share", {
//       title: news.title || "Charchit Rajnit",
//       description:
//         news.subtitle ||
//         news.metaDescription ||
//         "Latest news from Charchit Rajnit",
//       image,
//       url: sharePageUrl,
//       frontendUrl,
//     });
//   } catch (error) {
//     console.error("shareNews error:", error);
//     return res.status(500).send("Unable to load news");
//   }
// };


// export const getLiveStatus = async (req, res) => {
//   try {
//     const API_KEY = process.env.YOUTUBE_API_KEY;

//     const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;

//     console.log("API KEY:", API_KEY);

//     console.log("CHANNEL:", CHANNEL_ID);

//     const url = "https://www.googleapis.com/youtube/v3/search";

//     const response = await axios.get(url, {
//       params: {
//         part: "snippet",

//         channelId: CHANNEL_ID,

//         eventType: "live",

//         type: "video",

//         key: API_KEY,
//       },
//     });

//     if (response.data.items.length > 0) {
//       const live = response.data.items[0];

//       return res.json({
//         status: true,

//         isLive: true,

//         videoId: live.id.videoId,

//         title: live.snippet.title,

//         thumbnail: live.snippet.thumbnails.high.url,
//       });
//     }

//     return res.json({
//       status: true,

//       isLive: false,
//     });
//   } catch (error) {
//     console.log("========== GOOGLE ERROR ==========");

//     if (error.response) {
//       console.log(error.response.status);

//       console.log(JSON.stringify(error.response.data, null, 2));

//       return res.status(error.response.status).json(error.response.data);
//     }

//     console.log(error.message);

//     return res.status(500).json({
//       status: false,

//       message: error.message,
//     });
//   }
// };


// export const newsMeta = async (req, res) => {
//   try {
//     const news = await News.findOne({
//       slug: req.params.slug,
//       type: 1,
//     }).populate("categories", "slug name");

//     if (!news) {
//       return res.status(404).send("News not found");
//     }

//     const escapeHtml = (str = "") =>
//       String(str)
//         .replace(/&/g, "&amp;")
//         .replace(/"/g, "&quot;")
//         .replace(/</g, "&lt;")
//         .replace(/>/g, "&gt;");

//     const categorySlug = news.categories?.[0]?.slug || "news";
//     const frontendUrl = `https://charchitrajnit.com/${categorySlug}/${news.slug}`;

//     let image = "https://charchitrajnit.com/default-news-image.jpg";
//     if (news.thumbnail) {
//       image = news.thumbnail.startsWith("http")
//         ? news.thumbnail
//         : `https://api.charchitrajnit.com/uploads/images/${encodeURIComponent(news.thumbnail)}`;
//     }

//     const title = escapeHtml(news.title || "Charchit Rajnit");
//     const description = escapeHtml(
//       news.subtitle || news.metaDescription || "Latest news from Charchit Rajnit"
//     );

//     res.send(`<!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8">
//   <title>${title}</title>
//   <meta name="description" content="${description}">
//   <meta property="og:type" content="article">
//   <meta property="og:site_name" content="Charchit Rajnit">
//   <meta property="og:title" content="${title}">
//   <meta property="og:description" content="${description}">
//   <meta property="og:image" content="${image}">
//   <meta property="og:image:secure_url" content="${image}">
//   <meta property="og:image:width" content="1200">
//   <meta property="og:image:height" content="630">
//   <meta property="og:url" content="${frontendUrl}">
//   <meta name="twitter:card" content="summary_large_image">
//   <meta name="twitter:title" content="${title}">
//   <meta name="twitter:description" content="${description}">
//   <meta name="twitter:image" content="${image}">
//   <script>
//     window.location.replace("${frontendUrl}");
//   </script>
// </head>
// <body>Redirecting...</body>
// </html>`);
//   } catch (error) {
//     res.status(500).send(error.message);
//   }
// };

// export const searchNews = async (req, res) => {
//   try {
//     const q = req.query.q?.trim();

//     const lang = getLanguage(req);

//     if (!q) {
//       return res.status(200).json({
//         status: true,
//         total: 0,
//         data: [],
//       });
//     }

//     // Escape special regex characters in the search keyword
//     const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

//     const searchRegex = {
//       $regex: escapedQuery,
//       $options: "i",
//     };

//     const query = {
//       type: 1,
//       $or: [
//         { title: searchRegex },
//         { subtitle: searchRegex },
//         { [`translations.${lang}.title`]: searchRegex },
//         { [`translations.${lang}.subtitle`]: searchRegex },
//         { "translations.hi.title": searchRegex },
//         { "translations.hi.subtitle": searchRegex },
//       ],
//     };

//     const news = await News.find(query)
//       .populate("author", "name")
//       .populate("categories", "name slug")
//       .sort({ createdAt: -1 })
//       .limit(20);

//     const translatedNews = news.map((item) => applyTranslation(item, lang));

//     return res.status(200).json({
//       status: true,
//       total: translatedNews.length,
//       data: translatedNews,
//     });
//   } catch (error) {
//     console.error("Search news error:", error);

//     return res.status(500).json({
//       status: false,
//       message: "Failed to search news",
//       data: [],
//     });
//   }
// };


import axios from "axios";
import mongoose from "mongoose";
import News from "../models/News.js";

import { sendNotification } from "../services/sendNotification.js";
import NotificationToken from "../models/NotificationToken.js";
import { TranslationServiceClient } from "@google-cloud/translate";
import NewsView from "../models/NewsView.js";
const SUPPORTED_LANGUAGES = ["en", "hi", "ur", "bn", "mr"];

const TRANSLATION_TARGETS = ["en", "ur", "bn", "mr"];

const getLanguage = (req) => {
  const lang = req.query.lang || "en";

  return SUPPORTED_LANGUAGES.includes(lang) ? lang : "en";
};

const normalizeTranslationContent = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  return JSON.stringify(value);
};

const applyTranslation = (news, lang = "en") => {
  if (!news) return news;

  const item = news.toObject ? news.toObject() : { ...news };

  const translation = item.translations?.[lang] || {};

  item.title = translation.title || item.title || "";

  item.subtitle = translation.subtitle || item.subtitle || "";

  item.content = translation.content || item.content || {};

  if (Array.isArray(item.categories)) {
    item.categories = item.categories.map((category) => {
      if (!category) return category;

      const categoryTranslation = category.translations?.[lang]?.name?.trim();

      return {
        ...category,
        name: categoryTranslation || category.name || "",
      };
    });
  }

  return item;
};

const googleTranslationConfig = () => ({
  projectIdConfigured: Boolean(process.env.GOOGLE_CLOUD_PROJECT_ID),
  credentialsPathConfigured: Boolean(
    process.env.GOOGLE_APPLICATION_CREDENTIALS,
  ),
});

const generateGoogleTranslations = async ({ title, subtitle, content }) => {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;

  if (!projectId) {
    throw new Error(
      "GOOGLE_CLOUD_PROJECT_ID is not configured in the backend .env file.",
    );
  }

  const normalizedContent = normalizeTranslationContent(content);

  const translations = {
    hi: {
      title: title || "",
      subtitle: subtitle || "",
      content: normalizedContent,
    },
  };

  const translationClient = new TranslationServiceClient();

  const sourceValues = {
    title: title || "",
    subtitle: subtitle || "",
    content: normalizedContent,
  };

  for (const target of TRANSLATION_TARGETS) {
    try {
      console.log(`Translating Hindi news: hi -> ${target}`);

      const contents = [
        sourceValues.title,
        sourceValues.subtitle,
        sourceValues.content,
      ];

      const [response] = await translationClient.translateText({
        parent: `projects/${projectId}/locations/global`,
        contents,
        mimeType: "text/html",
        sourceLanguageCode: "hi",
        targetLanguageCode: target,
      });

      const values = response?.translations || [];

      translations[target] = {
        title: values[0]?.translatedText || "",
        subtitle: values[1]?.translatedText || "",
        content: values[2]?.translatedText || "",
      };

      console.log(
        `Translation completed: hi -> ${target} | ` +
        `title=${Boolean(translations[target].title)} | ` +
        `subtitle=${Boolean(translations[target].subtitle)} | ` +
        `content=${Boolean(translations[target].content)}`,
      );
    } catch (error) {
      console.error(`Google Translation failed for ${target}:`);

      if (error?.message) {
        console.error(error.message);
      }

      if (error?.details) {
        console.error(error.details);
      }

      translations[target] = {
        title: "",
        subtitle: "",
        content: "",
      };
    }
  }

  return translations;
};

const getTranslationStatus = (translations = {}) => {
  return Object.fromEntries(
    TRANSLATION_TARGETS.map((language) => [
      language,
      Boolean(
        translations?.[language]?.title ||
        translations?.[language]?.subtitle ||
        translations?.[language]?.content,
      ),
    ]),
  );
};

export const createNews = async (req, res) => {
  try {
    const {
      title,
      sub_title,
      video_type,
      youtube_url,
      content,
      slug,
      type,
      scheduledAt,
      thumbnailCaption,
    } = req.body;

    let categories = [];

    try {
      categories = JSON.parse(req.body.categories || "[]");
    } catch (err) {
      categories = [];
    }

    categories = categories
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    let scheduledDate = null;

    if (scheduledAt) {
      scheduledDate = new Date(new Date(scheduledAt).getTime() - 19800000);
    }

    const existingNews = await News.findOne({
      title: title.trim(),

      author: req.body.author,

      type: 1,
    });

    if (existingNews) {
      return res.status(400).json({
        status: false,
        message: "News already exists",
      });
    }

    if (slug && slug.trim()) {
      const existingSlug = await News.findOne({
        slug: slug.trim(),
      });

      if (existingSlug) {
        return res.status(400).json({
          status: false,
          message: "Slug already exists",
        });
      }
    }

    console.log("========================================");

    // console.log("Generating automatic translations...");

    // const translations = await generateGoogleTranslations({
    //   title,
    //   subtitle: sub_titconsole.log("Generating automatic translations...");

  
    console.log("========================================");
    console.log("Generating automatic translations...");

    let translations = {};

    try {
      translations = await generateGoogleTranslations({
        title: title || "",
        subtitle: sub_title || "",
        content: content || "",
      });
    } catch (translationError) {
      console.error("Translation failed:", translationError.message);

      // Allow news creation even if translation fails
      translations = {};
    }

    console.log("Automatic translations completed.");
    console.log("========================================");


    const createdNews = await News.create({
      title: title || "",

      subtitle: sub_title || "",

      content: content || "",

      translations,

      author: req.body.author,

      categories,

      ...(slug && slug.trim()
        ? {
          slug: slug.trim(),
        }
        : {}),

      videoType: video_type,

      youtubeUrl: youtube_url || "",

      type: Number(type),

      scheduledAt: scheduledDate,

      isScheduled: Number(type) === 3,

      thumbnail: req.file?.filename || "",
      thumbnailCaption: thumbnailCaption || '',
    });

    if (Number(createdNews.type) === 1) {
      console.log("=================================");

      console.log("Sending Push Notification...");

      console.log("News:", createdNews.title);

      const tokens = await NotificationToken.find();

      console.log("Total Tokens:", tokens.length);

      if (tokens.length > 0) {
        await sendNotification(
          tokens.map((item) => item.token),
          createdNews,
        );

        console.log("Push Notification Sent");
      } else {
        console.log("No Device Tokens Found");
      }

      console.log("=================================");
    }

    const news = await News.findById(createdNews._id)
      .populate("author", "name email")
      .populate("categories", "name slug");

    return res.status(201).json({
      status: true,

      message: "News created successfully",

      data: news,
    });
  } catch (error) {
    console.error("Create News Error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "News already exists",
      });
    }

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getNews = async (req, res) => {
  try {
    const { page = 1, limit } = req.query;

    const lang = getLanguage(req);

    const query = {
      type: 1,
    };

    let newsQuery = News.find(query)
      .populate("author", "name email")
      .populate("categories", "name slug")
      .sort({
        createdAt: -1,
      });

    if (limit) {
      const pageNumber = parseInt(page);

      const limitNumber = parseInt(limit);

      newsQuery = newsQuery
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber);
    }

    const news = await newsQuery;

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    const total = await News.countDocuments(query);

    return res.status(200).json({
      status: true,

      total,

      totalPages: limit ? Math.ceil(total / parseInt(limit)) : 1,

      data: translatedNews,
    });
  } catch (error) {
    console.error("Get News Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getAllDraftNews = async (req, res) => {
  try {
    const { page = 1, limit = 10, author } = req.query;

    const query = {
      type: 2,
    };


    if (author) {
      if (!mongoose.Types.ObjectId.isValid(author)) {
        return res.status(400).json({
          status: false,
          message: "Invalid author ID",
        });
      }

      query.author = author;
    }

    const pageNumber = parseInt(page);

    const limitNumber = parseInt(limit);

    const skip = (pageNumber - 1) * limitNumber;


    const news = await News.find(query)
      .populate("author", "name email profileImage")
      .populate("categories", "name slug")
      .sort({
        updatedAt: -1,
      })
      .skip(skip)
      .limit(limitNumber);

    const total = await News.countDocuments(query);

    return res.status(200).json({
      status: true,

      total,

      page: pageNumber,

      limit: limitNumber,

      totalPages: Math.ceil(total / limitNumber),

      data: news,
    });
  } catch (error) {
    console.error("Get All Draft News Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getScheduleNews = async (req, res) => {
  try {
    const news = await News.find({
      type: 3,
    })
      .populate("author", "name email")
      .populate("categories", "name slug")
      .sort({ scheduledAt: 1, createdAt: -1 });

    return res.status(200).json({
      status: true,
      total: news.length,
      data: news,
    });
  } catch (error) {
    console.error("Get Scheduled News Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
      data: [],
    });
  }
};

export const getAllNewsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const { page = 1, limit = 6 } = req.query;

    const lang = getLanguage(req);

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        status: false,
        message: "Invalid category ID",
      });
    }

    const pageNumber = parseInt(page);

    const limitNumber = parseInt(limit);

    const skip = (pageNumber - 1) * limitNumber;

    const query = {
      categories: {
        $in: [categoryId],
      },

      type: 1,
    };

    const news = await News.find(query)
      .populate("categories", "name slug _id")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limitNumber);

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    const total = await News.countDocuments(query);

    return res.status(200).json({
      status: true,

      totalPages: Math.ceil(total / limitNumber),

      total,

      data: translatedNews,
    });
  } catch (error) {
    console.error("Get News By Category Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getNewsBySlug = async (req, res) => {
  try {
    const lang = getLanguage(req);

    const oldSlug = req.params.slug;

    const slugRedirects = {
      "-2": "haryana-ko-mili-badi-jimmedari-cpa-zone-2-ki-karegi-mezbani",

      30: "sapa-ko-bada-jhatka-30-padadhikariyon-ne-thama-subhaspa-ka-daman",

      sc: "lakhimpur-hinsa-case-mein-dheeme-trial-par-sc-sakht-ashish-mishra-mamle-mein-mangi-nayi-report",

      "up--": "up-mein-congress-spa-ka-hoga-safaya-keshav",
    };

    if (slugRedirects[oldSlug]) {
      const newSlug = slugRedirects[oldSlug];

      return res.redirect(301, `/news/${newSlug}`);
    }

    const news = await News.findOne({
      slug: oldSlug,
    })
      .populate("author", "name email profileImage isVerified")
      .populate("categories", "name slug _id");

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      status: true,

      data: applyTranslation(news, lang),
    });
  } catch (error) {
    console.error("Get News By Slug Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getNewsById = async (req, res) => {
  try {
    const lang = getLanguage(req);

    const { id } = req.params;

    const news = await News.findById(id).populate("categories", "name slug");

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      status: true,

      data: applyTranslation(news, lang),
    });
  } catch (error) {
    console.error("Get News By ID Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const updateNews = async (req, res) => {
  try {
    const {
      id,
      title,
      sub_title,
      video_type,
      youtube_url,
      content,
      slug,
      type,
      scheduledAt,
      thumbnailCaption,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid news ID",
      });
    }

    const news = await News.findById(id);

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    let categories = [];

    try {
      categories = JSON.parse(req.body.categories || "[]");
    } catch (error) {
      categories = [];
    }

    categories = categories
      .filter((categoryId) => mongoose.Types.ObjectId.isValid(categoryId))
      .map((categoryId) => new mongoose.Types.ObjectId(categoryId));

    if (slug && slug.trim()) {
      const existingSlug = await News.findOne({
        slug: slug.trim(),

        _id: {
          $ne: id,
        },
      });

      if (existingSlug) {
        return res.status(400).json({
          status: false,
          message: "Slug already exists",
        });
      }
    }

    console.log("========================================");

    console.log("Generating translations for updated news...");

    const automaticTranslations = await generateGoogleTranslations({
      title,
      subtitle: sub_title,
      content,
    });

    console.log("Updated translations generated.");

    console.log("========================================");

    let scheduledDate = null;

    if (scheduledAt) {
      scheduledDate = new Date(new Date(scheduledAt).getTime() - 19800000);
    }

    news.title = title || "";

    news.subtitle = sub_title || "";

    news.content = content || "";

    news.categories = categories;

    news.videoType = video_type;

    news.youtubeUrl = youtube_url || "";

    news.translations = automaticTranslations;
    news.thumbnailCaption = req.body.thumbnailCaption || ''

    if (slug && slug.trim()) {
      news.slug = slug.trim();
    }

    if (type !== undefined) {
      news.type = Number(type);

      news.isScheduled = Number(type) === 3;
    }

    news.scheduledAt = scheduledDate;

    if (req.file) {
      news.thumbnail = req.file.filename;
    }

    await news.save();

    if (Number(news.type) === 1) {
      console.log("================================");

      console.log("Sending Notification...");

      console.log("News:", news.title);

      const tokens = await NotificationToken.find().select("token");

      console.log("Total Tokens:", tokens.length);

      if (tokens.length > 0) {
        await sendNotification(
          tokens.map((item) => item.token),
          news,
        );

        console.log("Notification Sent Successfully");
      } else {
        console.log("No Device Tokens Found");
      }

      console.log("================================");
    }

    const updatedNews = await News.findById(news._id)
      .populate("author", "name email profileImage")
      .populate("categories", "name slug");

    return res.status(200).json({
      status: true,

      message: "News updated successfully",

      data: updatedNews,
    });
  } catch (error) {
    console.error("Update News Error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "News already exists",
      });
    }

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const deleteNews = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid news ID",
      });
    }

    const news = await News.findByIdAndDelete(id);

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      status: true,

      message: "News deleted successfully",
    });
  } catch (error) {
    console.error("Delete News Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getAllNewsByAuthorId = async (req, res) => {
  try {
    const { authorId } = req.params;

    const { page = 1, limit = 10 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(authorId)) {
      return res.status(400).json({
        status: false,
        message: "Invalid author ID",
      });
    }

    const pageNumber = parseInt(page);

    const limitNumber = parseInt(limit);

    const skip = (pageNumber - 1) * limitNumber;

    const query = {
      author: authorId,
    };

    const news = await News.find(query)
      .populate("author", "name email profileImage")
      .populate("categories", "name slug")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limitNumber);

    const total = await News.countDocuments(query);

    return res.status(200).json({
      status: true,

      totalPages: Math.ceil(total / limitNumber),

      total,

      data: news,
    });
  } catch (error) {
    console.error("Get News By Author Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const autoSaveNews = async (req, res) => {
  try {
    const { title, subtitle, categories, videoType, content, slug } = req.body;

    let parsedCategories = [];

    try {
      parsedCategories = JSON.parse(categories || "[]");
    } catch (error) {
      parsedCategories = [];
    }

    parsedCategories = parsedCategories
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    let draft = await News.findOne({
      author: req.body.author,

      type: 2,
    }).sort({
      updatedAt: -1,
    });

    if (slug && slug.trim()) {
      const existingSlug = await News.findOne({
        slug: slug.trim(),

        _id: {
          $ne: draft?._id,
        },
      });

      if (existingSlug) {
        return res.status(400).json({
          status: false,
          message: "Slug already exists",
        });
      }
    }

    const hindiTranslation = {
      hi: {
        title: title || "",

        subtitle: subtitle || "",

        content: normalizeTranslationContent(content),
      },
    };

    if (draft) {
      draft.title = title || "";

      draft.subtitle = subtitle || "";

      if (slug && slug.trim()) {
        draft.slug = slug.trim();
      }

      draft.categories = parsedCategories;

      draft.videoType = videoType;

      draft.content =
        typeof content === "string" ? content : JSON.stringify(content || {});

      draft.translations = hindiTranslation;

      if (req.file) {
        draft.thumbnail = req.file.filename;
      }

      await draft.save();
    } else {
      draft = await News.create({
        title: title || "",

        subtitle: subtitle || "",

        ...(slug && slug.trim()
          ? {
            slug: slug.trim(),
          }
          : {}),

        categories: parsedCategories,

        videoType,

        translations: hindiTranslation,

        content:
          typeof content === "string" ? content : JSON.stringify(content || {}),

        type: 2,

        author: req.body.author,

        thumbnail: req.file?.filename || "",

        youtubeUrl: "",
      });
    }

    return res.json({
      status: true,

      message: "Draft auto-saved",

      data: draft,
    });
  } catch (error) {
    console.error("AUTO SAVE ERROR:", error);

    return res.status(500).json({
      status: false,

      message: "Auto save failed",

      error: error.message,
    });
  }
};

// export const increaseView = async (req, res) => {
//   try {
//     const { id } = req.params;

//     await News.findByIdAndUpdate(id, {
//       $inc: {
//         views: 1,
//       },
//     });

//     return res.json({
//       status: true,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };


// export const increaseView = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const news = await News.findByIdAndUpdate(
//       id,
//       {
//         $inc: { views: 1 },
//       },
//       { new: true }
//     );

//     if (!news) {
//       return res.status(404).json({
//         status: false,
//         message: "News not found",
//       });
//     }

//     // Save this individual view with its timestamp
//     await NewsView.create({
//       newsId: news._id,
//       viewedAt: new Date(),
//     });

//     return res.json({
//       status: true,
//       message: "View counted successfully",
//     });
//   } catch (error) {
//     console.error("Increase View Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: error.message,
//     });
//   }
// };


// export const increaseView = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const news = await News.findByIdAndUpdate(
//       id,
//       { $inc: { views: 1 } },
//       { new: true }
//     );

//     if (!news) {
//       return res.status(404).json({
//         status: false,
//         message: "News not found",
//       });
//     }

//     await NewsView.create({
//       newsId: news._id,
//       viewerId: req.userId || null,
//       viewedAt: new Date(),
//     });

//     return res.json({
//       status: true,
//       message: "View counted successfully",
//     });
//   } catch (error) {
//     console.error("Increase View Error:", error);

//     return res.status(500).json({
//       status: false,
//       message: "Unable to count view",
//     });
//   }
// };


export const increaseView = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    await NewsView.create({
      newsId: news._id,
      viewerId: req.viewerId || null,
      viewerType: req.viewerType || "anonymous",
      viewedAt: new Date(),
    });

    return res.json({
      status: true,
      message: "View counted successfully",
    });
  } catch (error) {
    console.error("Increase View Error:", error);

    return res.status(500).json({
      status: false,
      message: "Unable to count view",
    });
  }
};


export const getMostViewedLast24Hours = async (req, res) => {
  try {
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 7, 1),
      50
    );

    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const mostViewedNews = await NewsView.aggregate([
      {
        $match: {
          viewedAt: { $gte: last24Hours },
        },
      },
      {
        $group: {
          _id: "$newsId",
          recentViews: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "news",
          localField: "_id",
          foreignField: "_id",
          as: "news",
        },
      },
      {
        $unwind: "$news",
      },
      {
        $match: {
          "news.type": 1,
        },
      },
      {
        $sort: {
          recentViews: -1,
        },
      },
      {
        $limit: limit,
      },
      {
        $project: {
          _id: "$news._id",
          title: "$news.title",
          subtitle: "$news.subtitle",
          slug: "$news.slug",
          thumbnail: "$news.thumbnail",
          views: "$news.views",
          recentViews: 1,
          createdAt: "$news.createdAt",
        },
      },
    ]);

    return res.status(200).json({
      status: true,
      period: "last_24_hours",
      total: mostViewedNews.length,
      data: mostViewedNews,
    });
  } catch (error) {
    console.error("Get Most Viewed Last 24 Hours Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
      data: [],
    });
  }
};



export const getTrendingNews = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const lang = getLanguage(req);

    const last7Days = new Date();

    last7Days.setDate(last7Days.getDate() - 7);

    const news = await News.find({
      type: 1,

      createdAt: {
        $gte: last7Days,
      },
    })
      .populate("author", "name")
      .populate("categories", "name slug")
      .sort({
        views: -1,

        createdAt: -1,
      })
      .limit(parseInt(limit));

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    return res.status(200).json({
      status: true,

      total: news.length,

      data: translatedNews,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getPopularNews = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const lang = getLanguage(req);

    const news = await News.find({
      type: 1,
    })
      .populate("author", "name")
      .populate("categories", "name slug")
      .sort({
        views: -1,

        createdAt: -1,
      })
      .limit(parseInt(limit));

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    return res.status(200).json({
      status: true,

      total: news.length,

      data: translatedNews,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const increaseShare = async (req, res) => {
  try {
    const { id } = req.params;

    await News.findByIdAndUpdate(id, {
      $inc: {
        shares: 1,
      },
    });

    return res.json({
      status: true,

      message: "Share updated",
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getMostSharedNews = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const lang = getLanguage(req);

    const news = await News.find({
      type: 1,
    })
      .populate("author", "name")
      .populate("categories", "name slug")
      .sort({
        shares: -1,

        createdAt: -1,
      })
      .limit(parseInt(limit));

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    return res.status(200).json({
      status: true,

      total: news.length,

      data: translatedNews,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getVideoNews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const lang = getLanguage(req);

    const pageNumber = parseInt(page);

    const limitNumber = parseInt(limit);

    const skip = (pageNumber - 1) * limitNumber;

    const query = {
      type: 1,

      videoType: 1,
    };

    const news = await News.find(query)
      .populate("author", "name")
      .populate("categories", "name slug")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limitNumber);

    const total = await News.countDocuments(query);

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    return res.status(200).json({
      status: true,

      total,

      totalPages: Math.ceil(total / limitNumber),

      data: translatedNews,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const previousNextNews = async (req, res) => {
  try {
    const { id } = req.params;

    const lang = getLanguage(req);

    const currentNews = await News.findById(id);

    if (!currentNews) {
      return res.status(404).json({
        success: false,

        message: "News not found",
      });
    }

    const previous = await News.findOne({
      type: 1,

      createdAt: {
        $lt: currentNews.createdAt,
      },
    })
      .sort({
        createdAt: -1,
      })
      .select("_id title subtitle slug translations");

    const next = await News.findOne({
      type: 1,

      createdAt: {
        $gt: currentNews.createdAt,
      },
    })
      .sort({
        createdAt: 1,
      })
      .select("_id title subtitle slug translations");

    return res.json({
      success: true,

      previous: previous ? applyTranslation(previous, lang) : null,

      next: next ? applyTranslation(next, lang) : null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

export const shareNews = async (req, res) => {
  try {
    const news = await News.findOne({
      slug: req.params.slug,
      type: 1,
    });

    if (!news) {
      return res.status(404).send("News not found");
    }

    const frontendUrl = `https://www.bharat19express.com/news/${news.slug}`;

    const image = news.thumbnail
      ? `https://api.bharat19express.com/uploads/images/${news.thumbnail}`
      : "";

    return res.render("share", {
      title: news.title || "Bharat 19 Express",
      description:
        news.subtitle ||
        news.metaDescription ||
        "Latest news from Bharat 19 Express",
      image,
      url: frontendUrl,
      frontendUrl,
    });
  } catch (error) {
    console.error("shareNews error:", error);
    return res.status(500).send("Unable to load news");
  }
};

export const getLiveStatus = async (req, res) => {
  try {
    const API_KEY = process.env.YOUTUBE_API_KEY;

    const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;

    console.log("API KEY:", API_KEY);

    console.log("CHANNEL:", CHANNEL_ID);

    const url = "https://www.googleapis.com/youtube/v3/search";

    const response = await axios.get(url, {
      params: {
        part: "snippet",

        channelId: CHANNEL_ID,

        eventType: "live",

        type: "video",

        key: API_KEY,
      },
    });

    if (response.data.items.length > 0) {
      const live = response.data.items[0];

      return res.json({
        status: true,

        isLive: true,

        videoId: live.id.videoId,

        title: live.snippet.title,

        thumbnail: live.snippet.thumbnails.high.url,
      });
    }

    return res.json({
      status: true,

      isLive: false,
    });
  } catch (error) {
    console.log("========== GOOGLE ERROR ==========");

    if (error.response) {
      console.log(error.response.status);

      console.log(JSON.stringify(error.response.data, null, 2));

      return res.status(error.response.status).json(error.response.data);
    }

    console.log(error.message);

    return res.status(500).json({
      status: false,

      message: error.message,
    });
  }
};

export const newsMeta = async (req, res) => {
  try {
    const news = await News.findOne({
      slug: req.params.slug,

      type: 1,
    });

    if (!news) {
      return res.status(404).send("News not found");
    }

    const image = `https://api.bharat19express.com/uploads/images/${news.thumbnail}`;

    const url = `https://bharat19express.com/news/${news.slug}`;

    res.send(`
<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">

<title>${news.title}</title>

<meta
  name="description"
  content="${news.subtitle || ""}"
>

<meta
  property="og:type"
  content="article"
>

<meta
  property="og:title"
  content="${news.title}"
>

<meta
  property="og:description"
  content="${news.subtitle || ""}"
>

<meta
  property="og:image"
  content="${image}"
>

<meta
  property="og:url"
  content="${url}"
>

<meta
  name="twitter:card"
  content="summary_large_image"
>

<meta
  name="twitter:title"
  content="${news.title}"
>

<meta
  name="twitter:description"
  content="${news.subtitle || ""}"
>

<meta
  name="twitter:image"
  content="${image}"
>

<script>
window.location.href="${url}";
</script>

</head>

<body>

Redirecting...

</body>

</html>
`);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const searchNews = async (req, res) => {
  try {
    const q = req.query.q?.trim();

    const lang = getLanguage(req);

    if (!q) {
      return res.status(200).json({
        status: true,
        total: 0,
        data: [],
      });
    }

    // Escape special regex characters in the search keyword
    const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const searchRegex = {
      $regex: escapedQuery,
      $options: "i",
    };

    const query = {
      type: 1,
      $or: [
        { title: searchRegex },
        { subtitle: searchRegex },
        { [`translations.${lang}.title`]: searchRegex },
        { [`translations.${lang}.subtitle`]: searchRegex },
        { "translations.hi.title": searchRegex },
        { "translations.hi.subtitle": searchRegex },
      ],
    };

    const news = await News.find(query)
      .populate("author", "name")
      .populate("categories", "name slug")
      .sort({ createdAt: -1 })
      .limit(20);

    const translatedNews = news.map((item) => applyTranslation(item, lang));

    return res.status(200).json({
      status: true,
      total: translatedNews.length,
      data: translatedNews,
    });
  } catch (error) {
    console.error("Search news error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to search news",
      data: [],
    });
  }
};
