import { baseApi } from "./baseApi";

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  website?: string; // bot ধরার লুকানো field
}

export const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    sendContactMessage: builder.mutation<{ success: boolean; message: string }, ContactPayload>({
      query: (body) => ({ url: "/contact-messages", method: "POST", body }),
    }),
  }),
});

export const { useSendContactMessageMutation } = contactApi;
