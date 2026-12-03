import { useEffect, useState } from "react";
import Portfolio from "./pages/Portfolio";
import Admin from "./pages/Admin";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectDetail from "./pages/ProjectDetail";
import CertificatesPage from "./pages/CertificatesPage";
import CertificateDetail from "./pages/CertificateDetail";
import ExperiencePage from "./pages/ExperiencePage";

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash || "#/");

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash || "#/");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  if (route === "#/admin") {
    return <Admin />;
  }

  if (route === "#/projects") {
    return <ProjectsPage currentRoute={route} />;
  }

  const projectMatch = route.match(/^#\/projects\/(\d+)$/);
  if (projectMatch) {
    return <ProjectDetail id={projectMatch[1]} currentRoute={route} />;
  }

  if (route === "#/certificates") {
    return <CertificatesPage currentRoute={route} />;
  }

  const certMatch = route.match(/^#\/certificates\/(\d+)$/);
  if (certMatch) {
    return <CertificateDetail id={certMatch[1]} currentRoute={route} />;
  }

  if (route === "#/experience") {
    return <ExperiencePage currentRoute={route} />;
  }

  return <Portfolio currentRoute={route} />;
}
