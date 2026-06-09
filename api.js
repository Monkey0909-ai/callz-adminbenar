const BASE_URL = "https://generous-awake-serval.ngrok-free.app/api";

export const API = {
  // Auth
  login:               `${BASE_URL}/auth/admin/login`,
  registerUser:        `${BASE_URL}/auth/register/user`,
  registerMitra:       `${BASE_URL}/auth/register/mitra`,

  // Verifikasi Mitra
  submitVerification:  `${BASE_URL}/verifications`,          // POST multipart/form-data
  verificationStatus:  `${BASE_URL}/verifications`,          // GET (cek status mitra)

  // Admin Verifikasi
  adminVerifications:  `/api/admin/verifications`,
  adminUpdateStatus:   (id) => `/api/admin/verifications/${id}/status`,

};
