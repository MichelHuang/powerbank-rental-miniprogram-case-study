# Power Bank Rental – WeChat Mini Program

> **Production app, 2024. The service and its back end have since been discontinued.**
> This is the front-end source code. In this public copy the WeChat Pay calls are commented out, and the AppID and map key are replaced with placeholders.
> Original development: April – June 2024, 58 commits in a private repository. It was moved here with a fresh history.

A WeChat Mini Program for a shared power-bank rental brand (HOMGENERAL / 豪门将军) in Shanghai. Users find nearby charging stations on a map, scan a station's QR code to rent a power bank, pay a deposit through **WeChat Pay**, and are charged by usage time when they return it.

**My role:** front-end developer of the Mini Program. I built the map home page, the station and order pages, the deposit and WeChat Pay flow, coupons, the user center and the partner sign-up form, and I worked with the back-end team on the API contract.

**Stack:** uni-app (Vue 2) · Vuex · Vant Weapp · Tencent Maps (QQ Map) SDK · WeChat Pay (JSAPI) · WeChat login

<p align="center">
  <img src="screenshots/01-map-home.jpg" width="230" alt="Map home with nearby stations" />
  <img src="screenshots/02-station-detail.jpg" width="230" alt="Station detail and pricing" />
  <img src="screenshots/03-deposit-refund.jpg" width="230" alt="Deposit and refund" />
</p>

## Features

| Area | What it does |
|---|---|
| **Map home** | Gets the user's location (`wx.getLocation`), shows nearby stations as markers on a Tencent map, and recenters as the map moves. A banner tells the user about an unfinished order and links straight to it. |
| **Station detail** | Opening hours, address, photo, distance, live availability ("can rent" and "can return / slots full") and pricing rules, e.g. *free within 3 min, ¥2 per 30 min, ¥28 per 24 h, capped at ¥99*. |
| **Scan to rent** | Checks login, then whether a deposit has been paid, and routes either to the pay-deposit page or straight to the rental flow. |
| **Deposit & WeChat Pay** | Pays the deposit with WeChat Pay, shows the deposit history and lets the user request a refund. |
| **Orders** | Current and past orders, order details, usage time and cost. |
| **Coupons** | New-user coupon claim, plus lists of available and used coupons. |
| **User center** | WeChat login, profile, feedback, and a partner ("cooperation") sign-up form with an SMS verification code and countdown. |

Non-core pages are moved into a **subpackage** (`subpkg/`) so the main package stays small and the first load is fast.

## WeChat Pay flow

All signing happens on the **server**. The Mini Program never holds the merchant key. It only receives the already-signed parameters and passes them to `wx.requestPayment`.

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant MP as Mini Program
  participant API as Back end
  participant WX as WeChat Pay

  U->>MP: Tap "Scan to charge"
  MP->>API: Has this user paid a deposit?
  API-->>MP: No
  MP->>U: Show pay-deposit page
  U->>MP: Confirm payment
  MP->>API: Create prepay order
  API->>WX: JSAPI unified order (signed with merchant key)
  WX-->>API: prepay_id
  API-->>MP: payParams (timeStamp, nonceStr, package, signType, paySign)
  MP->>WX: wx.requestPayment(payParams)
  WX-->>U: Payment sheet, user pays
  WX-->>API: Async payment notification
  MP->>MP: On success, go to the rental page
```

```js
// Simplified from the deposit page
async payDeposit() {
  const res = await getPrePayId()            // back end creates the prepay order
  if (res.code !== 200) return
  wx.requestPayment({
    ...res.data.payParams,                   // already signed by the server
    success: () => uni.navigateTo({ url: '/subpkg/powerbankInfo/index' }),
  })
}
```

## What I learned

- **Payment security boundaries.** I worked out where signing has to live (only the server) and how the prepay → `requestPayment` → async notify flow fits together.
- **Map-heavy UIs in Mini Programs.** I handled location permission edge cases (the user denies, then re-grants) and reloaded nearby stations when the map moves.
- **State across a multi-step flow.** Login, deposit check, payment, rental and return all span several pages, so I kept the shared state in Vuex.
- **Shipping on WeChat.** I handled subpackages, Mini Program review, and testing on real devices.

## Project structure

```
pages/index/     # map home: nearby stations, scan to rent, unfinished-order banner
subpkg/          # subpackage: station detail, orders, deposit, pay deposit, coupons,
                 # user center, feedback, partner sign-up, power-bank info
api/             # REST wrappers: login, user, shop, order / deposit
store/           # Vuex (user, token)
component/       # map marker dialog, coupon dialog, unfinished-order card
utils/           # request wrapper, Tencent Maps SDK, storage
wxcomponents/    # Vant Weapp
```

## Running locally

1. Open the project in **HBuilderX**, then Run → Mini Program → WeChat DevTools.
2. Replace `touristappid` in `manifest.json` / `project.config.json` with your own AppID, and `YOUR_QQMAP_KEY` with a Tencent Maps key.
3. The original back end is offline, so API calls will fail. The UI, map and page flow can still be explored.
