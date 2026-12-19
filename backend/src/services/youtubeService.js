import axios from "axios";

let liveCache = null;
let liveLastFetch = 0;
let liveInFlight = null;
let liveRetryAt = 0;

const OFFLINE_CACHE_MS = 20 * 60 * 1000;
const LIVE_CACHE_MS = 60 * 1000;
const ERROR_RETRY_MS = 5 * 60 * 1000;

// Cache latest videos for 10 minutes
let videosCache = null;
let videosLastFetch = 0;

const YOUTUBE_API_URL = "https://www.googleapis.com/youtube/v3";

// const YOUTUBE_CHANNELS = [
//   {
//     name: "Charchit Rajnit Nation",
//     channelId: "UC0lg7tqrUdlky_u1Wug7uEw",
//   },
//   {
//     name: "Charchit Rajnit Regional",
//     channelId: "UC7_OlirbGWvmG0-0Nc3WedA",
//   },
//   {
//     name: "Charchit Rajnit Entertainment",
//     channelId: "UCkJQAejO5Zx1TaQzzA_3Hvg",
//   },
//   {
//     name: "Charchit Rajnit Express",
//     channelId: "UCygk_AnahPPNje9H3NLK1tA",
//   },
// ];

const YOUTUBE_CHANNELS = [
  {
    name: "Charchit Rajnit",
    // channelId: "UCRtpIFOvdXyrWl0hlJvtjow",
    channelId: "UCRtpIFOvdXyrWl0hlJvtjowv",
  
  },
];

const offlineResult = {
  isLive: false,
  videoId: null,
  title: null,
  channelId: null,
  channelTitle: null,
  thumbnail: null,
  url: null,
};

const formatLiveVideo = (videoId, snippet) => ({
  isLive: true,
  videoId,
  title: snippet?.title || "Live Now",
  channelId: snippet?.channelId || "",
  channelTitle: snippet?.channelTitle || "",
  thumbnail:
    snippet?.thumbnails?.high?.url ||
    snippet?.thumbnails?.medium?.url ||
    snippet?.thumbnails?.default?.url ||
    "",
  url: `https://www.youtube.com/watch?v=${videoId}`,
});

export const checkLiveStatus = async () => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("Missing YOUTUBE_API_KEY");
  }

  const channelIds = [
    ...new Set(
      (process.env.YOUTUBE_CHANNEL_IDS || "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
    ),
  ];

  if (channelIds.length === 0) {
    throw new Error("Missing YOUTUBE_CHANNEL_IDS");
  }

  const now = Date.now();

  // Check active streams frequently without using search quota.
  const cacheDuration = liveCache?.isLive
    ? LIVE_CACHE_MS
    : OFFLINE_CACHE_MS * channelIds.length;

  if (
    liveCache &&
    now - liveLastFetch < cacheDuration
  ) {
    return liveCache;
  }

  // Prevent repeated requests when YouTube API fails.
  if (now < liveRetryAt) {
    throw new Error("YouTube live status temporarily unavailable");
  }

  // Multiple website visitors share the same API request.
  if (liveInFlight) {
    return liveInFlight;
  }

  liveInFlight = (async () => {
    try {
      /*
       * STEP 1:
       * If we already know the live video ID,
       * verify it using the videos endpoint.
       */

      if (liveCache?.isLive && liveCache.videoId) {
        const response = await axios.get(
          `${YOUTUBE_API_URL}/videos`,
          {
            timeout: 10000,
            params: {
              part: "snippet,liveStreamingDetails",
              id: liveCache.videoId,
              key: apiKey,
            },
          }
        );

        const video = response.data?.items?.[0];

        if (
          video &&
          channelIds.includes(video.snippet?.channelId) &&
          video.snippet?.liveBroadcastContent === "live"
        ) {
          liveCache = formatLiveVideo(
            video.id,
            video.snippet
          );

          liveLastFetch = Date.now();
          liveRetryAt = 0;

          return liveCache;
        }
      }

      /*
       * STEP 2:
       * Discover an active livestream.
       */

      const results = await Promise.allSettled(
        channelIds.map(async (channelId) => {
          const response = await axios.get(
            `${YOUTUBE_API_URL}/search`,
            {
              timeout: 10000,

              params: {
                part: "snippet",
                channelId,
                eventType: "live",
                type: "video",
                maxResults: 1,
                key: apiKey,
              },
            }
          );

          const item = response.data?.items?.[0];

          if (!item?.id?.videoId) {
            return null;
          }

          return formatLiveVideo(
            item.id.videoId,
            item.snippet
          );
        })
      );

      const liveStream = results.find(
        (result) =>
          result.status === "fulfilled" &&
          result.value?.isLive
      );

      if (liveStream) {
        liveCache = liveStream.value;
        liveLastFetch = Date.now();
        liveRetryAt = 0;

        return liveCache;
      }

      // Do not report offline if a channel check failed.
      const failedRequest = results.find(
        (result) => result.status === "rejected"
      );

      if (failedRequest) {
        throw failedRequest.reason;
      }

      /*
       * STEP 3:
       * All channel checks succeeded,
       * and no active stream was found.
       */

      liveCache = { ...offlineResult };

      liveLastFetch = Date.now();
      liveRetryAt = 0;

      return liveCache;

    } catch (error) {
      liveRetryAt = Date.now() + ERROR_RETRY_MS;

      console.error("YouTube Live Check Failed:", {
        status: error.response?.status,
        reason:
          error.response?.data?.error?.errors?.[0]?.reason ||
          error.code ||
          "Unknown error",
      });

      // Never cache an API error as a confirmed offline result.
      throw new Error(
        "Unable to check YouTube live status"
      );
    }
  })();

  try {
    return await liveInFlight;
  } finally {
    liveInFlight = null;
  }
};

