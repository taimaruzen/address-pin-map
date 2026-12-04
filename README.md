# address-pin-map（PIN DROP）

住所を入れると、地図にピンが立つアプリです。Google Maps API と Cloudflare Workers で動きます。

## 使うもの

- Google Maps JavaScript API（地図の表示）
- Geocoding API（住所を緯度・経度に変換）

## 公開のしかた

1. Cloudflare ダッシュボード → Workers & Pages → 作成 → このリポジトリを選ぶ
2. Worker の「設定 → 変数とシークレット」で `MAPS_API_KEY` を追加（値は Google の APIキー）
3. Google Cloud の APIキーに「HTTPリファラー制限」をかけ、公開URLだけ許可する

APIキーは GitHub には置かず、Worker が `/config.js` として返します。
