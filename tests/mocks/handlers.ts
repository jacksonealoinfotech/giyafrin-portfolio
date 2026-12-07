import { http, HttpResponse } from 'msw';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS } from '@/constants/api.constants';
import { PERMISSIONS, USER_ROLES } from '@/constants/app.constants';

const baseUrl = appConfig.api.baseUrl;

export const handlers = [
  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.LOGIN}`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };

    if (body.password === 'wrong-password') {
      return HttpResponse.json(
        { message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' },
        { status: HTTP_STATUS.UNAUTHORIZED },
      );
    }

    return HttpResponse.json({
      data: {
        user: {
          id: 'usr_msw_1',
          email: body.email ?? 'admin@enterprise.dev',
          fullName: 'MSW Test User',
          role: USER_ROLES.ADMIN,
          permissions: Object.values(PERMISSIONS),
        },
        tokens: {
          accessToken: 'msw-access-token',
        },
      },
    });
  }),

  http.post(`${baseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, () => {
    return HttpResponse.json({
      data: {
        accessToken: 'refreshed-access-token',
      },
    });
  }),

  http.get(`${baseUrl}${API_ENDPOINTS.PROJECTS.LIST}`, () => {
    return HttpResponse.json({
      data: {
        items: [],
        pagination: {
          page: 1,
          pageSize: 10,
          totalItems: 0,
          totalPages: 1,
        },
      },
    });
  }),
];
