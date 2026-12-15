---
title: "How to Track Offline QR Scans in GA4 (Complete 2027 Guide)"
description: "Learn how to track offline QR code scans from flyers, packaging, and posters in Google Analytics 4 (GA4) using UTM parameters, dynamic QR codes, and Realtime testing in 2027."
slug: "how-to-track-offline-qr-scans-in-ga4"
---

# How to Track Offline QR Scans in GA4 (Complete 2027 Guide)

Printed flyers, product packaging, [restaurant menus](https://www.ahmadblogs.com/qr-code/restaurant-menu), event banners—QR codes are everywhere. Yet most businesses still have no idea **how many people actually scanned them**, which poster performed best, or whether those scans turned into real signups or sales.

Without proper tracking, offline QR traffic just shows up in **Google Analytics 4 (GA4)** as **"Direct"** traffic, completely mixed in with people typing your URL or clicking bookmarks.

The good news? You can track every offline QR scan cleanly in GA4 in under 5 minutes—without writing any complex code. Here is the complete, step-by-step guide for 2027.

---

## Why Offline QR Scans Show Up as "Direct" in GA4

When someone points their phone camera at a QR code and taps the link:
- There is **no referring website** (unlike Google Search, LinkedIn, or Instagram).
- If the URL inside the QR code has no tracking parameters, GA4 has no choice but to group it under **Direct**.

To fix this, you need two things:
1. **UTM parameters** on your destination URL so GA4 knows *where* the scan came from.
2. **A Dynamic QR Code** so your QR pattern stays clean and you can update the destination URL later without reprinting anything.

---

## Step 1: Add UTM Parameters to Your QR Destination URL

UTM parameters are simple tags added to the end of your URL. GA4 reads them automatically as soon as the page loads.

For example, instead of putting:
`https://www.ahmadblogs.com/products`

Use a tagged URL like:
`https://www.ahmadblogs.com/products?utm_source=qr_code&utm_medium=print&utm_campaign=spring_flyer_2027`

### Recommended UTM Naming Convention for QR Codes

| Parameter | What to Put | Example |
| :--- | :--- | :--- |
| `utm_source` | Where the QR is placed | `qr_flyer`, `qr_packaging`, `qr_poster` |
| `utm_medium` | Always use `print` or `offline` | `print` |
| `utm_campaign` | The specific campaign or location | `storefront_window_2027` |
| `utm_content` | Optional variant (A/B test) | `blue_poster_v2` |

**Pro tip:** Keep everything lowercase and use underscores (`_`) instead of spaces. GA4 is case-sensitive, so `Print` and `print` will show up as two separate rows in your reports.

---

## Step 2: Use a Dynamic QR Code (Don't Print Raw UTM URLs!)

Here is a mistake people make all the time: they take a long UTM URL and generate a **static** QR code directly from it.

Two problems happen when you do that:
1. **Dense, hard-to-scan QR codes:** Long URLs create crowded QR patterns that fail to scan on older phones or in low light.
2. **Zero flexibility:** If you make a typo in your URL or want to change the landing page next month, every printed flyer is permanently broken.

Instead, use a **Dynamic QR Code** (or a clean short link like **[QuickLink Shortener](https://www.ahmadblogs.com/products)**). A dynamic QR code encodes a short redirect URL, keeps the QR pattern clean and fast to scan, and lets you change the destination URL anytime without reprinting.

---

## Step 3: Test Your QR Code Before Printing (Don't Skip This!)

Before you send 1,000 flyers to the printer, test your QR code with your own phone:

1. Scan the QR code with your phone camera and open the link.
2. Check the browser address bar—make sure your `?utm_source=...` parameters are still there after any redirects.
3. Open **GA4 → Reports → Realtime**.
4. Look at the **Traffic source** or **Event count** card. Within 10–30 seconds, you should see your test visit appear under your exact `utm_source` and `utm_campaign`.

If it shows up in Realtime, you're 100% ready to print.

---

## Step 4: View Your Offline QR Scans in GA4

Once your QR codes are out in the wild, here's where to find the data in GA4:

1. Open **Google Analytics 4** and go to **Reports → Acquisition → Traffic acquisition**.
2. Change the primary dimension dropdown from *Session default channel group* to **Session source / medium**.
3. Search for `qr_` or `print` to see:
   - Total **Users** and **Sessions** from each QR placement
   - **Engagement rate** and **Average engagement time**
   - **Key events (Conversions)** like purchases, signups, or form submissions

---

## Step 5: Compare Multiple Locations (Storefront vs. Flyer vs. Packaging)

Want to know whether your **coffee cup sleeve** or your **window poster** drives more traffic?

Create a separate `utm_source` or `utm_content` for each placement:
- Window poster: `?utm_source=qr_window&utm_medium=print&utm_campaign=promo_2027`
- Product box: `?utm_source=qr_box&utm_medium=print&utm_campaign=promo_2027`
- Event badge: `?utm_source=qr_badge&utm_medium=print&utm_campaign=promo_2027`

In GA4, you'll immediately see which physical placement converts best—just like running an A/B test on digital ads.

---

## 3 Common Mistakes That Break QR Tracking

1. **Linking directly to a PDF:** GA4 cannot run JavaScript on a raw `.pdf` file. If you want to share a menu or brochure, link to a fast web page that embeds or links to the PDF so GA4 records the visit first.
2. **Redirects that strip UTM parameters:** Some link shorteners drop query strings during a 301/302 redirect. Always test in GA4 Realtime before printing.
3. **Inconsistent UTM capitalization:** Mixing `QR_Flyer` and `qr_flyer` splits your data into two rows. Stick to lowercase everywhere.

---

## Frequently Asked Questions

### Can GA4 track QR code scans without UTM parameters?
Not accurately. Without UTM parameters, GA4 lumps QR scans into **Direct** traffic, making it impossible to separate print scans from typed URLs.

### Do QR code scans count as conversions in GA4?
Yes. Once a user lands on your site via a UTM-tagged QR code, any **Key Event** they trigger (like a purchase, signup, or download) is automatically attributed to that QR campaign in GA4.

### Should I use a URL shortener for QR codes?
Yes—as long as it preserves your UTM parameters on redirect. Short URLs keep the QR code visually simple and much easier for phone cameras to scan quickly.

### Does iOS or Android block UTM parameters on QR scans?
No. Both iPhone and Android camera apps open the full URL in the default browser, preserving your UTM tags so GA4 can read them normally.

---

## Ready to Launch Trackable QR Campaigns?

Stop guessing whether your flyers, packaging, or posters are working. Pair clean UTM tagging with **[our digital tools & products](https://www.ahmadblogs.com/products)** on **[Ahmad Blogs](https://www.ahmadblogs.com/)** to track every scan and conversion in GA4.

Need help setting up custom analytics or dynamic QR tracking for your business? **[Contact us](https://www.ahmadblogs.com/contact)** anytime.