// export const checkLiveStatus = async () => {
//   if (!process.env.YOUTUBE_API_KEY) {
//     console.error("Missing YOUTUBE_API_KEY");

//     return { isLive: false, videoId: null, title: null };
//   }

//   const channelIds = (
//     process.env.YOUTUBE_CHANNEL_IDS || ""
//   )
//     .split(",")
//     .map((id) => id.trim())
//     .filter(Boolean);

//   if (channelIds.length === 0) {
//     console.error("Missing YOUTUBE_CHANNEL_IDS");

//     return { isLive: false, videoId: null, title: null };
//   }

//   const now = Date.now();

 
//   if (liveCache && now - liveLastFetch < 60 * 60 * 1000) {
//     return liveCache;
//   }

//   try {
//     const results = await Promise.all(
//       channelIds.map(async (channelId) => {
//         try {
//           const response = await axios.get(
//             `${YOUTUBE_API_URL}/search`,
//             {
//               timeout: 10000,
//               params: {
//                 part: "snippet",
//                 channelId,
//                 eventType: "live",
//                 type: "video",
//                 maxResults: 1,
//                 key: process.env.YOUTUBE_API_KEY,
//               },
//             },
//           );

//           const item = response.data?.items?.[0];

//           if (!item?.id?.videoId) {
//             return null;
//           }

//           return {
//             isLive: true,
//             videoId: item.id.videoId,
//             title: item.snippet?.title || "Live Now",
//             channelId,
//             channelTitle: item.snippet?.channelTitle || "",
//             thumbnail:
//               item.snippet?.thumbnails?.high?.url ||
//               item.snippet?.thumbnails?.medium?.url ||
//               item.snippet?.thumbnails?.default?.url ||
//               "",
//             url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
//           };
//         } catch (error) {
//           console.error(
//             `Live check failed for channel ${channelId}:`,
//             error.response?.data || error.message,
//           );

//           return null;
//         }
//       }),
//     );

//     // If ANY channel is live, return its stream.
//     const liveStream = results.find((result) => result !== null);

//     const result = liveStream || {
//       isLive: false,
//       videoId: null,
//       title: null,
//       channelId: null,
//       channelTitle: null,
//       thumbnail: null,
//       url: null,
//     };

//     liveCache = result;
//     liveLastFetch = now;

//     return result;
//   } catch (error) {
//     console.error(
//       "YouTube live status error:",
//       error.response?.data || error.message,
//     );

//     return (
//       liveCache || {
//         isLive: false,
//         videoId: null,
//         title: null,
//       }
//     );
//   }
// };

export const getLatestYouTubeVideos = async () => {
  if (!process.env.YOUTUBE_API_KEY) {
    throw new Error("YOUTUBE_API_KEY is missing");
  }

  const now = Date.now();

  if (videosCache && now - videosLastFetch < 10 * 60 * 1000) {
    return videosCache;
  }

  const channelIds = YOUTUBE_CHANNELS.map((channel) => channel.channelId).join(
    ",",
  );

  const channelResponse = await axios.get(`${YOUTUBE_API_URL}/channels`, {
    timeout: 10000,

    params: {
      part: "contentDetails,snippet",
      id: channelIds,
      key: process.env.YOUTUBE_API_KEY,
    },
  });

  const channelItems = channelResponse.data?.items || [];

  const channelResults = await Promise.all(
    YOUTUBE_CHANNELS.map(async (channel) => {
      const channelData = channelItems.find(
        (item) => item.id === channel.channelId,
      );

      if (!channelData) {
        return {
          channelName: channel.name,

          channelId: channel.channelId,

          channelThumbnail: "",

          videos: [],
        };
      }

      const uploadsPlaylistId =
        channelData.contentDetails?.relatedPlaylists?.uploads;

      if (!uploadsPlaylistId) {
        return {
          channelName: channel.name,

          channelId: channel.channelId,

          channelThumbnail: channelData.snippet?.thumbnails?.default?.url || "",

          videos: [],
        };
      }

      const playlistResponse = await axios.get(
        `${YOUTUBE_API_URL}/playlistItems`,
        {
          timeout: 10000,

          params: {
            part: "snippet,contentDetails",

            playlistId: uploadsPlaylistId,

            maxResults: 20,

            key: process.env.YOUTUBE_API_KEY,
          },
        },
      );

      const videos = (playlistResponse.data?.items || [])
        .map((item) => {
          const videoId = item.contentDetails?.videoId;

          if (!videoId) {
            return null;
          }

          return {
            videoId,

            title: item.snippet?.title || "",

            description: item.snippet?.description || "",

            thumbnail:
              item.snippet?.thumbnails?.high?.url ||
              item.snippet?.thumbnails?.medium?.url ||
              item.snippet?.thumbnails?.default?.url ||
              "",

            publishedAt:
              item.contentDetails?.videoPublishedAt ||
              item.snippet?.publishedAt ||
              "",

            channelName: channel.name,

            channelId: channel.channelId,
          };
        })
        .filter(Boolean);

      videos.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

      return {
        channelName: channel.name,

        channelId: channel.channelId,

        channelThumbnail:
          channelData.snippet?.thumbnails?.high?.url ||
          channelData.snippet?.thumbnails?.default?.url ||
          "",

        videos,
      };
    }),
  );

  videosCache = channelResults;

  videosLastFetch = now;

  return channelResults;
};
