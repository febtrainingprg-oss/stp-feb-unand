/**
 * ============================================================================
 * KONFIGURASI API VERCEL -> GOOGLE APPS SCRIPT (STP FEB UNAND 2027)
 * ============================================================================
 * Sudah terisi tautan Web App resmi Anda. Jika suatu saat ganti deployment
 * Google Sheets, cukup ubah API_URL di bawah ini saja.
 */
window.STP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbwHX5MiuFQgIxuJJWfWRs8p_KjF5tqD5FXv_eiGV1EYGKlffUOEYnoyAc_dhqa-A9Ra/exec'
};

/**
 * Helper pemanggil API Google Apps Script bebas CORS (tanpa preflight OPTIONS).
 */
window.callStpApi = async function (action, payload) {
  const url = window.STP_CONFIG.API_URL;
  if (!url || url.indexOf('script.google.com') === -1) {
    throw new Error('API_URL belum dikonfigurasi pada file config.js.');
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: action, payload: payload || {} })
  });
  if (!res.ok) {
    throw new Error('Gagal terhubung ke server database (HTTP ' + res.status + ').');
  }
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error('Respons server tidak valid. Pastikan Code_v8_API.gs sudah di-deploy sebagai Versi Baru dengan akses "Siapa saja (Anyone)".');
  }
};
