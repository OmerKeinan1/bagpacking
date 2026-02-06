# Google Analytics 4 Setup Guide for Pack Pals

This guide walks you through setting up Google Analytics 4 (GA4) tracking for Pack Pals.

---

## Step 1: Create a Google Analytics 4 Property

1. Go to [Google Analytics](https://analytics.google.com/)
2. Click **Admin** (gear icon in bottom left)
3. In the **Account** column, select or create an account
4. In the **Property** column, click **Create Property**
5. Fill in the property details:
   - **Property name:** Pack Pals (or your preferred name)
   - **Reporting time zone:** Your timezone
   - **Currency:** Your currency
6. Click **Next**
7. Fill in business details and click **Create**
8. Accept the Terms of Service

---

## Step 2: Set Up a Web Data Stream

1. After creating the property, you'll be prompted to set up a data stream
2. Click **Web**
3. Enter your website details:
   - **Website URL:** `https://pack-pals.com`
   - **Stream name:** Pack Pals Production
4. Click **Create stream**
5. **Copy your Measurement ID** - it looks like `G-XXXXXXXXXX`

---

## Step 3: Configure the Application

### For Production Deployment

1. **Update Helm Values:**

Edit `chart/packpartner/values.prod.yaml`:

```yaml
ui:
  env:
    NEXT_PUBLIC_API_URL: https://pack-pals.com
    NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-XXXXXXXXXX"  # Replace with your actual ID
```

2. **Rebuild and Deploy:**

```bash
# Build UI with GA tracking
cd ui
docker buildx build --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_API_URL=https://pack-pals.com \
  --build-arg NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX \
  -t gcr.io/project-8568f816-0751-40ec-a95/packpartner-ui:latest \
  --push .

# Deploy with Helm
helm upgrade --install packpartner ./chart/packpartner \
  -n packpartner \
  -f chart/packpartner/values.prod.yaml
```

### For Local Development

1. **Create/Update `.env.local`:**

```bash
cd ui
echo "NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX" >> .env.local
```

2. **Restart your dev server:**

```bash
npm run dev
```

---

## Step 4: Verify Tracking

### Using Google Analytics Realtime Reports

1. Go to [Google Analytics](https://analytics.google.com/)
2. Select your **Pack Pals** property
3. Navigate to **Reports** → **Realtime**
4. Open your website (pack-pals.com) in a new tab
5. You should see your session appear in the Realtime report within 30 seconds

### Using Browser DevTools

1. Open your website
2. Open browser DevTools (F12)
3. Go to the **Network** tab
4. Filter by "google-analytics" or "gtag"
5. You should see requests to `https://www.google-analytics.com/g/collect`

### Using Google Tag Assistant

1. Install [Google Tag Assistant](https://tagassistant.google.com/) Chrome extension
2. Visit your website
3. Click the extension icon
4. You should see your GA4 tag detected and firing correctly

---

## Step 5: Configure Enhanced Tracking (Optional)

### Enable Enhanced Measurement

In GA4, Enhanced Measurement automatically tracks:
- Page views
- Scrolls
- Outbound clicks
- Site search
- Video engagement
- File downloads

To enable:
1. Go to **Admin** → **Data Streams**
2. Click your **Pack Pals Production** stream
3. Click **Enhanced measurement** (toggle to enable)
4. Click the gear icon to customize which events to track

### Custom Events (Future Enhancement)

You can add custom event tracking by using the `gtag` function:

```typescript
// Example: Track when user generates a packing list
if (window.gtag) {
  window.gtag('event', 'generate_packing_list', {
    destination: destination,
    duration_days: days,
    activities: activities.join(','),
  });
}
```

---

## Architecture

### How It Works

1. **Component:** `ui/components/GoogleAnalytics.tsx`
   - Loads Google Tag Manager script
   - Initializes GA4 with your Measurement ID
   - Uses Next.js `Script` component with `strategy="afterInteractive"`

2. **Layout Integration:** `ui/app/layout.tsx`
   - Imports `GoogleAnalytics` component
   - Passes `NEXT_PUBLIC_GA_MEASUREMENT_ID` from environment
   - Component only loads if ID is set (won't load in dev without ID)

3. **Content Security Policy:** `server/src/main.ts`
   - Backend CSP updated to allow:
     - `scriptSrc: https://www.googletagmanager.com`
     - `connectSrc: https://www.google-analytics.com, https://analytics.google.com`

4. **Build Configuration:**
   - `ui/Dockerfile` accepts `NEXT_PUBLIC_GA_MEASUREMENT_ID` as build arg
   - Helm values pass the ID to the container
   - Next.js bakes the ID into the static bundle at build time

---

## Privacy Considerations

### GDPR Compliance

If you have EU users, consider:

1. **Cookie Consent Banner:**
   - Add a cookie consent component
   - Only load GA after user consent
   - Use a library like `react-cookie-consent`

2. **IP Anonymization:**
   GA4 anonymizes IPs by default, but you can enhance privacy:
   
   ```javascript
   gtag('config', 'G-XXXXXXXXXX', {
     anonymize_ip: true,
     allow_google_signals: false,
     allow_ad_personalization_signals: false,
   });
   ```

3. **Update Privacy Policy:**
   - Disclose that you use Google Analytics
   - Explain what data is collected
   - Provide opt-out instructions
   - Link to Google's privacy policy

### Data Retention

Configure data retention in GA4:
1. Go to **Admin** → **Data Settings** → **Data Retention**
2. Set **Event data retention** (default: 2 months, max: 14 months)
3. Turn off **Reset user data on new activity** for stricter retention

---

## Troubleshooting

### GA Not Loading

**Issue:** No GA requests in Network tab

**Solutions:**
1. Check Measurement ID is correct (format: `G-XXXXXXXXXX`)
2. Verify environment variable is set: `echo $NEXT_PUBLIC_GA_MEASUREMENT_ID`
3. Check browser console for CSP errors
4. Ensure ad blockers are disabled for testing
5. Clear cache and hard reload (Cmd+Shift+R / Ctrl+Shift+F5)

### CSP Blocking GA Scripts

**Issue:** Console error: "Refused to load the script ... violates the Content Security Policy"

**Solutions:**
1. Verify backend CSP includes GA domains (already done in `server/src/main.ts`)
2. Check if Next.js has additional CSP middleware
3. Inspect HTTP response headers for CSP directives

### Events Not Appearing

**Issue:** Realtime reports show no data

**Solutions:**
1. Wait 30-60 seconds (GA4 has slight delay)
2. Check data stream status in Admin
3. Verify you're looking at the correct property
4. Use DebugView for more detailed event tracking:
   - Enable debug mode: `gtag('config', 'G-XXXXXXXXXX', { debug_mode: true })`
   - Go to **Admin** → **DebugView**

### Multiple Properties

If you want separate tracking for dev and production:

1. Create a second data stream or property for development
2. Get a separate Measurement ID (e.g., `G-DEV1234567`)
3. Update `values.dev.yaml` with the dev Measurement ID
4. Use different IDs for `.env.local` vs production builds

---

## Best Practices

### 1. Don't Track in Local Development
- Keep `NEXT_PUBLIC_GA_MEASUREMENT_ID` empty in `.env.local`
- Only enable for staging/production environments
- Avoids polluting analytics with dev traffic

### 2. Use Environments
- Dev environment: `G-DEV1234567` (optional)
- Prod environment: `G-PROD1234567`
- This separates real user data from testing

### 3. Set Up Goals/Conversions
Track important user actions:
- Packing list generated
- List printed/saved
- Return visits
- PWA installs

### 4. Monitor User Flow
- See which wizard steps have highest drop-off
- Optimize based on user behavior
- A/B test different UX approaches

### 5. Respect User Privacy
- Be transparent about tracking
- Provide opt-out mechanism
- Follow GDPR/CCPA guidelines
- Don't track PII (personally identifiable information)

---

## Useful Links

- [Google Analytics 4 Documentation](https://support.google.com/analytics/answer/9304153)
- [GA4 Setup Guide](https://support.google.com/analytics/answer/9304153)
- [Enhanced Measurement](https://support.google.com/analytics/answer/9216061)
- [Custom Events](https://developers.google.com/analytics/devguides/collection/ga4/events)
- [GDPR Compliance](https://support.google.com/analytics/answer/9019185)

---

## Current Status

✅ **Implemented:**
- GoogleAnalytics component created
- Layout integration complete
- Environment variable support added
- Backend CSP updated to allow GA domains
- Helm values configured for prod/dev

⏳ **To Do:**
1. Get your GA4 Measurement ID from Google Analytics
2. Update `values.prod.yaml` with your Measurement ID
3. Rebuild and redeploy the UI
4. Verify tracking in GA4 Realtime reports

💡 **Future Enhancements:**
- Cookie consent banner for GDPR compliance
- Custom event tracking (list generation, printing, etc.)
- Enhanced ecommerce tracking (if monetization is added)
- User ID tracking (if accounts are added)

---

## Quick Reference

**Get your Measurement ID:**
```
Google Analytics → Admin → Data Streams → Pack Pals Production → Measurement ID
```

**Local dev setup:**
```bash
echo "NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX" > ui/.env.local
```

**Production deployment:**
```bash
# Update values.prod.yaml with your GA ID, then:
./scripts/quick-deploy-prod.sh
```

**Verify tracking:**
```
Google Analytics → Reports → Realtime
```
