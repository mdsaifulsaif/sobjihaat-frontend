import { baseApi } from './baseApi';

export const categoryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getCategories: builder.query({
            query: (params) => ({
                url: '/categories',
                params,
            }),
            providesTags: ['Categories'],
        }),
    }),
});

export const { useGetCategoriesQuery } = categoryApi;
