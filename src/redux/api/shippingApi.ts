
import { baseApi } from "./baseApi";

interface ShippingPreviewResponse {
  success: boolean;
  data: {
    shippingCharge: number;
    isFirstOrder: boolean;
  };
}

// ✅ শুধু local delivery — deliveryType পাঠানোর দরকার নেই
interface ShippingPreviewArgs {
  subtotal: number;
}

export const shippingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Zones
    getZones: builder.query({
      query: () => "/shipping/local",
      providesTags: ["Shipping"],
    }),

    // ✅ Active local shipping config
    getShippingConfig: builder.query<{
      success: boolean;
      data: {
        type: string;
        tiers: Array<{ min: number; max: number; charge: number }>;
        riderCommission: number;
        isActive: boolean;
      };
    }, string | void>({
      query: (type = "local") => `/shipping/${type}`,
      providesTags: ["Shipping"],
    }),

    // ✅ Shipping Charge Preview
    getShippingPreview: builder.query<
      ShippingPreviewResponse,
      ShippingPreviewArgs
    >({
      query: ({ subtotal }) => `/shipping/preview?subtotal=${subtotal}`,
      providesTags: ["Shipping"],
    }),
  }),
});

export const { useGetZonesQuery, useGetShippingConfigQuery, useGetShippingPreviewQuery } = shippingApi;
