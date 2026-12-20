import { baseApi } from "./baseApi";

export const paymentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // ===== Customer: online payment (SSLCommerz) =====
        getPaymentConfig: builder.query({
            query: () => ({ url: '/payment/config', method: 'GET' }),
        }),
        initOnlinePayment: builder.mutation({
            query: (orderId: string) => ({
                url: '/payment/init',
                method: 'POST',
                body: { orderId },
            }),
        }),
        getOrderPaymentStatus: builder.query({
            query: (orderRef: string) => ({ url: `/payment/order/${orderRef}/status`, method: 'GET' }),
            providesTags: ['Orders'],
        }),
        getAdminPayments: builder.query({
            query: (params) => ({
                url: '/payments/admin/all',
                method: 'GET',
                params,
            }),
            providesTags: ['Payments'],
        }),
        getPaymentStats: builder.query({
            query: () => ({
                url: '/payments/admin/stats',
                method: 'GET',
            }),
            providesTags: ['Payments'],
        }),
        markCODPaid: builder.mutation({
            query: (id) => ({
                url: `/payments/admin/${id}/cod-paid`,
                method: 'PATCH',
            }),
            invalidatesTags: ['Payments', 'Orders'],
        }),
        refundPayment: builder.mutation({
            query: (id) => ({
                url: `/payments/admin/${id}/refund`,
                method: 'POST',
            }),
            invalidatesTags: ['Payments', 'Orders'],
        }),
    }),
});

export const {
    useGetPaymentConfigQuery,
    useInitOnlinePaymentMutation,
    useGetOrderPaymentStatusQuery,
    useGetAdminPaymentsQuery,
    useGetPaymentStatsQuery,
    useMarkCODPaidMutation,
    useRefundPaymentMutation,
} = paymentApi;
