# kuantumkelebegi.com

Müzeyyen Serap Dayı (Kuantum Kelebeği) web sitesi ve yönetim paneli. Cloudflare Workers üzerinde çalışır.

- Site sayfaları `src/render.js` ile her istekte üretilir; içerik Workers KV'de (`CONTENT`) durur.
- Yönetim paneli: `/admin/` (`public/admin/index.html`), API: `/api/*` (`src/index.js`).
- KV boşsa `src/defaults.js` içindeki ilk içerik gösterilir.
- Görseller panelden yüklenir, KV'de `media:` anahtarıyla saklanır ve `/media/...` adresinden sunulur.

## Gizli değişkenler (Cloudflare > Worker > Settings > Variables and Secrets)

- `ADMIN_PASSWORDS`: `kullanici:sifre` çiftleri, virgülle ayrılır. Örnek: `talha:...,serap:...`
- `SESSION_SECRET`: uzun, rastgele bir metin.

## Yerel geliştirme

```
npm install
npx wrangler dev
```

`.dev.vars` dosyasına yukarıdaki iki değişkeni yaz.

## Yayın

`main` dalına gönderilen her commit Cloudflare Workers Builds ile otomatik yayınlanır.
