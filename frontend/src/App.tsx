import { MotionConfig } from "motion/react";
import { BrowserRouter } from "react-router-dom";
import { AppRouter } from "./app/router.tsx";
import { Layout } from "./components/layout/Layout.tsx";
import { LanguageProvider } from "./hooks/useLanguage.tsx";
import { LocalityProvider } from "./hooks/useLocality.tsx";
import { ThemeProvider } from "./hooks/useTheme.tsx";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LanguageProvider>
          <LocalityProvider>
            <BrowserRouter>
              <Layout>
                <AppRouter />
              </Layout>
            </BrowserRouter>
          </LocalityProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
