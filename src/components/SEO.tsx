import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSeoForPath } from "@/lib/seo";
import { applySeo } from "@/lib/applySeo";

const SEO = () => {
  const location = useLocation();

  useEffect(() => {
    applySeo(getSeoForPath(location.pathname));
  }, [location.pathname]);

  return null;
};

export default SEO;
