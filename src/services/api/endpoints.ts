const API_PREFIX = "/";

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_PREFIX}users/login`,
    REGISTER: `${API_PREFIX}users/register`,
    ME: `${API_PREFIX}users/me`,
  },

  HOTELS: {
    LIST: `${API_PREFIX}hotels`,
    DETAIL: (hotelId: string) => `${API_PREFIX}hotels/${hotelId}`,
    MY_MANAGED: `${API_PREFIX}hotels/my/managed`,
  },

  MEALS: {
    BY_HOTEL: (hotelId: string) =>
      `${API_PREFIX}hotels/${hotelId}/meals`,
    MANAGE_BY_HOTEL: (hotelId: string) =>
      `${API_PREFIX}hotels/${hotelId}/meals/manage`,
    DETAIL: (hotelId: string, mealId: string) =>
      `${API_PREFIX}hotels/${hotelId}/meals/${mealId}`,
    IMAGE: (hotelId: string, mealId: string) =>
      `${API_PREFIX}hotels/${hotelId}/meals/${mealId}/image`,
  },

  CATEGORIES: {
    BY_HOTEL: (hotelId: string) =>
      `${API_PREFIX}hotels/${hotelId}/categories`,
    MANAGE_BY_HOTEL: (hotelId: string) =>
      `${API_PREFIX}hotels/${hotelId}/categories/manage`,
    DETAIL: (hotelId: string, categoryId: string) =>
      `${API_PREFIX}hotels/${hotelId}/categories/${categoryId}`,
  },

  ORDERS: {
    LIST: `${API_PREFIX}orders/my`,
    CREATE: `${API_PREFIX}orders`,
  },

  HOTEL_ORDERS: {
    LIST: (hotelId: string) => `${API_PREFIX}hotels/${hotelId}/orders`,
    UPDATE_STATUS: (hotelId: string, orderId: string) =>
      `${API_PREFIX}hotels/${hotelId}/orders/${orderId}/status`,
  },



} as const;
