// import { createBrowserRouter, RouterProvider } from "react-router-dom";
// import About from "./pages/home/about";
// import Contact from "./pages/home/contact";
// import Post1 from "./pages/home/post1";
// import LayoutTheme2 from "./component/Layout/LayoutTheme2";
// import HomeTwo from "./pages/homeTwo";
// import HomeTwoArchive from "./pages/homeTwo/archive";
// import Category from "./pages/home/category";
// import SubscriberLogin from "./pages/homeTwo/subscriberLogin";
// import SubscriberRegister from "./pages/homeTwo/subscriberRegister";
// import Epaper from "./pages/homeTwo/epaper/Epaper";
// import EpaperReader from "./pages/homeTwo/epaper/EpaperReader";
// import Gallery from "./pages/homeTwo/Gallery";
// import Privacy from "./pages/homeTwo/privacy";
// import SearchNews from "./pages/homeTwo/searchNews";
// const router = createBrowserRouter([
//   {
//     path: "/",
//     Component: LayoutTheme2,
//     children: [
//       {
//         index: true,
//         element: <HomeTwo />,
//       },
//       { path: "/login", element: <SubscriberLogin /> },
//       { path: "/register", element: <SubscriberRegister /> },
//       { path: "/search", element: <SearchNews /> },
//       { path: "/epaper", element: <Epaper /> },
//       { path: "/gallery", element: <Gallery /> },
//       { path: "/privacy", element: <Privacy /> },
//       { path: "/epaper/read/:id", element: <EpaperReader /> },
//       {
//         path: "about",
//         element: <About />,
//       },
//       {
//         path: "archive",
//         element: <HomeTwoArchive />,
//       },
//       {
//         path: "contact",
//         element: <Contact />,
//       },
  
//       {
//         path: "/:categorySlug/:slug",
//         element: <Post1 />,
//       },
    
//       {
//         path: ":categorySlug",
//         element: <Category />,
//       },
//     ],
//   },
 
// ]);

// function Router() {
//   return <RouterProvider router={router} />;
// }

// export default Router;


import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  useParams,
} from "react-router-dom";

import About from "./pages/home/about";
import Contact from "./pages/home/contact";
import Post1 from "./pages/home/post1";
import LayoutTheme2 from "./component/Layout/LayoutTheme2";
import HomeTwo from "./pages/homeTwo";
import HomeTwoArchive from "./pages/homeTwo/archive";
import Category from "./pages/home/category";
import SubscriberLogin from "./pages/homeTwo/subscriberLogin";
import SubscriberRegister from "./pages/homeTwo/subscriberRegister";
import Epaper from "./pages/homeTwo/epaper/Epaper";
import EpaperReader from "./pages/homeTwo/epaper/EpaperReader";
import Gallery from "./pages/homeTwo/Gallery";
import Privacy from "./pages/homeTwo/privacy";
import SearchNews from "./pages/homeTwo/searchNews";

// Redirect old category URLs to new category URLs
function CategoryRedirect() {
  const { categorySlug } = useParams();

  return (
    <Navigate
      to={`/${encodeURIComponent(categorySlug)}`}
      replace
    />
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    Component: LayoutTheme2,

    children: [
      {
        index: true,
        element: <HomeTwo />,
      },

      {
        path: "login",
        element: <SubscriberLogin />,
      },
      {
        path: "register",
        element: <SubscriberRegister />,
      },
      {
        path: "search",
        element: <SearchNews />,
      },
      {
        path: "epaper",
        element: <Epaper />,
      },
      {
        path: "epaper/read/:id",
        element: <EpaperReader />,
      },
      {
        path: "gallery",
        element: <Gallery />,
      },
      {
        path: "privacy",
        element: <Privacy />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "archive",
        element: <HomeTwoArchive />,
      },
      {
        path: "contact",
        element: <Contact />,
      },

      // Old category URL support
      {
        path: "category/:categorySlug",
        element: <CategoryRedirect />,
      },

      // Category listing page
      {
        path: ":categorySlug",
        element: <Category />,
      },

      // News detail page
      {
        path: ":categorySlug/:slug",
        element: <Post1 />,
      },
    ],
  },
]);

function Router() {
  return <RouterProvider router={router} />;
}

export default Router;