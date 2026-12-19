// Auto-generated from PrivacyPolicy.html and Terms.html
// Do not edit directly — edit the source HTML files instead.

export const privacyPolicyHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Privacy Policy – CubiqO</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #0f0f0f;
      color: #e0e0e0;
      line-height: 1.75;
      padding: 0 16px 60px;
    }

    header {
      background: #1a1a2e;
      padding: 40px 24px 32px;
      text-align: center;
      border-bottom: 2px solid #7c3aed;
      margin: 0 -16px 48px;
    }

    header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: 0.5px;
    }

    header .app-name {
      color: #7c3aed;
    }

    header p {
      margin-top: 8px;
      font-size: 0.875rem;
      color: #9ca3af;
    }

    .container {
      max-width: 780px;
      margin: 0 auto;
    }

    h2 {
      font-size: 1.2rem;
      font-weight: 600;
      color: #ffffff;
      margin: 40px 0 12px;
      padding-left: 12px;
      border-left: 3px solid #7c3aed;
    }

    p {
      color: #d1d5db;
      margin-bottom: 12px;
    }

    ul {
      list-style: none;
      padding: 0;
      margin-bottom: 12px;
    }

    ul li {
      color: #d1d5db;
      padding: 4px 0 4px 20px;
      position: relative;
    }

    ul li::before {
      content: "•";
      color: #7c3aed;
      position: absolute;
      left: 4px;
    }

    .highlight-box {
      background: #1e1e2e;
      border: 1px solid #2d2d4e;
      border-radius: 10px;
      padding: 20px 24px;
      margin: 24px 0;
    }

    .highlight-box p {
      margin: 0;
      font-size: 0.95rem;
    }

    .badge {
      display: inline-block;
      background: #7c3aed20;
      color: #a78bfa;
      border: 1px solid #7c3aed50;
      border-radius: 20px;
      padding: 2px 12px;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 8px;
    }

    a {
      color: #a78bfa;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    footer {
      margin-top: 60px;
      text-align: center;
      font-size: 0.8rem;
      color: #6b7280;
      border-top: 1px solid #1f1f1f;
      padding-top: 24px;
    }
  </style>
</head>
<body>

  <header>
    <h1><span class="app-name">CubiqO</span> — Privacy Policy</h1>
    <p>Last updated: September 8, 2026</p>
  </header>

  <div class="container">

    <div class="highlight-box">
      <span class="badge">Quick Summary</span>
      <p>CubiqO does <strong>not collect, share, or transmit any personal data.</strong> All game data is stored exclusively on your device. We have no servers, no accounts, and no tracking.</p>
    </div>

    <h2>1. Introduction</h2>
    <p>
      This Privacy Policy describes how CubiqO ("we", "our", or "the app") handles information when you use our mobile application. We are committed to protecting your privacy and being transparent about our practices.
    </p>
    <p>
      By using CubiqO, you agree to the practices described in this policy.
    </p>

    <h2>2. Information We Collect</h2>
    <p>CubiqO does <strong>not</strong> collect any personally identifiable information. The app stores the following data <strong>locally on your device only</strong>:</p>
    <ul>
      <li>Your current game state (board layout, active level)</li>
      <li>Your best score</li>
      <li>Your current level progress</li>
      <li>Your in-app settings (sound, haptics, theme preference)</li>
    </ul>
    <p>This data never leaves your device and is never transmitted to us or any third party.</p>

    <h2>3. How We Use Information</h2>
    <p>The locally stored data is used solely to:</p>
    <ul>
      <li>Save and restore your game progress across sessions</li>
      <li>Remember your sound, haptics, and theme preferences</li>
      <li>Display your best score on the home screen</li>
    </ul>

    <h2>4. Data Storage</h2>
    <p>
      All data is stored using <strong>AsyncStorage</strong>, a standard local key-value storage mechanism on your device. No data is sent to external servers or cloud services.
    </p>
    <p>
      You can delete all stored data at any time by uninstalling the app from your device.
    </p>

    <h2>5. Third-Party Services</h2>
    <p>CubiqO does <strong>not</strong> integrate any of the following:</p>
    <ul>
      <li>Analytics or crash reporting services (e.g. Firebase, Crashlytics)</li>
      <li>Advertising networks (e.g. AdMob, Meta Audience Network)</li>
      <li>Social login or account systems</li>
      <li>In-app purchases or payment processors</li>
    </ul>
    <p>
      The app uses the following open-source libraries solely for UI and gameplay functionality. None of these collect personal data:
    </p>
    <ul>
      <li>React Native – UI framework</li>
      <li>React Native Reanimated – animations</li>
      <li>React Native Gesture Handler – touch interactions</li>
      <li>React Native Haptic Feedback – device haptics</li>
      <li>React Native Sound – audio playback</li>
      <li>React Native Safe Area Context – screen layout</li>
      <li>React Native Vector Icons – iconography</li>
      <li>AsyncStorage – local data persistence</li>
    </ul>

    <h2>6. Children's Privacy</h2>
    <p>
      CubiqO is suitable for all ages. We do not knowingly collect any personal information from children under 13 (or the applicable age in your jurisdiction). Since we collect no personal data from any user, no special handling is required.
    </p>

    <h2>7. Permissions</h2>
    <p>CubiqO may request the following device permissions:</p>
    <ul>
      <li><strong>Vibration</strong> – used for haptic feedback during gameplay</li>
    </ul>
    <p>No other sensitive device permissions (camera, location, microphone, contacts, etc.) are requested or used.</p>

    <h2>8. Data Security</h2>
    <p>
      Since all data is stored locally on your device and never transmitted, your data is protected by your device's own security mechanisms (screen lock, device encryption, etc.).
    </p>

    <h2>9. Your Rights</h2>
    <p>You have full control over your data. You can:</p>
    <ul>
      <li>Clear all game data by uninstalling the app</li>
      <li>Clear app data via your device's Settings → Apps → CubiqO → Clear Data</li>
    </ul>

    <h2>10. Changes to This Policy</h2>
    <p>
      We may update this Privacy Policy from time to time. Any changes will be reflected by updating the "Last updated" date at the top of this page. We encourage you to review this policy periodically.
    </p>

    <h2>11. Contact Us</h2>
    <p>
      If you have any questions or concerns about this Privacy Policy, please contact us at:
    </p>
    <div class="highlight-box">
      <p>📧 <strong>Email:</strong> <a href="mailto:meikraapps@gmail.com">meikraapps@gmail.com</a></p>
    </div>

  </div>

  <footer>
    <p>© 2026 CubiqO. All rights reserved.</p>
    <p style="margin-top: 6px;">
      <a href="Terms.html">Terms &amp; Conditions</a>
    </p>
  </footer>

