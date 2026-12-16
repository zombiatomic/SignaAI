import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PrivacyNoticeProvider } from '@/context/PrivacyNoticeContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AppRoutes } from '@/routes/AppRoutes';

export function renderAppAt(initialRoute = '/') {
  return render(
    <ThemeProvider>
      <PrivacyNoticeProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AppRoutes />
        </MemoryRouter>
      </PrivacyNoticeProvider>
    </ThemeProvider>,
  );
}
