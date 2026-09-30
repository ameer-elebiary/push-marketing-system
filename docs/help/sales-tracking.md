---
title: Track sales from your store
slug: sales-tracking
summary: Connect Shopify or WooCommerce so each paid order lands on the post that brought the buyer.
order: 6
---

# Track sales from your store

When your store is connected, you do not type sales in. Your store tells mrkd about each paid order. mrkd puts the money on the post whose link brought the buyer.

## Before you start

- You need to be an **admin** or **owner**.
- Click tracking must be on (a paid plan feature). In **Settings**, choose **Link attribution** and tick **Track clicks with short links**. Only posts published after this carry tracked links.
- Check your currency. In **Settings**, under **Account**, look at **Reporting currency**. Your store's orders must be in the same currency. An order in another currency is skipped. Changing the currency relabels your numbers; it does not convert them.

## Create the webhook URL

1. Open **Settings** and choose **Link attribution**.
2. In **Sales from your store**, press **Create webhook URL**.
3. Press **Copy**. You see this URL only once. Treat it like a password.

## Add it to Shopify

1. In Shopify, open **Settings**, then **Notifications**, then **Webhooks**.
2. Create a webhook. Event: **Order payment**. Format: **JSON**.
3. Paste the URL and save.

## Add it to WooCommerce

1. Open **WooCommerce**, **Settings**, **Advanced**, **Webhooks**, then **Add webhook**.
2. Status: **Active**. Topic: **Order updated**. API version: **WP REST API v3**. Delivery URL: the URL you copied.
3. Make sure order attribution is on (**WooCommerce**, **Settings**, **Advanced**, **Features**).

Another system can send mrkd JSON with the order ID, the amount and the landing link.

## Add the signing secret

This step is strongly recommended. With it, mrkd only counts orders your store really signed, even if the URL leaks.

1. Get the secret. Shopify shows it under the webhook list ("Your webhooks will be signed with…"). In WooCommerce, type any long secret into the webhook's **Secret** field.
2. Paste the same secret into **Signing secret** in mrkd.
3. Press **Save secret**.

The card now says **On, signed**.

## What counts

- The order total, with tax and shipping.
- Refunds and cancellations bring the amount down.
- Only orders from a buyer who came through a post's tracked link.

Each sale sends you a notification, and shows in **ROI** as "Revenue: from your store".

## Change or stop it

- **Replace URL** makes a new URL. The old one stops working, so update your store.
- **Turn off** stops counting orders.
