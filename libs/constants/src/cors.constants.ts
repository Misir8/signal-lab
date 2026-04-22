export const ALLOWED_METHODS = [
  'GET',
  'PUT',
  'POST',
  'OPTIONS',
  'DELETE',
  'PATCH',
];
export const ALLOWED_HEADERS = [
  'x-user',
  'x-domain',
  'X-Signature',
  'accept',
  'content-type',
  'Authorization',
  'authorization',
  'idtoken',
];
// const ALLOWED_SITES = [];

export const CORS = {
  credentials: true,
  methods: ALLOWED_METHODS,
  allowedHeaders: ALLOWED_HEADERS,
  origin: (_, callback): void => {
    callback(null, true);
  },
};
