/**
 * ============================================================================
 * KONFIGURASI API VERCEL -> SUPABASE / GOOGLE APPS SCRIPT (STP FEB UNAND 2027)
 * ============================================================================
 * - Ubah BACKEND ke 'supabase' setelah mengisi SUPABASE_URL dan SUPABASE_ANON_KEY.
 * - Selama SUPABASE_URL belum diisi, situs otomatis tetap berjalan lancar
 *   memakai Google Apps Script (API_URL) sebagai cadangan tanpa error.
 */
window.STP_CONFIG = {
  BACKEND: 'supabase', // 'supabase' | 'gas'

  // Tempel dari Dashboard Supabase -> Project Settings -> API
  SUPABASE_URL: 'https://kfbbfjpfkgnnqhuijugv.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_UZvTC059UKfda4-z0I76dg_Uu8kjz79',

  // Cadangan Google Apps Script (tetap aktif otomatis jika Supabase belum diisi)
  API_URL: 'https://script.google.com/macros/s/AKfycbwHX5MiuFQgIxuJJWfWRs8p_KjF5tqD5FXv_eiGV1EYGKlffUOEYnoyAc_dhqa-A9Ra/exec'
};

/**
 * Helper pemanggil API terpadu (tidak perlu mengubah 1 baris pun di index/admin/panitia).
 */
window.callStpApi = async function (action, payload) {
  const cfg = window.STP_CONFIG || {};
  const supaUrl = String(cfg.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supaKey = String(cfg.SUPABASE_ANON_KEY || '').trim();
  const useSupabase = (cfg.BACKEND === 'supabase')
    && supaUrl.indexOf('https://') === 0
    && supaUrl.indexOf('supabase.co') !== -1
    && supaKey.length > 20;

  if (useSupabase) {
    const res = await fetch(supaUrl + '/rest/v1/rpc/stp_api', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supaKey,
        'Authorization': 'Bearer ' + supaKey
      },
      body: JSON.stringify({
        p_action: action,
        p_payload: payload || {}
      })
    });
    if (!res.ok) {
      let errMsg = 'Gagal terhubung ke server Supabase (HTTP ' + res.status + ').';
      try {
        const errJson = await res.json();
        if (errJson && errJson.message) errMsg = errJson.message;
      } catch (e) {}
      throw new Error(errMsg);
    }
    return await res.json();
  }

  // Fallback ke Google Apps Script
  const url = cfg.API_URL;
  if (!url || url.indexOf('script.google.com') === -1) {
    throw new Error('Konfigurasi database belum diisi pada file config.js.');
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
    throw new Error('Respons server tidak valid. Periksa deployment backend Anda.');
  }
};
