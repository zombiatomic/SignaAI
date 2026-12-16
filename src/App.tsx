import { BrowserRouter } from 'react-router-dom';
import { PrivacyNoticeProvider } from '@/context/PrivacyNoticeContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AppRoutes } from '@/routes/AppRoutes';

export function App() {
  return (
    <ThemeProvider>
      <PrivacyNoticeProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </PrivacyNoticeProvider>
    </ThemeProvider>
  );
}

export default App;