</body>
</html>
`;

export const termsHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Terms &amp; Conditions – CubiqO</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #0f0f0f;
      color: #e0e0e0;
      line-height: 1.75;
      padding: 0 16px 60px;
    }

    header {
      background: #1a1a2e;
      padding: 40px 24px 32px;
      text-align: center;
      border-bottom: 2px solid #7c3aed;
      margin: 0 -16px 48px;
    }

    header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: 0.5px;
    }

    header .app-name {
      color: #7c3aed;
    }

    header p {
      margin-top: 8px;
      font-size: 0.875rem;
      color: #9ca3af;
    }

    .container {
      max-width: 780px;
      margin: 0 auto;
    }

    h2 {
      font-size: 1.2rem;
      font-weight: 600;
      color: #ffffff;
      margin: 40px 0 12px;
      padding-left: 12px;
      border-left: 3px solid #7c3aed;
    }

    p {
      color: #d1d5db;
      margin-bottom: 12px;
    }

    ul {
      list-style: none;
      padding: 0;
      margin-bottom: 12px;
    }

    ul li {
      color: #d1d5db;
      padding: 4px 0 4px 20px;
      position: relative;
    }

    ul li::before {
      content: "•";
      color: #7c3aed;
      position: absolute;
      left: 4px;
    }

    .highlight-box {
      background: #1e1e2e;
      border: 1px solid #2d2d4e;
      border-radius: 10px;
      padding: 20px 24px;
      margin: 24px 0;
    }

    .highlight-box p {
      margin: 0;
      font-size: 0.95rem;
    }

    .badge {
      display: inline-block;
      background: #7c3aed20;
      color: #a78bfa;
      border: 1px solid #7c3aed50;
      border-radius: 20px;
      padding: 2px 12px;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 8px;
    }

    a {
      color: #a78bfa;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    footer {
      margin-top: 60px;
      text-align: center;
      font-size: 0.8rem;
      color: #6b7280;
      border-top: 1px solid #1f1f1f;
      padding-top: 24px;
    }
  </style>
</head>
<body>

  <header>
    <h1><span class="app-name">CubiqO</span> — Terms &amp; Conditions</h1>
    <p>Last updated: September 8, 2026</p>
  </header>

  <div class="container">

    <div class="highlight-box">
      <span class="badge">Please Read</span>
      <p>By downloading or using CubiqO, you agree to these Terms &amp; Conditions. If you do not agree, please do not use the app.</p>
    </div>

    <h2>1. Acceptance of Terms</h2>
    <p>
      These Terms &amp; Conditions ("Terms") govern your use of the CubiqO mobile application ("App") developed and published by the CubiqO team ("we", "us", or "our"). By installing, accessing, or using the App, you confirm that you have read, understood, and agree to be bound by these Terms.
    </p>
    <p>
      If you are under 13 years of age, please ensure a parent or legal guardian has reviewed and agreed to these Terms on your behalf.
    </p>

    <h2>2. License to Use</h2>
    <p>
      We grant you a personal, non-exclusive, non-transferable, revocable, limited license to download and use CubiqO on a device you own or control, solely for your personal, non-commercial entertainment purposes.
    </p>
    <p>This license does <strong>not</strong> allow you to:</p>
    <ul>
      <li>Copy, modify, or distribute the App or its content</li>
      <li>Reverse engineer, decompile, or disassemble the App</li>
      <li>Use the App for any commercial purpose</li>
      <li>Remove or alter any proprietary notices or labels in the App</li>
      <li>Transfer your license to another person or device without our consent</li>
    </ul>

    <h2>3. Intellectual Property</h2>
    <p>
      All content within CubiqO — including but not limited to the game design, graphics, animations, sounds, music, code, and the CubiqO name and logo — is the exclusive property of the CubiqO team and is protected by applicable copyright, trademark, and intellectual property laws.
    </p>
    <p>
      Nothing in these Terms grants you ownership of any content or intellectual property in the App.
    </p>

    <h2>4. User Conduct</h2>
    <p>You agree to use the App only for lawful purposes. You must not:</p>
    <ul>
      <li>Attempt to hack, exploit, or cheat in the game in any way</li>
      <li>Use automated scripts, bots, or tools to interact with the App</li>
      <li>Attempt to interfere with or disrupt the App's normal functioning</li>
      <li>Use the App in any way that violates applicable local, national, or international law</li>
    </ul>

    <h2>5. Game Data &amp; Progress</h2>
    <p>
      Your game progress, scores, and settings are stored locally on your device using AsyncStorage. We do not back up or synchronize this data to any server.
    </p>
    <p>
      We are not responsible for any loss of game data resulting from:
    </p>
    <ul>
      <li>Uninstalling the App</li>
      <li>Clearing app data via your device settings</li>
      <li>Device failure, factory reset, or device replacement</li>
      <li>Operating system updates that affect local storage</li>
    </ul>

    <h2>6. Updates &amp; Changes to the App</h2>
    <p>
      We may release updates to CubiqO from time to time to add features, fix bugs, or improve performance. These updates may be delivered automatically through the Google Play Store or may require manual installation. Continued use of the App after an update constitutes acceptance of any changes.
    </p>
    <p>
      We reserve the right to modify, suspend, or discontinue the App (or any part of it) at any time without notice or liability.
    </p>

    <h2>7. Disclaimer of Warranties</h2>
    <p>
      CubiqO is provided <strong>"as is"</strong> and <strong>"as available"</strong> without any warranties of any kind, either express or implied, including but not limited to:
    </p>
    <ul>
      <li>Merchantability or fitness for a particular purpose</li>
      <li>Uninterrupted or error-free operation</li>
      <li>Accuracy or reliability of any content in the App</li>
      <li>That defects will be corrected</li>
    </ul>
    <p>
      Your use of the App is at your sole risk.
    </p>

    <h2>8. Limitation of Liability</h2>
    <p>
      To the fullest extent permitted by applicable law, the CubiqO team shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of or inability to use the App, including but not limited to:
    </p>
    <ul>
      <li>Loss of game data or progress</li>
      <li>Device damage caused by downloading or using the App</li>
      <li>Any other loss or damage of any kind</li>
    </ul>
    <p>
      Our total liability to you for any claims arising from these Terms or use of the App shall not exceed the amount you paid (if any) to download the App.
    </p>

    <h2>9. Third-Party Platforms</h2>
    <p>
      CubiqO is distributed through the Google Play Store. Your use of the Play Store is subject to Google's own Terms of Service and policies, which are separate from these Terms. We are not responsible for any actions taken by Google or the Play Store platform.
    </p>

    <h2>10. Termination</h2>
    <p>
      We reserve the right to terminate or restrict your access to the App at any time, with or without cause, and without notice or liability. Upon termination, all licenses granted to you under these Terms will immediately cease.
    </p>
    <p>
      You may stop using the App at any time by uninstalling it from your device.
    </p>

    <h2>11. Changes to These Terms</h2>
    <p>
      We may update these Terms from time to time. Changes will be reflected by updating the "Last updated" date at the top of this page. Your continued use of the App after any changes constitutes acceptance of the updated Terms. We encourage you to review these Terms periodically.
    </p>

    <h2>12. Governing Law</h2>
    <p>
      These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which the developer is located, without regard to its conflict of law provisions. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts in that jurisdiction.
    </p>

    <h2>13. Contact Us</h2>
    <p>
      If you have any questions or concerns about these Terms &amp; Conditions, please reach out to us at:
    </p>
    <div class="highlight-box">
      <p>📧 <strong>Email:</strong> <a href="mailto:meikraapps@gmail.com">meikraapps@gmail.com</a></p>
    </div>

  </div>

  <footer>
    <p>© 2026 CubiqO. All rights reserved.</p>
    <p style="margin-top: 6px;">
      <a href="PrivacyPolicy.html">Privacy Policy</a>
    </p>
  </footer>

</body>
</html>
`;
