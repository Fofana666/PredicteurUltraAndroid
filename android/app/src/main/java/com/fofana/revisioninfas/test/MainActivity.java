package com.fofana.revisioninfas.test;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONObject;

/** APK de TEST : aucune attestation Google n'est simulée ou présentée comme active. */
public final class MainActivity extends Activity {
    private static final int CHOOSE_PHOTO = 10;
    private WebView web;
    private LinearLayout cover;
    private TextView message;
    private InstallationIdentity identity;
    private ValueCallback<Uri[]> fileCallback;
    private boolean failed;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setBackgroundColor(Color.WHITE);
        // Respecter les barres système avec Android 15 (edge-to-edge).
        page.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        LinearLayout bar = new LinearLayout(this);
        bar.setPadding(12, 4, 8, 4);
        bar.setBackgroundColor(Color.rgb(255, 240, 199));
        TextView label = new TextView(this);
        label.setText("TEST · Play Integrity non activé");
        label.setTextColor(Color.rgb(23, 55, 42));
        label.setTextSize(13);
        bar.addView(label, new LinearLayout.LayoutParams(0, -2, 1));
        Button security = new Button(this);
        security.setText("Sécurité");
        security.setOnClickListener(v -> showSecurity());
        bar.addView(security);
        page.addView(bar);
        FrameLayout frame = new FrameLayout(this);
        page.addView(frame, new LinearLayout.LayoutParams(-1, 0, 1));
        web = new WebView(this);
        frame.addView(web, new FrameLayout.LayoutParams(-1, -1));
        cover = new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setPadding(30, 40, 30, 20);
        cover.setBackgroundColor(Color.WHITE);
        message = new TextView(this);
        message.setTextSize(18);
        cover.addView(message);
        Button retry = new Button(this);
        retry.setText("Réessayer");
        retry.setOnClickListener(v -> openApp());
        cover.addView(retry);
        frame.addView(cover, new FrameLayout.LayoutParams(-1, -1));
        setContentView(page);
        configureWebView();
        openApp();
    }

    private void openApp() {
        cover.setVisibility(View.VISIBLE);
        message.setText("Connexion à Révision INFAS… Internet est nécessaire.");
        try {
            identity = new InstallationIdentity();
            web.loadUrl(UrlPolicy.HOME);
        } catch (Exception error) {
            message.setText("La clé Android Keystore n’est pas disponible. Aucun identifiant de remplacement ni attestation fictive n’a été créé. Réessaie ou signale ce problème à Fofana Mohamed.");
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        WebView.setWebContentsDebuggingEnabled(false);
        WebSettings settings = web.getSettings();
        // Nécessaire à l'application HTTPS distante. Aucun pont JavaScript natif.
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        if (Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (!request.isForMainFrame()) return !UrlPolicy.trusted(url);
                String path = request.getUrl().getPath();
                if (UrlPolicy.trusted(url) && (path == null || !path.endsWith(".pdf"))) return false;
                if (request.hasGesture()) openExternal(url);
                return true;
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                failed = false;
                cover.setVisibility(View.VISIBLE);
                message.setText("Chargement sécurisé de Révision INFAS…");
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    failed = true;
                    message.setText("Impossible de charger l’application. Vérifie Internet, puis touche Réessayer.");
                    cover.setVisibility(View.VISIBLE);
                }
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (failed || identity == null || !UrlPolicy.trusted(url) || !UrlPolicy.trusted(view.getUrl())) return;
                // Clé publique dérivée : ni secret, ni IMEI, ni preuve d'attestation.
                // L'accès HTTP reste contrôlé par Supabase ; cette valeur seule n'est pas une preuve native.
                String script = "(function(){try{localStorage.setItem('ri_device_id',"
                    + JSONObject.quote(JSONObject.quote(identity.id))
                    + ");return true;}catch(e){return false;}})()";
                view.evaluateJavascript(script, result -> {
                    if (!UrlPolicy.trusted(web.getUrl())) return;
                    if ("true".equals(result)) cover.setVisibility(View.GONE);
                    else message.setText("Le stockage de l’installation est indisponible. Aucun essai n’est accordé sans identifiant persistant.");
                });
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!UrlPolicy.trusted(view.getUrl())) return false;
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");
                try { startActivityForResult(intent, CHOOSE_PHOTO); }
                catch (ActivityNotFoundException error) { fileCallback.onReceiveValue(null); fileCallback = null; }
                return true;
            }
        });
        web.setDownloadListener((url, agent, disposition, mime, size) -> openExternal(url));
    }

    private void openExternal(String url) {
        if (!UrlPolicy.external(url)) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE)); }
        catch (ActivityNotFoundException error) { Toast.makeText(this, "Aucune application pour ouvrir ce lien.", Toast.LENGTH_LONG).show(); }
    }

    private void showSecurity() {
        String keyStatus = identity == null ? "Clé indisponible" : identity.protection;
        new AlertDialog.Builder(this).setTitle("Sécurité — APK de test")
            .setMessage("Google Play Integrity : NON CONFIGURÉ.\nAucune attestation vérifiée par le serveur.\n\n"
                + "Identité : clé propre à cette installation dans Android Keystore.\n" + keyStatus
                + "\n\nUn changement de Gmail ne change pas cette clé. Désinstaller l’APK, effacer toutes ses données ou réinitialiser le téléphone peut créer une autre identité."
                + "\n\nAucun IMEI n’est lu. L’identifiant reste déclaratif pour le serveur : il ne prouve pas que la requête provient de cet APK."
                + "\n\nSignature de développement : ne pas distribuer comme version de production. Les contenus distants déjà publics ne deviennent pas privés.")
            .setPositiveButton("Compris", null).show();
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == CHOOSE_PHOTO && fileCallback != null) {
            Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
            fileCallback.onReceiveValue(uri == null ? null : new Uri[]{uri});
            fileCallback = null;
        }
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (fileCallback != null) { fileCallback.onReceiveValue(null); fileCallback = null; }
        if (web != null) { web.stopLoading(); web.destroy(); }
        super.onDestroy();
    }
}
